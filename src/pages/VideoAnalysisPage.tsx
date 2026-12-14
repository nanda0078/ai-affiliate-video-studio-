import React from 'react';
import type {
  AnalysisProject,
  AudioNarrativeOption,
  NavTabId,
} from '../types/studio';
import { EmptyAnalysisState, InfoGrid, StudioCard } from '../components/ui/StudioUI';

const AUDIO_OPTIONS: AudioNarrativeOption[] = [
  'Tanpa narasi',
  'Narasi voice-over',
  'Dialog manusia',
  'Teks overlay',
  'Musik dan sound effect',
  'Ambient sound',
];

interface VideoAnalysisPageProps {
  project: AnalysisProject;
  onNavigate: (tab: NavTabId) => void;
  onUpdateAudioModes: (modes: AudioNarrativeOption[]) => void;
}

export const VideoAnalysisPage: React.FC<VideoAnalysisPageProps> = ({
  project,
  onNavigate,
  onUpdateAudioModes,
}) => {
  if (!project.videoIdentification || !project.visualAnalysis) {
    return (
      <EmptyAnalysisState
        title="Analisis Video Referensi Belum Tersedia"
        description="Unggah video referensi dan foto produk terlebih dahulu, lalu tekan ANALISIS VIDEO di menu Input Video & Produk."
        actionLabel="Ke Input Video & Produk"
        onAction={() => onNavigate('input')}
      />
    );
  }

  const toggleAudioMode = (mode: AudioNarrativeOption) => {
    const current = project.affiliateStructure?.selectedAudioModes || [];
    const next = current.includes(mode)
      ? current.filter((m) => m !== mode)
      : [...current, mode];
    onUpdateAudioModes(next);
  };

  return (
    <div className="space-y-6">
      <StudioCard
        title="A. Identifikasi Video Referensi"
        subtitle="Struktur adegan, durasi, jenis konten affiliate, dan konsep pemasaran yang teridentifikasi."
      >
        <InfoGrid
          items={[
            { label: 'Jumlah Adegan', value: project.videoIdentification.sceneCount },
            { label: 'Durasi Keseluruhan', value: project.videoIdentification.totalDuration },
            { label: 'Durasi Setiap Adegan', value: project.videoIdentification.sceneDurationsSummary },
            { label: 'Jumlah Perubahan Adegan', value: project.videoIdentification.sceneChangeCount },
            { label: 'Jenis Konten Affiliate', value: project.videoIdentification.affiliateContentType },
            { label: 'Konsep Pemasaran', value: project.videoIdentification.marketingConcept },
            { label: 'Gaya Penyajian Produk', value: project.videoIdentification.presentationStyle },
          ]}
        />
      </StudioCard>

      <StudioCard
        title="B. Analisis Visual"
        subtitle="Lingkungan, pencahayaan, komposisi, depth of field, dan posisi subjek/produk."
      >
        <InfoGrid
          items={[
            { label: 'Lingkungan', value: project.visualAnalysis.environment },
            { label: 'Background', value: project.visualAnalysis.background },
            { label: 'Warna Dominan', value: project.visualAnalysis.dominantColors },
            { label: 'Pencahayaan', value: project.visualAnalysis.lighting },
            { label: 'Komposisi', value: project.visualAnalysis.composition },
            { label: 'Perspektif', value: project.visualAnalysis.perspective },
            { label: 'Depth of Field', value: project.visualAnalysis.depthOfField },
            { label: 'Fokus Kamera', value: project.visualAnalysis.cameraFocus },
            { label: 'Posisi Subjek & Produk', value: project.visualAnalysis.subjectAndProductPosition },
          ]}
        />
      </StudioCard>

      {project.affiliateStructure && (
        <StudioCard
          title="I. Affiliate Marketing Structure Analyzer"
          subtitle="Membedakan fakta visual yang terlihat di video dengan klaim pemasaran yang tidak dapat diverifikasi."
        >
          <InfoGrid
            items={[
              { label: 'Opening Hook', value: project.affiliateStructure.openingHook },
              { label: 'Product Introduction', value: project.affiliateStructure.productIntroduction },
              { label: 'Product Demonstration', value: project.affiliateStructure.productDemonstration },
              { label: 'Product Highlight', value: project.affiliateStructure.productHighlight },
              { label: 'Manfaat Terlihat (Visual)', value: project.affiliateStructure.productBenefitsObserved },
              { label: 'Peringatan Klaim Tak Terverifikasi', value: project.affiliateStructure.unverifiedClaimsNote },
              { label: 'Visual Proof', value: project.affiliateStructure.visualProof },
              { label: 'Closing', value: project.affiliateStructure.closing },
              { label: 'Call to Action', value: project.affiliateStructure.callToAction },
            ]}
          />

          <div className="mt-5 border-t border-zinc-800 pt-4">
            <p className="text-xs font-semibold text-zinc-200 mb-2.5">
              Pilihan Narasi &amp; Audio untuk Konsep Baru:
            </p>
            <div className="flex flex-wrap gap-2">
              {AUDIO_OPTIONS.map((opt) => {
                const active = project.affiliateStructure?.selectedAudioModes.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleAudioMode(opt)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-violet-500 bg-violet-500/20 text-violet-200'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </StudioCard>
      )}
    </div>
  );
};
