import React, { useState } from 'react';
import { Lock, Unlock, Plus, Trash2 } from 'lucide-react';
import type {
  AnalysisProject,
  LockableSceneField,
  NavTabId,
  SceneItem,
} from '../types/studio';
import { EmptyAnalysisState, StudioCard } from '../components/ui/StudioUI';

interface SceneEditorPageProps {
  project: AnalysisProject;
  onNavigate: (tab: NavTabId) => void;
  onUpdateScenes: (scenes: SceneItem[]) => void;
}

const EDITABLE_FIELDS: Array<{
  key: LockableSceneField;
  label: string;
  multiline?: boolean;
}> = [
  { key: 'visualDescription', label: 'Deskripsi Adegan (Scene Description)', multiline: true },
  { key: 'productInteraction', label: 'Aksi Produk (Product Action)', multiline: true },
  { key: 'subjectAction', label: 'Interaksi Manusia (Human Interaction)', multiline: true },
  { key: 'cameraMovement', label: 'Pergerakan Kamera (Camera Movement)' },
  { key: 'cameraAngle', label: 'Sudut Kamera (Camera Angle)' },
  { key: 'lighting', label: 'Pencahayaan (Lighting)' },
  { key: 'background', label: 'Latar Belakang (Background)' },
  { key: 'transition', label: 'Transisi (Transition)' },
  { key: 'textOverlay', label: 'Teks Layar (Text Overlay)' },
  { key: 'voiceOver', label: 'Narasi / Voice-over', multiline: true },
];

export const SceneEditorPage: React.FC<SceneEditorPageProps> = ({
  project,
  onNavigate,
  onUpdateScenes,
}) => {
  const [selectedId, setSelectedId] = useState<string>(project.scenes[0]?.id || '');

  if (project.scenes.length === 0) {
    return (
      <EmptyAnalysisState
        title="Belum Ada Adegan di Scene Editor"
        description="Jalankan ANALISIS VIDEO terlebih dahulu atau tambahkan adegan baru untuk mengedit setiap scene secara terpisah."
        actionLabel="Ke Input Video & Produk"
        onAction={() => onNavigate('input')}
      />
    );
  }

  const activeScene =
    project.scenes.find((s) => s.id === selectedId) || project.scenes[0];

  const updateField = <K extends keyof SceneItem>(
    sceneId: string,
    key: K,
    value: SceneItem[K]
  ) => {
    onUpdateScenes(
      project.scenes.map((s) => (s.id === sceneId ? { ...s, [key]: value } : s))
    );
  };

  const toggleFieldLock = (sceneId: string, field: LockableSceneField) => {
    onUpdateScenes(
      project.scenes.map((s) => {
        if (s.id !== sceneId) return s;
        const exists = s.lockedFields.includes(field);
        return {
          ...s,
          lockedFields: exists
            ? s.lockedFields.filter((f) => f !== field)
            : [...s.lockedFields, field],
        };
      })
    );
  };

  const addNewScene = () => {
    const last = project.scenes[project.scenes.length - 1];
    const start = last ? last.endTime : 0;
    const newScene: SceneItem = {
      id: `scene_${Date.now()}`,
      sceneNumber: project.scenes.length + 1,
      startTime: start,
      endTime: Number((start + 3).toFixed(1)),
      duration: 3,
      visualDescription: 'Adegan baru',
      productPosition: 'Tengah frame',
      subjectPosition: 'Subjek memegang produk',
      subjectAction: 'Menunjukkan produk ke kamera',
      productInteraction: 'Memutar produk perlahan',
      cameraAngle: 'Eye-level',
      cameraMovement: 'Slow push-in',
      lighting: 'Soft studio key light',
      background: 'Clean studio desk',
      transition: 'Smooth cut',
      textOverlay: '',
      voiceOver: '',
      locked: false,
      lockedFields: [],
    };
    onUpdateScenes([...project.scenes, newScene]);
    setSelectedId(newScene.id);
  };

  const deleteScene = (id: string) => {
    const filtered = project.scenes
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    onUpdateScenes(filtered);
    if (filtered[0]) setSelectedId(filtered[0].id);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Scene List Sidebar */}
      <div className="lg:col-span-4 space-y-3">
        <StudioCard
          title={`Daftar Adegan (${project.scenes.length})`}
          action={
            <button
              type="button"
              onClick={addNewScene}
              className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah
            </button>
          }
        >
          <div className="space-y-2">
            {project.scenes.map((s) => {
              const isSelected = s.id === activeScene.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-violet-500 bg-violet-500/15'
                      : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-100">
                      Scene {s.sceneNumber}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] text-zinc-400">
                        {s.duration}s
                      </span>
                      {s.locked && <Lock className="h-3 w-3 text-amber-400" />}
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-zinc-400">
                    {s.visualDescription}
                  </p>
                </button>
              );
            })}
          </div>
        </StudioCard>
      </div>

      {/* Active Scene Detail Editor */}
      <div className="lg:col-span-8">
        <StudioCard
          title={`Edit Scene ${activeScene.sceneNumber}`}
          subtitle="Kunci elemen tertentu agar tidak berubah saat prompt direvisi."
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateField(activeScene.id, 'locked', !activeScene.locked)
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  activeScene.locked
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : 'border-zinc-700 bg-zinc-800 text-zinc-200'
                }`}
              >
                {activeScene.locked ? (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    Adegan Terkunci
                  </>
                ) : (
                  <>
                    <Unlock className="h-3.5 w-3.5" />
                    Kunci Adegan
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => deleteScene(activeScene.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            {activeScene.referenceFrameDataUrl && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <div className="text-[11px] font-medium text-zinc-400 mb-2">
                  Preview Frame Referensi (Timestamp {activeScene.startTime}s)
                </div>
                <img
                  src={activeScene.referenceFrameDataUrl}
                  alt={`Scene ${activeScene.sceneNumber}`}
                  className="max-h-48 rounded-lg object-contain"
                />
              </div>
            )}

            {/* Duration & Timestamps */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Mulai (detik)</label>
                <input
                  type="number"
                  step={0.1}
                  value={activeScene.startTime}
                  onChange={(e) =>
                    updateField(activeScene.id, 'startTime', Number(e.target.value))
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Selesai (detik)</label>
                <input
                  type="number"
                  step={0.1}
                  value={activeScene.endTime}
                  onChange={(e) =>
                    updateField(activeScene.id, 'endTime', Number(e.target.value))
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Durasi (detik)</label>
                <input
                  type="number"
                  step={0.1}
                  value={activeScene.duration}
                  onChange={(e) =>
                    updateField(activeScene.id, 'duration', Number(e.target.value))
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100"
                />
              </div>
            </div>

            {/* Editable & Lockable Fields */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {EDITABLE_FIELDS.map((f) => {
                const isFieldLocked = activeScene.lockedFields.includes(f.key);
                const val = String(activeScene[f.key] ?? '');
                return (
                  <div
                    key={f.key}
                    className={f.multiline ? 'md:col-span-2' : ''}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-zinc-300">
                        {f.label}
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFieldLock(activeScene.id, f.key)}
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] ${
                          isFieldLocked
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {isFieldLocked ? (
                          <>
                            <Lock className="h-2.5 w-2.5" /> Terkunci
                          </>
                        ) : (
                          <>
                            <Unlock className="h-2.5 w-2.5" /> Kunci
                          </>
                        )}
                      </button>
                    </div>
                    {f.multiline ? (
                      <textarea
                        rows={2}
                        disabled={activeScene.locked || isFieldLocked}
                        value={val}
                        onChange={(e) =>
                          updateField(activeScene.id, f.key, e.target.value)
                        }
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 disabled:opacity-60 focus:border-violet-500 focus:outline-none"
                      />
                    ) : (
                      <input
                        type="text"
                        disabled={activeScene.locked || isFieldLocked}
                        value={val}
                        onChange={(e) =>
                          updateField(activeScene.id, f.key, e.target.value)
                        }
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 disabled:opacity-60 focus:border-violet-500 focus:outline-none"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </StudioCard>
      </div>
    </div>
  );
};
