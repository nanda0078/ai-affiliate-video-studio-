import React from 'react';
import {
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Activity,
  Camera,
  Hand,
} from 'lucide-react';
import type { AnalysisProject, NavTabId, SceneItem } from '../types/studio';
import { EmptyAnalysisState, InfoGrid, StudioCard } from '../components/ui/StudioUI';

interface MotionScenesPageProps {
  project: AnalysisProject;
  onNavigate: (tab: NavTabId) => void;
  onUpdateScenes: (scenes: SceneItem[]) => void;
}

export const MotionScenesPage: React.FC<MotionScenesPageProps> = ({
  project,
  onNavigate,
  onUpdateScenes,
}) => {
  if (!project.interactionAnalysis && project.scenes.length === 0) {
    return (
      <EmptyAnalysisState
        title="Analisis Gerakan & Adegan Belum Tersedia"
        description="Jalankan ANALISIS VIDEO terlebih dahulu untuk memetakan gerakan 8-parameter, interaksi manusia, teknik kamera, dan timeline adegan."
        actionLabel="Ke Input Video & Produk"
        onAction={() => onNavigate('input')}
      />
    );
  }

  const moveScene = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= project.scenes.length) return;
    const copy = [...project.scenes];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    const renumbered = copy.map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    onUpdateScenes(renumbered);
  };

  const toggleLock = (id: string) => {
    onUpdateScenes(
      project.scenes.map((s) => (s.id === id ? { ...s, locked: !s.locked } : s))
    );
  };

  const deleteScene = (id: string) => {
    const next = project.scenes
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    onUpdateScenes(next);
  };

  const addScene = () => {
    const last = project.scenes[project.scenes.length - 1];
    const start = last ? last.endTime : 0;
    const end = Number((start + 3).toFixed(1));
    const newScene: SceneItem = {
      id: `scene_${Date.now()}`,
      sceneNumber: project.scenes.length + 1,
      startTime: start,
      endTime: end,
      duration: 3,
      visualDescription: 'Adegan tambahan baru — deskripsikan visual di Scene Editor.',
      productPosition: 'Tengah frame',
      subjectPosition: 'Subjek memegang produk',
      subjectAction: 'Menunjukkan detail produk',
      productInteraction: 'Memutar produk perlahan',
      cameraAngle: 'Eye-level',
      cameraMovement: 'Static / Slight push-in',
      lighting: 'Soft studio lighting',
      background: 'Clean lifestyle background',
      transition: 'Smooth cut',
      textOverlay: '',
      voiceOver: '',
      locked: false,
      lockedFields: [],
    };
    onUpdateScenes([...project.scenes, newScene]);
  };

  return (
    <div className="space-y-6">
      {/* Section 6: Motion & Action Analyzer */}
      <StudioCard
        title="Motion & Action Analyzer (8 Parameter Gerakan)"
        subtitle="Analisis gerakan spesifik berbasis informasi visual nyata pada frame video referensi."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-medium text-violet-300">
            <Activity className="h-3.5 w-3.5" />
            {project.motions.length} Gerakan Terdeteksi
          </span>
        }
      >
        {project.motions.length === 0 ? (
          <p className="text-xs text-zinc-400">Belum ada data gerakan.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {project.motions.map((m, idx) => (
              <div
                key={m.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-violet-300">
                    Gerakan #{idx + 1} • Adegan {m.sceneNumber}
                  </span>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                    {m.speed} • {m.duration}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                  <div>
                    <span className="text-zinc-500">1. Posisi Awal: </span>
                    <span className="text-zinc-200">{m.startPosition}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">2. Gerakan: </span>
                    <span className="text-zinc-200">{m.actionPerformed}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">3. Arah: </span>
                    <span className="text-zinc-200">{m.direction}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">4–5. Kecepatan &amp; Durasi: </span>
                    <span className="text-zinc-200">
                      {m.speed} ({m.duration})
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">6. Posisi Akhir: </span>
                    <span className="text-zinc-200">{m.endPosition}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">7. Hubungan Produk: </span>
                    <span className="text-zinc-200">{m.relationToProduct}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-zinc-500">8. Hubungan Kamera: </span>
                    <span className="text-zinc-200">{m.relationToCamera}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </StudioCard>

      {/* Section 5D & 5E */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {project.interactionAnalysis && (
          <StudioCard
            title="D. Analisis Interaksi Manusia & Produk"
            action={<Hand className="h-4 w-4 text-cyan-400" />}
          >
            <InfoGrid
              items={[
                { label: 'Memegang Produk', value: project.interactionAnalysis.holding },
                { label: 'Mengambil Produk', value: project.interactionAnalysis.pickingUp },
                { label: 'Membuka Kemasan', value: project.interactionAnalysis.openingPackaging },
                { label: 'Memutar Produk', value: project.interactionAnalysis.rotating },
                { label: 'Memperlihatkan Detail', value: project.interactionAnalysis.showingDetails },
                { label: 'Menggunakan Produk', value: project.interactionAnalysis.usingProduct },
                { label: 'Menempatkan Kembali', value: project.interactionAnalysis.placingBack },
                { label: 'Interaksi Lingkungan', value: project.interactionAnalysis.environmentInteraction },
              ]}
            />
          </StudioCard>
        )}

        {project.cameraAnalysis && (
          <StudioCard
            title="E. Analisis Kamera"
            action={<Camera className="h-4 w-4 text-amber-400" />}
          >
            <InfoGrid
              items={[
                { label: 'Camera Angle', value: project.cameraAnalysis.cameraAngle },
                { label: 'Camera Distance', value: project.cameraAnalysis.cameraDistance },
                { label: 'Shot Breakdown (Close-up/Medium/Wide)', value: project.cameraAnalysis.shotBreakdown },
                { label: 'Camera Movement (Pan/Tilt/Track/Zoom)', value: project.cameraAnalysis.cameraMovement },
                { label: 'Perubahan Fokus', value: project.cameraAnalysis.focusChanges },
              ]}
            />
          </StudioCard>
        )}
      </div>

      {/* Section 7: Timeline & Scene Analyzer */}
      <StudioCard
        title="Timeline Visual & Rekonstruksi Adegan"
        subtitle="Urutkan, kunci, tambah, atau hapus adegan. Edit detail lengkap di Scene Editor."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addScene}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Adegan
            </button>
            <button
              type="button"
              onClick={() => onNavigate('scene-editor')}
              className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              Buka Scene Editor
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          {project.scenes.map((scene, idx) => (
            <div
              key={scene.id}
              className={`rounded-xl border p-4 transition ${
                scene.locked
                  ? 'border-amber-500/40 bg-amber-950/10'
                  : 'border-zinc-800 bg-zinc-950/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-cyan-500/15 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300 border border-cyan-500/30">
                    Scene {scene.sceneNumber}
                  </span>
                  <span className="font-mono text-xs text-zinc-400">
                    {scene.startTime}s – {scene.endTime}s ({scene.duration}s)
                  </span>
                  {scene.locked && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      <Lock className="h-3 w-3" />
                      Terkunci
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveScene(idx, -1)}
                    disabled={idx === 0}
                    className="rounded border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-zinc-100 disabled:opacity-30"
                    title="Geser ke atas"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveScene(idx, 1)}
                    disabled={idx === project.scenes.length - 1}
                    className="rounded border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-zinc-100 disabled:opacity-30"
                    title="Geser ke bawah"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLock(scene.id)}
                    className="rounded border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-amber-300"
                    title={scene.locked ? 'Buka kunci adegan' : 'Kunci adegan'}
                  >
                    {scene.locked ? <Lock className="h-3.5 w-3.5 text-amber-400" /> : <Unlock className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteScene(scene.id)}
                    className="rounded border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                    title="Hapus adegan"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-zinc-300 md:grid-cols-3">
                <div className="md:col-span-2">
                  <span className="text-zinc-500">Visual: </span>
                  {scene.visualDescription}
                </div>
                <div>
                  <span className="text-zinc-500">Kamera: </span>
                  {scene.cameraAngle} • {scene.cameraMovement}
                </div>
                <div>
                  <span className="text-zinc-500">Posisi Produk &amp; Subjek: </span>
                  {scene.productPosition} / {scene.subjectPosition}
                </div>
                <div>
                  <span className="text-zinc-500">Interaksi: </span>
                  {scene.productInteraction}
                </div>
                <div>
                  <span className="text-zinc-500">Lighting &amp; Transisi: </span>
                  {scene.lighting} • {scene.transition}
                </div>
              </div>
            </div>
          ))}
        </div>
      </StudioCard>
    </div>
  );
};
