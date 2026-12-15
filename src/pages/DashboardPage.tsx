import React from 'react';
import {
  Video,
  Package,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Info,
  Copy,
} from 'lucide-react';
import type { AnalysisProject, NavTabId } from '../types/studio';
import {
  CollapsiblePanel,
  ConsistencyBadge,
  EmptyAnalysisState,
  InfoGrid,
  StudioCard,
} from '../components/ui/StudioUI';
import { APP_FULL_NAME, formatDuration } from '../utils/defaults';

interface DashboardPageProps {
  project: AnalysisProject;
  onNavigate: (tab: NavTabId) => void;
  onCopyText: (text: string, label: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  project,
  onNavigate,
  onCopyText,
}) => {
  const hasAnalysis = Boolean(project.videoIdentification);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-xl border border-violet-500/25 bg-gradient-to-r from-violet-950/40 via-zinc-900 to-cyan-950/30 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-300">
              <Info className="h-3.5 w-3.5" />
              {APP_FULL_NAME} • Analyzer &amp; AI Video Prompt Generator
            </div>
            <h2 className="mt-2.5 text-xl font-bold text-zinc-100">{project.name}</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Alur kerja: Upload Video Referensi + Foto Produk &rarr; Analisis AI &rarr; Rekonstruksi Gerakan &amp; Adegan &rarr; Product Replacement &rarr; Consistency Check &rarr; Final Prompt (Bahasa Inggris).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('input')}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              Input Video &amp; Produk
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            {hasAnalysis && (
              <button
                type="button"
                onClick={() => onNavigate('prompt-generator')}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/80 px-4 py-2 text-xs font-semibold text-zinc-100 transition hover:bg-zinc-700"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                Buka Prompt Generator
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StudioCard className="p-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-zinc-400">Video Referensi</p>
              <p className="mt-1 text-sm font-semibold text-zinc-100 truncate max-w-[180px]">
                {project.videoMeta ? project.videoMeta.fileName : 'Belum diunggah'}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {project.videoMeta
                  ? `${formatDuration(project.videoMeta.duration)} • ${project.videoMeta.aspectRatio}`
                  : 'MP4, MOV, WebM'}
              </p>
            </div>
            <div className="rounded-lg bg-violet-500/15 p-2 text-violet-400">
              <Video className="h-4 w-4" />
            </div>
          </div>
        </StudioCard>

        <StudioCard className="p-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-zinc-400">Foto Produk Pengguna</p>
              <p className="mt-1 text-sm font-semibold text-zinc-100">
                {project.productPhotos.length} Foto Terunggah
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {project.userProduct?.productName || project.userProductNameInput || 'Product Source of Truth'}
              </p>
            </div>
            <div className="rounded-lg bg-cyan-500/15 p-2 text-cyan-400">
              <Package className="h-4 w-4" />
            </div>
          </div>
        </StudioCard>

        <StudioCard className="p-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-zinc-400">Adegan &amp; Gerakan</p>
              <p className="mt-1 text-sm font-semibold text-zinc-100">
                {project.scenes.length} Adegan • {project.motions.length} Gerakan
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {project.lastAnalyzedAt
                  ? `Dianalisis ${new Date(project.lastAnalyzedAt).toLocaleTimeString('id-ID')}`
                  : 'Belum dianalisis'}
              </p>
            </div>
            <div className="rounded-lg bg-emerald-500/15 p-2 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
        </StudioCard>

        <StudioCard className="p-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-zinc-400">Consistency &amp; Prompt</p>
              <div className="mt-1.5">
                {project.consistencyCheck ? (
                  <ConsistencyBadge status={project.consistencyCheck.overallStatus} />
                ) : (
                  <span className="text-sm font-semibold text-zinc-400">Belum diperiksa</span>
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-500">
                {project.generatedPrompt ? 'Prompt 21-bagian siap' : 'Prompt belum dibuat'}
              </p>
            </div>
            <div className="rounded-lg bg-amber-500/15 p-2 text-amber-400">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
        </StudioCard>
      </div>

      {/* Section 15: A - M Collapsible Dashboard */}
      {!hasAnalysis ? (
        <EmptyAnalysisState
          title="Belum Ada Hasil Analisis"
          description="Unggah video affiliate referensi dan minimal 1 foto produk Anda di menu Input Video & Produk, lalu tekan tombol ANALISIS VIDEO."
          actionLabel="Mulai Input Video & Produk"
          onAction={() => onNavigate('input')}
        />
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-200">
              Ringkasan Hasil Analisis Lengkap (Bagian A – M)
            </h3>
            <span className="text-xs text-zinc-500">Klik setiap bagian untuk membuka/menutup</span>
          </div>

          <CollapsiblePanel
            code="A"
            title="VIDEO REFERENCE SUMMARY"
            badge={`${project.videoIdentification?.sceneCount || 0} Adegan`}
            defaultOpen
          >
            <InfoGrid
              items={[
                { label: 'Jumlah Adegan', value: project.videoIdentification?.sceneCount },
                { label: 'Durasi Keseluruhan', value: project.videoIdentification?.totalDuration },
                { label: 'Durasi Setiap Adegan', value: project.videoIdentification?.sceneDurationsSummary },
                { label: 'Perubahan Adegan', value: project.videoIdentification?.sceneChangeCount },
                { label: 'Jenis Konten Affiliate', value: project.videoIdentification?.affiliateContentType },
                { label: 'Konsep Pemasaran', value: project.videoIdentification?.marketingConcept },
                { label: 'Gaya Penyajian Produk', value: project.videoIdentification?.presentationStyle },
              ]}
            />
          </CollapsiblePanel>

          <CollapsiblePanel code="B" title="PRODUCT REFERENCE ANALYSIS">
            <InfoGrid
              items={[
                { label: 'Jenis Produk', value: project.referenceProduct?.productType },
                { label: 'Bentuk', value: project.referenceProduct?.shape },
                { label: 'Warna', value: project.referenceProduct?.colors },
                { label: 'Material', value: project.referenceProduct?.material },
                { label: 'Ukuran Relatif', value: project.referenceProduct?.relativeSize },
                { label: 'Kemasan', value: project.referenceProduct?.packaging },
                { label: 'Cara Ditampilkan', value: project.referenceProduct?.displayMethod },
                { label: 'Cara Digunakan', value: project.referenceProduct?.usageMethod },
                { label: 'Identitas Merek Dihapus', value: project.referenceProduct?.brandIndicatorsToRemove },
              ]}
            />
          </CollapsiblePanel>

          <CollapsiblePanel code="C" title="USER PRODUCT ANALYSIS (Product Source of Truth)">
            <InfoGrid
              items={[
                { label: 'Nama Produk', value: project.userProduct?.productName },
                { label: 'Kategori', value: project.userProduct?.category },
                { label: 'Bentuk & Proporsi', value: `${project.userProduct?.shape || ''} (${project.userProduct?.proportions || ''})` },
                { label: 'Warna', value: project.userProduct?.colors },
                { label: 'Material & Tekstur', value: `${project.userProduct?.material || ''} — ${project.userProduct?.texture || ''}` },
                { label: 'Logo & Tulisan', value: project.userProduct?.logoAndText },
                { label: 'Label & Kemasan', value: project.userProduct?.labels },
                { label: 'Detail Visual Unik', value: project.userProduct?.uniqueCharacteristics },
                { label: 'Fungsi Penggunaan', value: project.userProduct?.functionalUse },
              ]}
            />
          </CollapsiblePanel>

          <CollapsiblePanel
            code="D"
            title="PRODUCT REPLACEMENT MAPPING"
            badge={project.replacementMapping?.mode}
          >
            <div className="space-y-3 text-sm text-zinc-300">
              <InfoGrid
                items={[
                  { label: 'Mode Pengembangan', value: project.replacementMapping?.mode },
                  { label: 'Ringkasan Adaptasi', value: project.replacementMapping?.adaptationSummary },
                  { label: 'Kelayakan Fisik', value: project.replacementMapping?.physicalFeasibilityNotes },
                  { label: 'Penghapusan Merek Referensi', value: project.replacementMapping?.brandRemovalNotes },
                ]}
              />
            </div>
          </CollapsiblePanel>

          <CollapsiblePanel code="E" title="MOTION ANALYSIS" badge={`${project.motions.length} Gerakan`}>
            <div className="space-y-2">
              {project.motions.map((m, idx) => (
                <div key={m.id} className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 text-xs text-zinc-300">
                  <div className="font-semibold text-violet-300">
                    Gerakan #{idx + 1} (Adegan {m.sceneNumber}) — {m.actionPerformed}
                  </div>
                  <div className="mt-1 grid grid-cols-1 gap-1 sm:grid-cols-2 text-zinc-400">
                    <span>Awal: {m.startPosition}</span>
                    <span>Akhir: {m.endPosition}</span>
                    <span>Arah &amp; Kecepatan: {m.direction} ({m.speed}, {m.duration})</span>
                    <span>Relasi Kamera: {m.relationToCamera}</span>
                  </div>
                </div>
              ))}
            </div>
          </CollapsiblePanel>

          <CollapsiblePanel code="F" title="HUMAN INTERACTION ANALYSIS">
            <InfoGrid
              items={[
                { label: 'Memegang Produk', value: project.interactionAnalysis?.holding },
                { label: 'Mengambil Produk', value: project.interactionAnalysis?.pickingUp },
                { label: 'Membuka Kemasan', value: project.interactionAnalysis?.openingPackaging },
                { label: 'Memutar Produk', value: project.interactionAnalysis?.rotating },
                { label: 'Memperlihatkan Detail', value: project.interactionAnalysis?.showingDetails },
                { label: 'Menggunakan Produk', value: project.interactionAnalysis?.usingProduct },
                { label: 'Menempatkan Kembali', value: project.interactionAnalysis?.placingBack },
                { label: 'Interaksi Lingkungan', value: project.interactionAnalysis?.environmentInteraction },
              ]}
            />
          </CollapsiblePanel>

          <CollapsiblePanel code="G" title="CAMERA ANALYSIS">
            <InfoGrid
              items={[
                { label: 'Camera Angle', value: project.cameraAnalysis?.cameraAngle },
                { label: 'Camera Distance', value: project.cameraAnalysis?.cameraDistance },
                { label: 'Shot Breakdown', value: project.cameraAnalysis?.shotBreakdown },
                { label: 'Camera Movement', value: project.cameraAnalysis?.cameraMovement },
                { label: 'Perubahan Fokus', value: project.cameraAnalysis?.focusChanges },
              ]}
            />
          </CollapsiblePanel>

          <CollapsiblePanel code="H" title="SCENE TIMELINE" badge={`${project.scenes.length} Scene`}>
            <div className="space-y-2">
              {project.scenes.map((s) => (
                <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 text-xs">
                  <div>
                    <span className="font-semibold text-cyan-300">
                      Scene {s.sceneNumber} ({s.startTime}s – {s.endTime}s)
                    </span>
                    <p className="mt-0.5 text-zinc-300">{s.visualDescription}</p>
                  </div>
                  <span className="shrink-0 rounded bg-zinc-800 px-2 py-1 text-[11px] text-zinc-400">
                    {s.cameraAngle} • {s.transition}
                  </span>
                </div>
              ))}
            </div>
          </CollapsiblePanel>

          <CollapsiblePanel code="I" title="AFFILIATE STRUCTURE">
            <InfoGrid
              items={[
                { label: 'Opening Hook', value: project.affiliateStructure?.openingHook },
                { label: 'Product Introduction', value: project.affiliateStructure?.productIntroduction },
                { label: 'Product Demonstration', value: project.affiliateStructure?.productDemonstration },
                { label: 'Product Highlight', value: project.affiliateStructure?.productHighlight },
                { label: 'Manfaat Terlihat (Visual)', value: project.affiliateStructure?.productBenefitsObserved },
                { label: 'Catatan Klaim Pemasaran', value: project.affiliateStructure?.unverifiedClaimsNote },
                { label: 'Visual Proof', value: project.affiliateStructure?.visualProof },
                { label: 'Closing & CTA', value: `${project.affiliateStructure?.closing || ''} — ${project.affiliateStructure?.callToAction || ''}` },
              ]}
            />
          </CollapsiblePanel>

          <CollapsiblePanel code="J" title="NEW VIDEO CONCEPT">
            <p className="text-sm text-zinc-200 leading-relaxed">
              {project.replacementMapping?.newVideoConceptSummary || 'Belum ada konsep baru.'}
            </p>
          </CollapsiblePanel>

          <CollapsiblePanel code="K" title="CONSISTENCY CHECKER">
            {project.consistencyCheck ? (
              <div className="space-y-3">
                <ConsistencyBadge status={project.consistencyCheck.overallStatus} />
                <InfoGrid
                  items={[
                    { label: `Product (${project.consistencyCheck.productConsistency.status})`, value: project.consistencyCheck.productConsistency.details },
                    { label: `Motion (${project.consistencyCheck.motionConsistency.status})`, value: project.consistencyCheck.motionConsistency.details },
                    { label: `Camera (${project.consistencyCheck.cameraConsistency.status})`, value: project.consistencyCheck.cameraConsistency.details },
                    { label: `Conflict (${project.consistencyCheck.promptConflict.status})`, value: project.consistencyCheck.promptConflict.details },
                  ]}
                />
              </div>
            ) : (
              <p className="text-xs text-zinc-400">
                Jalankan Consistency Checker di menu Prompt Generator.
              </p>
            )}
          </CollapsiblePanel>

          <CollapsiblePanel code="L" title="FINAL VIDEO PROMPT (English)">
            {project.generatedPrompt ? (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onCopyText(project.generatedPrompt!.fullPromptText, 'Final Prompt')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Salin Prompt
                  </button>
                </div>
                <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs text-zinc-200">
                  {project.generatedPrompt.fullPromptText}
                </pre>
              </div>
            ) : (
              <p className="text-xs text-zinc-400">
                Prompt belum digenerate. Buka menu Prompt Generator.
              </p>
            )}
          </CollapsiblePanel>

          <CollapsiblePanel code="M" title="NEGATIVE PROMPT (English)">
            {project.generatedPrompt ? (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onCopyText(project.generatedPrompt!.negativePrompt, 'Negative Prompt')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Salin Negative Prompt
                  </button>
                </div>
                <pre className="whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs text-rose-200/90">
                  {project.generatedPrompt.negativePrompt}
                </pre>
              </div>
            ) : (
              <p className="text-xs text-zinc-400">Negative prompt belum tersedia.</p>
            )}
          </CollapsiblePanel>
        </div>
      )}
    </div>
  );
};
