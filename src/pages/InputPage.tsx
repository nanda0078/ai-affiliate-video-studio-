import React, { useRef, useState } from 'react';
import {
  Upload,
  Video,
  Trash2,
  RefreshCw,
  Play,
  ImagePlus,
  Star,
  AlertCircle,
  Loader2,
  Scissors,
  FileText,
  Mic,
  Copy,
} from 'lucide-react';
import type {
  AnalysisProject,
  DevelopmentMode,
  ProductPhoto,
  ProductPhotoAngle,
} from '../types/studio';
import {
  PRODUCT_PHOTO_SLOTS,
  PROMPT_SHOT_VIDEO_EXAMPLE,
  VOICE_OVER_SCRIPT_EXAMPLE,
  formatDuration,
  formatFileSize,
} from '../utils/defaults';
import { readFileAsDataUrl } from '../services/videoProcessor';
import { StudioCard } from '../components/ui/StudioUI';
import { DevelopmentModeSelect } from '../components/ui/DevelopmentModeSelect';

interface InputPageProps {
  project: AnalysisProject;
  videoObjectUrl: string | null;
  isAnalyzing: boolean;
  analysisProgress: string;
  analysisError: string | null;
  selectedMode: DevelopmentMode;
  onSelectMode: (mode: DevelopmentMode) => void;
  onProjectRename: (name: string) => void;
  onVideoUpload: (file: File) => Promise<void>;
  onVideoRemove: () => void;
  onVideoRangeChange: (start: number, end: number) => void;
  onAddOrReplaceProductPhoto: (angle: ProductPhotoAngle, label: string, photo: ProductPhoto) => void;
  onRemoveProductPhoto: (id: string) => void;
  onSetPrimaryPhoto: (id: string) => void;
  onUpdateProductInfo: (name: string, dimensions: string, notes: string) => void;
  onRunAnalysis: () => Promise<void>;
  onRunProductOnlyAnalysis: () => Promise<void>;
  inputVariant?: 'video' | 'shot-prompt';
  onPromptShotVideoChange?: (text: string) => void;
  onVoiceOverScriptChange?: (text: string) => void;
  onRunShotPromptAnalysis?: () => Promise<void>;
}

export const InputPage: React.FC<InputPageProps> = ({
  project,
  videoObjectUrl,
  isAnalyzing,
  analysisProgress,
  analysisError,
  selectedMode,
  onSelectMode,
  onProjectRename,
  onVideoUpload,
  onVideoRemove,
  onVideoRangeChange,
  onAddOrReplaceProductPhoto,
  onRemoveProductPhoto,
  onSetPrimaryPhoto,
  onUpdateProductInfo,
  onRunAnalysis,
  onRunProductOnlyAnalysis,
  inputVariant = 'video',
  onPromptShotVideoChange,
  onVoiceOverScriptChange,
  onRunShotPromptAnalysis,
}) => {
  const videoInputRef = useRef<HTMLInputElement>(null);
  const videoPlayerRef = useRef<HTMLVideoElement>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const handleVideoFile = async (file?: File) => {
    if (!file) return;
    setUploadErr(null);
    try {
      await onVideoUpload(file);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Gagal memuat video.');
    }
  };

  const handleProductFile = async (
    angle: ProductPhotoAngle,
    label: string,
    file?: File
  ) => {
    if (!file) return;
    setUploadErr(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const photo: ProductPhoto = {
        id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        angle,
        label,
        dataUrl,
        fileName: file.name,
        mimeType: file.type || 'image/jpeg',
        size: file.size,
      };
      onAddOrReplaceProductPhoto(angle, label, photo);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Gagal membaca foto produk.');
    }
  };

  const setCurrentTimeAs = (which: 'start' | 'end') => {
    const vid = videoPlayerRef.current;
    if (!vid || !project.videoMeta) return;
    const t = Number(vid.currentTime.toFixed(2));
    if (which === 'start') {
      onVideoRangeChange(Math.min(t, project.videoMeta.rangeEnd - 0.2), project.videoMeta.rangeEnd);
    } else {
      onVideoRangeChange(project.videoMeta.rangeStart, Math.max(t, project.videoMeta.rangeStart + 0.2));
    }
  };

  const canAnalyze = Boolean(
    project.videoMeta && videoObjectUrl && project.productPhotos.length >= 1 && !isAnalyzing
  );
  const hasShotOrVoice = Boolean(
    (project.promptShotVideoInput || '').trim().length > 0 ||
      (project.voiceOverScriptInput || '').trim().length > 0
  );
  const canAnalyzeShotPrompt = Boolean(
    hasShotOrVoice &&
      project.productPhotos.length >= 1 &&
      !isAnalyzing
  );
  const canAnalyzeProductOnly = Boolean(
    project.productPhotos.length >= 1 && !isAnalyzing
  );

  return (
    <div className="space-y-6">
      {/* Project Name */}
      <StudioCard title="Identitas Proyek Analisis" subtitle="Setiap proyek disimpan secara terpisah pada Riwayat Analisis.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Nama Proyek
            </label>
            <input
              type="text"
              value={project.name}
              onChange={(e) => onProjectRename(e.target.value)}
              placeholder="Contoh: Review Serum Vitamin C - Referensi TikTok"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Mode Pengembangan Video Target
            </label>
            <DevelopmentModeSelect
              value={selectedMode}
              onChange={onSelectMode}
            />
          </div>
        </div>
      </StudioCard>

      {uploadErr && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{uploadErr}</span>
        </div>
      )}

      {/* Section 3: INPUT VIDEO REFERENSI or PROMPT SHOT VIDEO */}
      {inputVariant === 'shot-prompt' ? (
        <>
          <StudioCard
            title="1. Prompt Shot Video"
            subtitle="Susun atau tempel instruksi adegan video affiliate secara berurutan berdasarkan pembagian shot, durasi, aktivitas visual, dan tujuan setiap adegan."
            action={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPromptShotVideoChange?.(PROMPT_SHOT_VIDEO_EXAMPLE)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Gunakan Contoh Shot 1–5
                </button>
                {(project.promptShotVideoInput || '').trim() && (
                  <button
                    type="button"
                    onClick={() => onPromptShotVideoChange?.('')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Bersihkan
                  </button>
                )}
              </div>
            }
          >
            <div>
              <textarea
                id="prompt-shot-video-input"
                aria-label="Prompt Shot Video"
                rows={13}
                value={project.promptShotVideoInput || ''}
                onChange={(e) => onPromptShotVideoChange?.(e.target.value)}
                placeholder={PROMPT_SHOT_VIDEO_EXAMPLE}
                className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-950 p-4 font-sans text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
              />
              <p className="mt-2 text-[11px] text-zinc-500">
                Isi Prompt Shot Video menjadi sumber referensi utama untuk urutan shot, rentang waktu, deskripsi visual, tujuan adegan, dan pembuatan prompt video affiliate akhir.
              </p>
            </div>
          </StudioCard>

          <StudioCard
            title="2. Skrip Voice-Over (15–30 Detik)"
            subtitle="Opsional: masukkan skrip narasi atau dialog bertimestamp untuk disinkronkan ke Scene Editor dan 20. AUDIO INSTRUCTIONS."
            action={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onVoiceOverScriptChange?.(VOICE_OVER_SCRIPT_EXAMPLE)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
                >
                  <Mic className="h-3.5 w-3.5" />
                  Gunakan Contoh Skrip
                </button>
                {(project.voiceOverScriptInput || '').trim() && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard?.writeText(project.voiceOverScriptInput || '')
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Salin Skrip
                    </button>
                    <button
                      type="button"
                      onClick={() => onVoiceOverScriptChange?.('')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Bersihkan
                    </button>
                  </>
                )}
              </div>
            }
          >
            <div>
              <textarea
                id="voice-over-script-input"
                aria-label="Skrip Voice-Over (15–30 Detik)"
                rows={6}
                value={project.voiceOverScriptInput || ''}
                onChange={(e) => onVoiceOverScriptChange?.(e.target.value)}
                placeholder={VOICE_OVER_SCRIPT_EXAMPLE}
                className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-950 p-4 font-sans text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none"
              />
            </div>
          </StudioCard>
        </>
      ) : (
        <StudioCard
          title="1. Input Video Affiliate Referensi"
          subtitle="Unggah video referensi (MP4, MOV, WebM). Analisis tidak berjalan otomatis sebelum Anda menekan tombol ANALISIS VIDEO."
          action={
            project.videoMeta && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Ganti Video
                </button>
                <button
                  type="button"
                  onClick={onVideoRemove}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            )
          }
        >
        <input
          ref={videoInputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm,video/*"
          className="hidden"
          onChange={(e) => handleVideoFile(e.target.files?.[0])}
        />

        {!project.videoMeta || !videoObjectUrl ? (
          <button
            type="button"
            onClick={() => videoInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-800 bg-zinc-950/60 px-6 py-12 text-center transition hover:border-violet-500/60 hover:bg-zinc-900/60"
          >
            <div className="rounded-full bg-violet-500/15 p-3 text-violet-400">
              <Upload className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-zinc-200">
              Klik untuk Unggah Video Affiliate Referensi
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Mendukung MP4, MOV, WebM, dan format video umum lainnya
            </p>
          </button>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-zinc-800 bg-black">
                <video
                  ref={videoPlayerRef}
                  src={videoObjectUrl}
                  controls
                  className="max-h-[360px] w-full object-contain"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
                  <div className="text-[11px] text-zinc-500">Nama File</div>
                  <div className="mt-0.5 truncate text-xs font-semibold text-zinc-200">
                    {project.videoMeta.fileName}
                  </div>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
                  <div className="text-[11px] text-zinc-500">Durasi Total</div>
                  <div className="mt-0.5 text-xs font-semibold text-zinc-200">
                    {formatDuration(project.videoMeta.duration)} ({project.videoMeta.duration.toFixed(1)}s)
                  </div>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
                  <div className="text-[11px] text-zinc-500">Resolusi &amp; Aspect Ratio</div>
                  <div className="mt-0.5 text-xs font-semibold text-zinc-200">
                    {project.videoMeta.width}×{project.videoMeta.height} • {project.videoMeta.aspectRatio}
                  </div>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
                  <div className="text-[11px] text-zinc-500">Ukuran File</div>
                  <div className="mt-0.5 text-xs font-semibold text-zinc-200">
                    {formatFileSize(project.videoMeta.fileSize)}
                  </div>
                </div>
              </div>

              {/* Timestamp Range Selector */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                  <Scissors className="h-3.5 w-3.5 text-cyan-400" />
                  Rentang Timestamp Analisis (Detik)
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Mulai (detik)</label>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={Math.max(0, project.videoMeta.rangeEnd - 0.2)}
                        step={0.1}
                        value={project.videoMeta.rangeStart}
                        onChange={(e) =>
                          onVideoRangeChange(
                            Math.max(0, Number(e.target.value)),
                            project.videoMeta!.rangeEnd
                          )
                        }
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100"
                      />
                      <button
                        type="button"
                        onClick={() => setCurrentTimeAs('start')}
                        className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1 text-[11px] text-zinc-300 hover:bg-zinc-700"
                        title="Gunakan posisi pemutar video saat ini"
                      >
                        Set
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">Selesai (detik)</label>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        min={project.videoMeta.rangeStart + 0.2}
                        max={project.videoMeta.duration}
                        step={0.1}
                        value={project.videoMeta.rangeEnd}
                        onChange={(e) =>
                          onVideoRangeChange(
                            project.videoMeta!.rangeStart,
                            Math.min(project.videoMeta!.duration, Number(e.target.value))
                          )
                        }
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100"
                      />
                      <button
                        type="button"
                        onClick={() => setCurrentTimeAs('end')}
                        className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1 text-[11px] text-zinc-300 hover:bg-zinc-700"
                        title="Gunakan posisi pemutar video saat ini"
                      >
                        Set
                      </button>
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-zinc-500">
                  Hanya frame pada rentang {project.videoMeta.rangeStart}s – {project.videoMeta.rangeEnd}s yang akan diekstrak dan dikirim ke AI Video Analyzer.
                </p>
              </div>
            </div>
          </div>
        )}
      </StudioCard>
      )}

      {/* Section 4: PRODUCT INPUT */}
      <StudioCard
        title={
          inputVariant === 'shot-prompt'
            ? '3. PRODUCT INPUT — Foto Produk Pengguna (Product Source of Truth)'
            : '2. PRODUCT INPUT — Foto Produk Pengguna (Product Source of Truth)'
        }
        subtitle="Unggah minimal 1 foto produk Anda. Seluruh foto akan dianalisis AI sebagai SATU identitas produk yang sama."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-5">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Nama / Merek Produk Anda (Opsional)
            </label>
            <input
              type="text"
              value={project.userProductNameInput}
              onChange={(e) =>
                onUpdateProductInfo(
                  e.target.value,
                  project.userProductDimensionsInput || '',
                  project.userProductNotesInput
                )
              }
              placeholder="Contoh: Pompa Penyedot Debu Portable X2"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Dimensi / Ukuran Real Produk (Opsional)
            </label>
            <input
              type="text"
              value={project.userProductDimensionsInput || ''}
              onChange={(e) =>
                onUpdateProductInfo(
                  project.userProductNameInput,
                  e.target.value,
                  project.userProductNotesInput
                )
              }
              placeholder="Contoh: 32 x 10 x 9 cm (seukuran botol minum 1L, 1 tangan)"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Catatan Karakteristik Penting (Opsional)
            </label>
            <input
              type="text"
              value={project.userProductNotesInput}
              onChange={(e) =>
                onUpdateProductInfo(
                  project.userProductNameInput,
                  project.userProductDimensionsInput || '',
                  e.target.value
                )
              }
              placeholder="Contoh: Bodi plastik matte hitam, ujung nozzle transparan"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCT_PHOTO_SLOTS.map((slot) => {
            const existing = project.productPhotos.find((p) => p.angle === slot.angle);
            const isPrimary =
              project.productPhotos.length > 0 && project.productPhotos[0].id === existing?.id;

            return (
              <div
                key={slot.angle}
                className={`flex flex-col justify-between rounded-xl border p-3 transition ${
                  isPrimary
                    ? 'border-cyan-500/50 bg-cyan-950/15'
                    : 'border-zinc-800 bg-zinc-950/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-zinc-200">{slot.label}</span>
                    {isPrimary && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                        <Star className="h-2.5 w-2.5" />
                        Utama
                      </span>
                    )}
                  </div>

                  {existing ? (
                    <div className="relative aspect-square overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
                      <img
                        src={existing.dataUrl}
                        alt={slot.label}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ) : (
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800 bg-zinc-900/40 p-3 text-center transition hover:border-cyan-500/50 hover:bg-zinc-900">
                      <ImagePlus className="h-5 w-5 text-zinc-500" />
                      <span className="mt-2 text-[11px] font-medium text-zinc-300">
                        Pilih Foto
                      </span>
                      <span className="mt-1 text-[10px] text-zinc-500 leading-tight">
                        {slot.description}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleProductFile(slot.angle, slot.label, e.target.files?.[0])
                        }
                      />
                    </label>
                  )}
                </div>

                {existing && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
                    <label className="cursor-pointer rounded border border-zinc-700 bg-zinc-800 px-2 py-1 text-[11px] text-zinc-200 hover:bg-zinc-700">
                      Ganti
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleProductFile(slot.angle, slot.label, e.target.files?.[0])
                        }
                      />
                    </label>
                    {!isPrimary && (
                      <button
                        type="button"
                        onClick={() => onSetPrimaryPhoto(existing.id)}
                        className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-[11px] text-cyan-300 hover:bg-cyan-500/20"
                      >
                        Jadikan Utama
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveProductPhoto(existing.id)}
                      className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-500/20"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </StudioCard>

      {/* Action Bar: ANALISIS VIDEO */}
      <StudioCard className="border-violet-500/30 bg-zinc-900/90">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Video className="h-4 w-4 text-violet-400" />
              Siap Menjalankan AI Video Analyzer?
            </h4>
            <p className="mt-1 text-xs text-zinc-400">
              {inputVariant === 'shot-prompt'
                ? !hasShotOrVoice
                  ? 'Isi minimal Prompt Shot Video atau Skrip Voice-Over terlebih dahulu.'
                  : project.productPhotos.length === 0
                    ? 'Unggah minimal 1 foto produk Anda.'
                    : `${(project.promptShotVideoInput || '').trim() ? 'Prompt Shot Video' : 'Skrip Voice-Over'} dan ${project.productPhotos.length} foto produk siap dianalisis.`
                : !project.videoMeta
                  ? 'Unggah video referensi terlebih dahulu.'
                  : project.productPhotos.length === 0
                    ? 'Unggah minimal 1 foto produk Anda.'
                    : `Video (${project.videoMeta.fileName}) dan ${project.productPhotos.length} foto produk siap dianalisis.`}
            </p>
            {analysisProgress && (
              <p className="mt-1.5 text-xs font-medium text-cyan-300">{analysisProgress}</p>
            )}
            {analysisError && (
              <p className="mt-1.5 text-xs font-medium text-rose-400">{analysisError}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {inputVariant !== 'shot-prompt' && (
              <button
                type="button"
                disabled={!canAnalyzeProductOnly}
                onClick={onRunProductOnlyAnalysis}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-3 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                title="Buat konsep video & adegan langsung dari foto produk tanpa video referensi"
              >
                {isAnalyzing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                ANALISIS PRODUK SAJA (Tanpa Video)
              </button>
            )}

            {inputVariant === 'shot-prompt' ? (
              <button
                type="button"
                disabled={!canAnalyzeShotPrompt}
                onClick={onRunShotPromptAnalysis}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:from-violet-500 hover:to-cyan-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menganalisis...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    ANALISIS SHOT &amp; PRODUK
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                disabled={!canAnalyze}
                onClick={onRunAnalysis}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:from-violet-500 hover:to-cyan-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menganalisis...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    ANALISIS VIDEO
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </StudioCard>

      {/* Extracted Frames Preview */}
      {project.extractedFrames.length > 0 && (
        <StudioCard
          title={`Keyframe Ter-ekstrak (${project.extractedFrames.length} Frame)`}
          subtitle="Frame hasil sampling dari rentang timestamp yang dipilih untuk analisis multimodal."
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {project.extractedFrames.map((f) => (
              <div key={f.id} className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
                <img src={f.dataUrl} alt={`Frame ${f.timestamp}s`} className="aspect-video w-full object-cover" />
                <div className="px-2 py-1 text-center font-mono text-[10px] text-zinc-400">
                  {f.timestamp}s
                </div>
              </div>
            ))}
          </div>
        </StudioCard>
      )}
    </div>
  );
};
