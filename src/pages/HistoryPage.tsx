import React from 'react';
import { FolderOpen, Trash2, Plus, Save, Clock } from 'lucide-react';
import type { AnalysisProject } from '../types/studio';
import { StudioCard } from '../components/ui/StudioUI';

interface HistoryPageProps {
  projects: AnalysisProject[];
  activeProjectId: string;
  onSaveCurrent: () => Promise<void>;
  onCreateNew: () => Promise<void>;
  onOpenProject: (id: string) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  projects,
  activeProjectId,
  onSaveCurrent,
  onCreateNew,
  onOpenProject,
  onDeleteProject,
}) => {
  return (
    <div className="space-y-6">
      <StudioCard
        title="Riwayat Analisis &amp; Manajemen Proyek"
        subtitle="Proyek, foto produk, timeline, hasil analisis, dan prompt disimpan secara lokal di IndexedDB browser."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onSaveCurrent}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              <Save className="h-3.5 w-3.5" />
              Simpan Proyek Aktif
            </button>
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Proyek Baru
            </button>
          </div>
        }
      >
        {projects.length === 0 ? (
          <p className="text-xs text-zinc-400">Belum ada proyek tersimpan.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map((p) => {
              const isActive = p.id === activeProjectId;
              return (
                <div
                  key={p.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                    isActive
                      ? 'border-violet-500 bg-violet-500/10'
                      : 'border-zinc-800 bg-zinc-950/60'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-zinc-100">{p.name}</h4>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500">
                          <Clock className="h-3 w-3" />
                          Diperbarui {new Date(p.updatedAt).toLocaleString('id-ID')}
                        </div>
                      </div>
                      {isActive && (
                        <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-violet-300 border border-violet-500/30">
                          Aktif
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-zinc-400">
                      <span className="rounded bg-zinc-900 px-2 py-0.5 border border-zinc-800">
                        Video: {p.videoMeta ? p.videoMeta.fileName : 'Tidak ada'}
                      </span>
                      <span className="rounded bg-zinc-900 px-2 py-0.5 border border-zinc-800">
                        Foto Produk: {p.productPhotos.length}
                      </span>
                      <span className="rounded bg-zinc-900 px-2 py-0.5 border border-zinc-800">
                        Adegan: {p.scenes.length}
                      </span>
                      <span className="rounded bg-zinc-900 px-2 py-0.5 border border-zinc-800">
                        Prompt: {p.generatedPrompt ? 'Tersedia' : 'Belum'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-zinc-800/70 pt-3">
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => onOpenProject(p.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        Buka Proyek
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteProject(p.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </StudioCard>
    </div>
  );
};
