import React from 'react';
import {
  Sparkles,
  RefreshCw,
  Copy,
  Download,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type {
  AnalysisProject,
  OutputSettings,
} from '../types/studio';
import { ConsistencyBadge, StudioCard } from '../components/ui/StudioUI';
import { VisualStyleSelect } from '../components/ui/VisualStyleSelect';
import { OmniReferencePanel } from '../components/ui/OmniReferencePanel';
import { PROMPT_SECTION_ORDER } from '../utils/defaults';

interface PromptGeneratorPageProps {
  project: AnalysisProject;
  isCheckingConsistency: boolean;
  isGeneratingPrompt: boolean;
  promptError: string | null;
  onUpdateOutputSettings: (settings: OutputSettings) => void;
  onRunConsistencyCheck: (useAI: boolean) => Promise<void>;
  onGeneratePrompt: (useAI: boolean) => Promise<void>;
  onCopyText: (text: string, label: string) => void;
  onExportTxt: () => void;
}

export const PromptGeneratorPage: React.FC<PromptGeneratorPageProps> = ({
  project,
  isCheckingConsistency,
  isGeneratingPrompt,
  promptError,
  onUpdateOutputSettings,
  onRunConsistencyCheck,
  onGeneratePrompt,
  onCopyText,
  onExportTxt,
}) => {
  const os = project.outputSettings;
  const setField = <K extends keyof OutputSettings>(key: K, val: OutputSettings[K]) => {
    onUpdateOutputSettings({ ...os, [key]: val });
  };

  return (
    <div className="space-y-6">
      {/* Section 13: Pengaturan Video Output */}
      <StudioCard
        title="Pengaturan Video Output"
        subtitle="Sesuaikan parameter target sebelum menjalankan Consistency Check dan menghasilkan prompt akhir berbahasa Inggris."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Rasio Aspek (Aspect Ratio)
            </label>
            <select
              value={os.aspectRatio}
              onChange={(e) =>
                setField('aspectRatio', e.target.value as OutputSettings['aspectRatio'])
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
            >
              <option value="9:16">9:16 Vertical</option>
              <option value="16:9">16:9 Landscape</option>
              <option value="1:1">1:1 Square</option>
              <option value="4:5">4:5 Portrait</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Durasi Video (Duration)
            </label>
            <div className="flex gap-2">
              <select
                value={os.durationPreset}
                onChange={(e) =>
                  setField(
                    'durationPreset',
                    e.target.value as OutputSettings['durationPreset']
                  )
                }
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
              >
                <option value="5s">5 detik</option>
                <option value="10s">10 detik</option>
                <option value="15s">15 detik</option>
                <option value="30s">30 detik</option>
                <option value="custom">Custom</option>
              </select>
              {os.durationPreset === 'custom' && (
                <input
                  type="number"
                  min={2}
                  max={120}
                  value={os.customDurationSeconds}
                  onChange={(e) =>
                    setField('customDurationSeconds', Math.max(2, Number(e.target.value)))
                  }
                  className="w-24 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-xs text-zinc-100"
                  placeholder="Detik"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Gaya Visual (Visual Style)
            </label>
            <VisualStyleSelect
              value={os.visualStyle}
              onChange={(val) => setField('visualStyle', val)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Tingkat Gerakan (Motion Level)
            </label>
            <select
              value={os.motionLevel}
              onChange={(e) =>
                setField('motionLevel', e.target.value as OutputSettings['motionLevel'])
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
            >
              <option value="Static">Static</option>
              <option value="Slow">Slow</option>
              <option value="Natural">Natural</option>
              <option value="Dynamic">Dynamic</option>
              <option value="Fast">Fast</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Gaya Kamera (Camera Style)
            </label>
            <select
              value={os.cameraStyle}
              onChange={(e) =>
                setField('cameraStyle', e.target.value as OutputSettings['cameraStyle'])
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
            >
              <option value="Static Camera">Static Camera</option>
              <option value="Handheld">Handheld</option>
              <option value="Tracking">Tracking</option>
              <option value="Dolly">Dolly</option>
              <option value="Pan">Pan</option>
              <option value="Tilt">Tilt</option>
              <option value="Zoom">Zoom</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Jenis Audio (Audio)
            </label>
            <select
              value={os.audioType}
              onChange={(e) =>
                setField('audioType', e.target.value as OutputSettings['audioType'])
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
            >
              <option value="No Music">No Music</option>
              <option value="Ambient Sound">Ambient Sound</option>
              <option value="Sound Effects">Sound Effects</option>
              <option value="Voice-over">Voice-over</option>
              <option value="Dialogue">Dialogue</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Bahasa Audio (Voice-over / Dialog)
            </label>
            <select
              value={os.audioLanguage || 'Indonesia'}
              onChange={(e) =>
                setField(
                  'audioLanguage',
                  e.target.value as OutputSettings['audioLanguage']
                )
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
            >
              <option value="Indonesia">Indonesia (Default)</option>
              <option value="Inggris">Inggris (English)</option>
            </select>
          </div>
        </div>
      </StudioCard>

      {/* Omni 1.2 Flash Character & Voice Reference Tags (v2.0) */}
      <OmniReferencePanel
        value={os.omniReference}
        onChange={(omniReference) => setField('omniReference', omniReference)}
      />

      {/* Section 14: AI Consistency Checker */}
      <StudioCard
        title="AI Consistency Checker"
        subtitle="Memeriksa konsistensi produk, gerakan, kamera, dan konflik instruksi sebelum prompt final dibuat."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isCheckingConsistency}
              onClick={() => onRunConsistencyCheck(false)}
              className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              Pre-Check Lokal
            </button>
            <button
              type="button"
              disabled={isCheckingConsistency}
              onClick={() => onRunConsistencyCheck(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-40"
            >
              {isCheckingConsistency ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              Cek Konsistensi AI
            </button>
          </div>
        }
      >
        {!project.consistencyCheck ? (
          <p className="text-xs text-zinc-400">
            Klik &ldquo;Pre-Check Lokal&rdquo; atau &ldquo;Cek Konsistensi AI&rdquo; untuk memvalidasi konsistensi produk, gerakan, dan kamera.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400">Status Keseluruhan:</span>
              <ConsistencyBadge status={project.consistencyCheck.overallStatus} />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {[
                { label: 'Product Consistency', data: project.consistencyCheck.productConsistency },
                { label: 'Motion Consistency', data: project.consistencyCheck.motionConsistency },
                { label: 'Camera Consistency', data: project.consistencyCheck.cameraConsistency },
                { label: 'Prompt Conflict', data: project.consistencyCheck.promptConflict },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-200">{item.label}</span>
                    <ConsistencyBadge status={item.data.status} />
                  </div>
                  <p className="text-xs text-zinc-400">{item.data.details}</p>
                </div>
              ))}
            </div>

            {project.consistencyCheck.recommendations.length > 0 && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-3.5">
                <div className="text-xs font-semibold text-amber-300 mb-1.5">
                  Rekomendasi Perbaikan:
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-amber-200/90">
                  {project.consistencyCheck.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </StudioCard>

      {promptError && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{promptError}</span>
        </div>
      )}

      {/* Section 12: AI Prompt Generator */}
      <StudioCard
        title="AI Video Prompt Generator (21 Bagian Terstruktur — Bahasa Inggris)"
        subtitle="Siap digunakan pada platform AI Video Generator. Aplikasi ini menghasilkan prompt, bukan merender video."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isGeneratingPrompt}
              onClick={() => onGeneratePrompt(false)}
              className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              Susun dari Data Lokal
            </button>
            <button
              type="button"
              disabled={isGeneratingPrompt}
              onClick={() => onGeneratePrompt(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:to-cyan-500 disabled:opacity-40"
            >
              {isGeneratingPrompt ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : project.generatedPrompt ? (
                <RefreshCw className="h-3.5 w-3.5" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {project.generatedPrompt ? 'Buat Ulang Prompt (AI)' : 'Buat Prompt (AI)'}
            </button>
          </div>
        }
      >
        {!project.generatedPrompt ? (
          <p className="text-xs text-zinc-400">
            Klik &ldquo;Generate Prompt (AI)&rdquo; (menggunakan API Key Prompt Generator) atau &ldquo;Susun dari Data Lokal&rdquo; untuk menghasilkan 21 bagian prompt video profesional dalam bahasa Inggris.
          </p>
        ) : (
          <div className="space-y-5">
            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onCopyText(project.generatedPrompt!.fullPromptText, 'Prompt Utama')
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
              >
                <Copy className="h-3.5 w-3.5" />
                Salin Prompt
              </button>
              <button
                type="button"
                onClick={() =>
                  onCopyText(project.generatedPrompt!.negativePrompt, 'Negative Prompt')
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
              >
                <Copy className="h-3.5 w-3.5" />
                Salin Negative Prompt
              </button>
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    `${project.generatedPrompt!.fullPromptText}\n\n21. NEGATIVE PROMPT:\n${project.generatedPrompt!.negativePrompt}`,
                    'Seluruh Prompt + Negative Prompt'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
              >
                <Copy className="h-3.5 w-3.5" />
                Salin Semua
              </button>
              <button
                type="button"
                onClick={onExportTxt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh TXT
              </button>
            </div>

            {/* Structured 21 Sections */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {PROMPT_SECTION_ORDER.map((sec) => {
                const isNeg = sec.key === 'NEGATIVE_PROMPT';
                return (
                  <div
                    key={sec.key}
                    className={`rounded-xl border p-3.5 ${
                      isNeg
                        ? 'lg:col-span-2 border-rose-500/30 bg-rose-950/15'
                        : 'border-zinc-800 bg-zinc-950/70'
                    }`}
                  >
                    <div className="font-mono text-[11px] font-bold text-violet-300 mb-1.5">
                      {sec.label}
                    </div>
                    <p className="font-mono text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed">
                      {project.generatedPrompt!.sections[sec.key] || '—'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </StudioCard>
    </div>
  );
};
