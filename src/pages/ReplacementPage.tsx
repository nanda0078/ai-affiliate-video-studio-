import React from 'react';
import { Repeat, Sparkles, Check, Loader2, RefreshCw } from 'lucide-react';
import type {
  AnalysisProject,
  DevelopmentMode,
  NavTabId,
  ProductReplacementMapping,
} from '../types/studio';
import { EmptyAnalysisState, InfoGrid, StudioCard } from '../components/ui/StudioUI';

interface ReplacementPageProps {
  project: AnalysisProject;
  isGeneratingVariations: boolean;
  onNavigate: (tab: NavTabId) => void;
  onUpdateReplacement: (mapping: ProductReplacementMapping) => void;
  onGenerateVariations: (useAI: boolean) => Promise<void>;
}

const MODE_CARDS: Array<{
  mode: DevelopmentMode;
  badge: string;
  title: string;
  desc: string;
}> = [
  {
    mode: 'reference_replication',
    badge: 'MODE A',
    title: 'Reference Motion Replication',
    desc: 'Mempertahankan urutan adegan, gerakan relevan, sudut & pergerakan kamera, komposisi, dan tempo video referensi dengan produk Anda sebagai pengganti.',
  },
  {
    mode: 'product_showcase',
    badge: 'MODE B',
    title: 'Product Showcase',
    desc: 'Menyusun konsep demonstrasi baru berdasarkan karakteristik, bentuk, fungsi, keunggulan visual, dan cara penggunaan produk Anda.',
  },
  {
    mode: 'creative_variation',
    badge: 'MODE C',
    title: 'Creative Affiliate Variation',
    desc: 'Menghasilkan beberapa alternatif konsep affiliate yang benar-benar berbeda pendekatan visual, gerakan, komposisi, atau urutan adegannya.',
  },
];

export const ReplacementPage: React.FC<ReplacementPageProps> = ({
  project,
  isGeneratingVariations,
  onNavigate,
  onUpdateReplacement,
  onGenerateVariations,
}) => {
  if (!project.replacementMapping) {
    return (
      <EmptyAnalysisState
        title="Product Replacement Mapping Belum Tersedia"
        description="Jalankan ANALISIS VIDEO terlebih dahulu untuk memetakan penggantian produk referensi dengan produk pengguna secara fisik dan logis."
        actionLabel="Ke Input Video & Produk"
        onAction={() => onNavigate('input')}
      />
    );
  }

  const mapping = project.replacementMapping;

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <StudioCard
        title="Mode Pengembangan Video"
        subtitle="Pilih pendekatan penyusunan konsep video affiliate baru."
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {MODE_CARDS.map((card) => {
            const active = mapping.mode === card.mode;
            return (
              <button
                key={card.mode}
                type="button"
                onClick={() => onUpdateReplacement({ ...mapping, mode: card.mode })}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-violet-500 bg-violet-500/15 shadow-sm shadow-violet-900/20'
                    : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                    {card.badge}
                  </span>
                  {active && <Check className="h-4 w-4 text-violet-400" />}
                </div>
                <div className="mt-2.5 text-sm font-semibold text-zinc-100">{card.title}</div>
                <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{card.desc}</p>
              </button>
            );
          })}
        </div>
      </StudioCard>

      {/* Intelligent Product Replacement Summary */}
      <StudioCard
        title="Intelligent Product Replacement &amp; Kelayakan Fisik"
        subtitle="Menyesuaikan skala, perspektif, interaksi tangan, serta menghapus identitas merek referensi."
        action={<Repeat className="h-4 w-4 text-cyan-400" />}
      >
        <InfoGrid
          items={[
            { label: 'Ringkasan Adaptasi', value: mapping.adaptationSummary },
            { label: 'Kelayakan Fisik & Fungsi', value: mapping.physicalFeasibilityNotes },
            { label: 'Penghapusan Merek Referensi', value: mapping.brandRemovalNotes },
          ]}
        />
        <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Konsep Video Affiliate Baru
          </div>
          <textarea
            rows={3}
            value={mapping.newVideoConceptSummary}
            onChange={(e) =>
              onUpdateReplacement({ ...mapping, newVideoConceptSummary: e.target.value })
            }
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-900 p-3 text-sm text-zinc-100 focus:border-violet-500 focus:outline-none"
          />
        </div>
      </StudioCard>

      {/* Creative Variations (always shown for Mode C or when variations exist) */}
      {(mapping.mode === 'creative_variation' || mapping.creativeVariations.length > 0) && (
        <StudioCard
          title="Alternatif Konsep Kreatif (Mode C)"
          subtitle="Setiap variasi memiliki pendekatan visual, gerakan, komposisi, dan alur adegan yang berbeda."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isGeneratingVariations}
                onClick={() => onGenerateVariations(false)}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 disabled:opacity-40"
              >
                Buat Variasi Lokal
              </button>
              <button
                type="button"
                disabled={isGeneratingVariations}
                onClick={() => onGenerateVariations(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-40"
              >
                {isGeneratingVariations ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Generate Variasi (AI)
              </button>
            </div>
          }
        >
          {/* Konsep Original (Konsep Utama) sebagai Pembanding */}
          <div className="mb-5 rounded-xl border border-violet-500/35 bg-violet-950/15 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-violet-500/40 bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-200">
                  Konsep Original (Konsep Utama)
                </span>
                <span className="text-xs font-semibold text-zinc-100">
                  Acuan Pembanding Sebelum Memilih Alternatif
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3 text-xs text-zinc-300">
              <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-2.5">
                <span className="text-[11px] font-semibold text-violet-300 block mb-1">
                  Ide &amp; Konsep Utama
                </span>
                <p className="leading-relaxed">
                  {mapping.adaptationSummary ||
                    mapping.newVideoConceptSummary ||
                    project.videoIdentification?.marketingConcept ||
                    'Mengadaptasi konsep video referensi dengan produk pengguna.'}
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-2.5">
                <span className="text-[11px] font-semibold text-violet-300 block mb-1">
                  Karakteristik &amp; Gaya Penyajian
                </span>
                <p className="leading-relaxed">
                  {project.videoIdentification?.presentationStyle
                    ? `${project.videoIdentification.presentationStyle}. `
                    : ''}
                  {project.visualAnalysis
                    ? `Lingkungan: ${project.visualAnalysis.environment}; Pencahayaan: ${project.visualAnalysis.lighting}.`
                    : 'Mengikuti gaya visual referensi.'}
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-2.5">
                <span className="text-[11px] font-semibold text-violet-300 block mb-1">
                  Arah Visual &amp; Kamera
                </span>
                <p className="leading-relaxed">
                  {project.cameraAnalysis
                    ? `${project.cameraAnalysis.cameraAngle} • ${project.cameraAnalysis.cameraMovement}`
                    : 'Mengikuti arah kamera dan komposisi video referensi.'}
                </p>
              </div>
            </div>
          </div>

          {mapping.creativeVariations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 p-6 text-center">
              <Sparkles className="mx-auto h-5 w-5 text-amber-400" />
              <p className="mt-2 text-xs text-zinc-300">
                Belum ada pilihan variasi kreatif untuk Mode C.
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                Klik <strong>&ldquo;Buat Variasi Lokal&rdquo;</strong> atau <strong>&ldquo;Generate Variasi (AI)&rdquo;</strong> di atas untuk membuat 3 pilihan konsep yang berbeda.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {mapping.creativeVariations.map((v) => {
                const selected = mapping.selectedVariationId === v.id;
                return (
                  <div
                    key={v.id}
                    className={`rounded-xl border p-4 transition ${
                      selected
                        ? 'border-cyan-500/60 bg-cyan-950/15'
                        : 'border-zinc-800 bg-zinc-950/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-zinc-100">{v.title}</h4>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateReplacement({
                            ...mapping,
                            mode: 'creative_variation',
                            selectedVariationId: v.id,
                            newVideoConceptSummary: `${v.title} — ${v.visualApproach} ${v.sceneFlow}`,
                          })
                        }
                        className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium ${
                          selected
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {selected ? 'Terpilih' : 'Pilih Variasi'}
                      </button>
                    </div>
                    <div className="mt-3 space-y-1.5 text-xs text-zinc-300">
                      <p><span className="text-zinc-500">Visual:</span> {v.visualApproach}</p>
                      <p><span className="text-zinc-500">Gerakan:</span> {v.motionConcept}</p>
                      <p><span className="text-zinc-500">Komposisi:</span> {v.compositionConcept}</p>
                      <p><span className="text-zinc-500">Alur Adegan:</span> {v.sceneFlow}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </StudioCard>
      )}

      {/* Scene-by-scene Mapping */}
      <StudioCard
        title="Pemetaan Penggantian Produk per Adegan"
        subtitle="Perbandingan aksi produk referensi vs adaptasi aksi produk pengguna."
      >
        <div className="space-y-3">
          {mapping.sceneMappings.map((sm) => (
            <div
              key={sm.sceneNumber}
              className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
            >
              <div className="text-xs font-bold text-violet-300 mb-2">
                Adegan {sm.sceneNumber}
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
                <div>
                  <span className="text-zinc-500 block">Aksi Produk Referensi:</span>
                  <span className="text-zinc-300">{sm.referenceProductAction}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Adaptasi Produk Pengguna:</span>
                  <span className="text-cyan-200 font-medium">{sm.adaptedUserProductAction}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Skala Relatif &amp; Perspektif:</span>
                  <span className="text-zinc-300">{sm.relativeScaleAndPerspective}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Penyesuaian Interaksi Fisik:</span>
                  <span className="text-zinc-300">{sm.physicalInteractionAdjustment}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </StudioCard>
    </div>
  );
};
