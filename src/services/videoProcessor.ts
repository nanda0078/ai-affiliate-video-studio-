import type { ExtractedFrame, VideoMetadata } from '../types/studio';
import { computeAspectRatioLabel } from '../utils/defaults';

/**
 * Reads video dimensions and duration using an offscreen HTML5 video element.
 */
export function readVideoMetadata(file: File): Promise<{
  metadata: VideoMetadata;
  objectUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    const cleanup = () => {
      video.onloadedmetadata = null;
      video.onerror = null;
    };

    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const width = video.videoWidth || 0;
      const height = video.videoHeight || 0;
      cleanup();
      resolve({
        objectUrl,
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type || 'video/mp4',
          duration,
          width,
          height,
          aspectRatio: computeAspectRatioLabel(width, height),
          rangeStart: 0,
          rangeEnd: Number(duration.toFixed(2)),
        },
      });
    };

    video.onerror = () => {
      cleanup();
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca metadata video. Pastikan format video didukung browser (MP4, MOV, WebM).'));
    };

    video.src = objectUrl;
  });
}

/**
 * Extracts evenly spaced keyframes from [rangeStart, rangeEnd] using HTML5 Canvas.
 * Keeps payload small for multimodal frame-based AI APIs without sending raw full video.
 */
export async function extractVideoFrames(
  videoUrl: string,
  rangeStart: number,
  rangeEnd: number,
  sampleCount: number,
  onProgress?: (pct: number) => void
): Promise<ExtractedFrame[]> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    const frames: ExtractedFrame[] = [];
    const safeStart = Math.max(0, rangeStart);
    const safeEnd = Math.max(safeStart + 0.2, rangeEnd);
    const count = Math.max(2, Math.min(20, sampleCount));

    video.onerror = () => {
      reject(new Error('Gagal memuat video untuk ekstraksi frame.'));
    };

    video.onloadeddata = async () => {
      try {
        const canvas = document.createElement('canvas');
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(video.videoWidth || 640, video.videoHeight || 640));
        canvas.width = Math.max(160, Math.round((video.videoWidth || 640) * scale));
        canvas.height = Math.max(160, Math.round((video.videoHeight || 360) * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context tidak tersedia.'));
          return;
        }

        const step = count > 1 ? (safeEnd - safeStart) / (count - 1) : 0;

        for (let i = 0; i < count; i++) {
          const ts = Math.min(video.duration || safeEnd, safeStart + i * step);
          await seekTo(video, ts);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          frames.push({
            id: `frame_${i}_${Math.round(ts * 100)}`,
            timestamp: Number(ts.toFixed(2)),
            dataUrl,
          });
          onProgress?.(Math.round(((i + 1) / count) * 100));
        }

        resolve(frames);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Gagal mengekstrak frame video.'));
      }
    };

    video.src = videoUrl;
  });
}

function seekTo(video: HTMLVideoElement, timeSeconds: number): Promise<void> {
  return new Promise((resolve) => {
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked);
      resolve();
    };
    video.addEventListener('seeked', onSeeked);
    video.currentTime = Math.min(Math.max(0, timeSeconds), video.duration || timeSeconds);
  });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Gagal membaca file ${file.name}`));
    reader.readAsDataURL(file);
  });
}
