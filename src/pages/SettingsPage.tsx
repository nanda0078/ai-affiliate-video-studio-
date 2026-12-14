import React, { useState } from 'react';
import {
  Key,
  PlugZap,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
  EyeOff,
  RefreshCw,
  Sparkles,
  PenLine,
} from 'lucide-react';
import type { AIModuleConfig, AIProviderType, APISettings } from '../types/studio';
import { StudioCard } from '../components/ui/StudioUI';
import {
  fetchAvailableModels,
  testProviderConnection,
  type FetchedModelInfo,
} from '../services/aiProviders';

interface SettingsPageProps {
  settings: APISettings;
  onUpdateSettings: (next: APISettings) => void;
}

const PROVIDER_PRESETS: Record<
  AIProviderType,
  { baseUrl: string; defaultModel: string; fallbackModels: string[] }
> = {
  gemini: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-3.5-flash-lite',
    fallbackModels: ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-pro'],
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    fallbackModels: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
  },
  custom: {
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'google/gemini-2.5-flash',
    fallbackModels: [],
  },
};

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const [testingKey, setTestingKey] = useState<'analyzer' | 'promptGenerator' | null>(null);
  const [loadingModelsKey, setLoadingModelsKey] = useState<'analyzer' | 'promptGenerator' | null>(null);
  const [fetchedModels, setFetchedModels] = useState<Record<'analyzer' | 'promptGenerator', FetchedModelInfo[]>>({
    analyzer: [],
    promptGenerator: [],
  });
  const [fetchModelError, setFetchModelError] = useState<Record<'analyzer' | 'promptGenerator', string | null>>({
    analyzer: null,
    promptGenerator: null,
  });
  const [manualInputMode, setManualInputMode] = useState<Record<'analyzer' | 'promptGenerator', boolean>>({
    analyzer: false,
    promptGenerator: false,
  });
  const [modelSearch, setModelSearch] = useState<Record<'analyzer' | 'promptGenerator', string>>({
    analyzer: '',
    promptGenerator: '',
  });
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});

  const updateModule = (
    target: 'analyzer' | 'promptGenerator',
    patch: Partial<AIModuleConfig>
  ) => {
    onUpdateSettings({
      ...settings,
      [target]: { ...settings[target], ...patch },
    });
  };

  const handleProviderChange = (
    target: 'analyzer' | 'promptGenerator',
    provider: AIProviderType
  ) => {
    const preset = PROVIDER_PRESETS[provider];
    setFetchedModels((prev) => ({ ...prev, [target]: [] }));
    setFetchModelError((prev) => ({ ...prev, [target]: null }));
    updateModule(target, {
      provider,
      baseUrl: preset.baseUrl,
      model: preset.defaultModel,
      connectionStatus: 'untested',
      lastError: undefined,
    });
  };

  const handleFetchModels = async (
    target: 'analyzer' | 'promptGenerator',
    overrideConfig?: AIModuleConfig
  ) => {
    const cfg = overrideConfig || settings[target];
    setLoadingModelsKey(target);
    setFetchModelError((prev) => ({ ...prev, [target]: null }));
    try {
      const models = await fetchAvailableModels(cfg, target);
      setFetchedModels((prev) => ({ ...prev, [target]: models }));
      // If current model is not in the fetched list, auto-select top recommended model when available
      if (models.length > 0 && !models.some((m) => m.id === cfg.model)) {
        const firstRecommended = models.find((m) => m.recommended) || models[0];
        updateModule(target, { model: firstRecommended.id, connectionStatus: 'untested' });
      }
    } catch (err) {
      setFetchModelError((prev) => ({
        ...prev,
        [target]: err instanceof Error ? err.message : 'Gagal memuat daftar model.',
      }));
    } finally {
      setLoadingModelsKey(null);
    }
  };

  const handleTest = async (target: 'analyzer' | 'promptGenerator') => {
    setTestingKey(target);
    const result = await testProviderConnection(settings[target]);
    updateModule(target, {
      connectionStatus: result.ok ? 'connected' : 'error',
      lastTestedAt: new Date().toISOString(),
      lastError: result.ok ? undefined : result.message,
    });
    setTestingKey(null);
  };

  const renderModuleCard = (
    target: 'analyzer' | 'promptGenerator',
    title: string,
    subtitle: string,
    roleRecommendationHint: string
  ) => {
    const cfg = settings[target];
    const models = fetchedModels[target];
    const isTesting = testingKey === target;
    const isLoadingModels = loadingModelsKey === target;
    const isManual = manualInputMode[target];
    const search = modelSearch[target].trim().toLowerCase();

    const filteredModels = models.filter(
      (m) =>
        !search ||
        m.id.toLowerCase().includes(search) ||
        m.displayName.toLowerCase().includes(search)
    );
    const recommendedModels = filteredModels.filter((m) => m.recommended);
    const activeModelInfo = models.find((m) => m.id === cfg.model);

    return (
      <StudioCard
        title={title}
        subtitle={subtitle}
        action={
          <div className="flex items-center gap-2">
            {cfg.connectionStatus === 'connected' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Terhubung
              </span>
            )}
            {cfg.connectionStatus === 'error' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
                <XCircle className="h-3 w-3" />
                Gagal
              </span>
            )}
            {cfg.connectionStatus === 'untested' && (
              <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-[11px] text-zinc-400">
                Belum Diuji
              </span>
            )}
          </div>
        }
      >
        <div className="space-y-4">
          {/* Provider & Base URL */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                AI Provider
              </label>
              <select
                value={cfg.provider}
                onChange={(e) =>
                  handleProviderChange(target, e.target.value as AIProviderType)
                }
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100"
              >
                <option value="gemini">Google Gemini API</option>
                <option value="openai">OpenAI API</option>
                <option value="custom">Custom OpenAI-Compatible Endpoint</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Base URL Endpoint
              </label>
              <input
                type="text"
                value={cfg.baseUrl}
                onChange={(e) => updateModule(target, { baseUrl: e.target.value })}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100"
              />
            </div>
          </div>

          {/* API Key + Fetch Models Button */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              API Key (BYOK — Disimpan Lokal di Browser)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <input
                  type={showKey[target] ? 'text' : 'password'}
                  value={cfg.apiKey}
                  onChange={(e) => {
                    const nextKey = e.target.value;
                    updateModule(target, {
                      apiKey: nextKey,
                      connectionStatus: 'untested',
                    });
                  }}
                  placeholder="Tempel API Key Anda di sini..."
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-3 pr-9 font-mono text-xs text-zinc-100"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowKey((prev) => ({ ...prev, [target]: !prev[target] }))
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                >
                  {showKey[target] ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <button
                type="button"
                disabled={isLoadingModels || !cfg.apiKey.trim()}
                onClick={() => handleFetchModels(target)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-40"
              >
                {isLoadingModels ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Muat Semua Model dari API Key
              </button>
            </div>
            {fetchModelError[target] && (
              <p className="mt-1.5 text-xs text-rose-400">{fetchModelError[target]}</p>
            )}
          </div>

          {/* Model Selection Area */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-zinc-200">
                  Pemilihan Model AI {models.length > 0 ? `(${models.length} model tersedia dari API Key)` : ''}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  {roleRecommendationHint}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setManualInputMode((prev) => ({ ...prev, [target]: !prev[target] }))
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  isManual
                    ? 'border-violet-500/40 bg-violet-500/20 text-violet-200'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <PenLine className="h-3 w-3" />
                {isManual ? 'Kembali ke Daftar Pilihan' : 'Input Model Manual'}
              </button>
            </div>

            {/* Active Selected Model + Recommendation Badge */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                <span className="text-zinc-400">Model Aktif: </span>
                <span className="font-mono font-semibold text-cyan-300">{cfg.model}</span>
              </div>
              {activeModelInfo?.recommended && (
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 border border-violet-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-violet-200">
                  <Sparkles className="h-3 w-3 text-violet-400" />
                  Direkomendasikan
                </span>
              )}
            </div>

            {activeModelInfo?.recommendationReason && (
              <p className="text-[11px] text-violet-300/90">
                💡 {activeModelInfo.recommendationReason}
              </p>
            )}

            {/* Manual Input Mode */}
            {isManual ? (
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Masukkan ID Model Secara Manual
                </label>
                <input
                  type="text"
                  value={cfg.model}
                  onChange={(e) =>
                    updateModule(target, {
                      model: e.target.value,
                      connectionStatus: 'untested',
                    })
                  }
                  placeholder="Contoh: gemini-3.5-flash-lite atau gpt-4o"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 focus:border-violet-500 focus:outline-none"
                />
              </div>
            ) : models.length > 0 ? (
              <div className="space-y-3">
                {/* Recommended quick-pick chips */}
                {recommendedModels.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold text-violet-300 mb-1.5 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Rekomendasi Sesuai Kebutuhan Modul Ini:
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {recommendedModels.slice(0, 6).map((m) => {
                        const selected = cfg.model === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              updateModule(target, {
                                model: m.id,
                                connectionStatus: 'untested',
                              })
                            }
                            className={`rounded-lg border p-2.5 text-left transition ${
                              selected
                                ? 'border-violet-500 bg-violet-500/15'
                                : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-zinc-100 truncate">
                                {m.id}
                              </span>
                              {selected && (
                                <span className="text-[10px] font-semibold text-violet-300">
                                  Terpilih
                                </span>
                              )}
                            </div>
                            {m.recommendationReason && (
                              <p className="mt-1 text-[10px] text-zinc-400 leading-snug">
                                {m.recommendationReason}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Search & Select from ALL fetched models */}
                <div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-1.5">
                    <label className="text-[11px] font-medium text-zinc-400">
                      Semua Model dari API Key ({filteredModels.length})
                    </label>
                    <input
                      type="text"
                      value={modelSearch[target]}
                      onChange={(e) =>
                        setModelSearch((prev) => ({ ...prev, [target]: e.target.value }))
                      }
                      placeholder="Cari nama model..."
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-200 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                  <select
                    value={models.some((m) => m.id === cfg.model) ? cfg.model : ''}
                    onChange={(e) => {
                      if (e.target.value) {
                        updateModule(target, {
                          model: e.target.value,
                          connectionStatus: 'untested',
                        });
                      }
                    }}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-xs text-zinc-100"
                  >
                    {!models.some((m) => m.id === cfg.model) && (
                      <option value="">-- Pilih dari daftar model API --</option>
                    )}
                    {filteredModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.recommended ? `★ ${m.id} (Rekomendasi)` : m.id}
                        {m.displayName && m.displayName !== m.id ? ` — ${m.displayName}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-zinc-500">
                  Masukkan API Key lalu klik <strong>&ldquo;Muat Semua Model dari API Key&rdquo;</strong> untuk melihat seluruh model yang didukung akun Anda, atau pilih preset / klik <strong>Input Model Manual</strong>.
                </p>
                {PROVIDER_PRESETS[cfg.provider].fallbackModels.length > 0 && (
                  <select
                    value={
                      PROVIDER_PRESETS[cfg.provider].fallbackModels.includes(cfg.model)
                        ? cfg.model
                        : ''
                    }
                    onChange={(e) => {
                      if (e.target.value) {
                        updateModule(target, {
                          model: e.target.value,
                          connectionStatus: 'untested',
                        });
                      }
                    }}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-xs text-zinc-100"
                  >
                    {!PROVIDER_PRESETS[cfg.provider].fallbackModels.includes(cfg.model) && (
                      <option value="">{cfg.model} (Manual)</option>
                    )}
                    {PROVIDER_PRESETS[cfg.provider].fallbackModels.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>

          {cfg.lastError && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {cfg.lastError}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3">
            <span className="text-[11px] text-zinc-500">
              {cfg.lastTestedAt
                ? `Terakhir diuji: ${new Date(cfg.lastTestedAt).toLocaleTimeString('id-ID')}`
                : 'Belum pernah diuji'}
            </span>
            <button
              type="button"
              disabled={isTesting}
              onClick={() => handleTest(target)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3.5 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/25 disabled:opacity-40"
            >
              {isTesting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <PlugZap className="h-3.5 w-3.5" />
              )}
              Uji Koneksi
            </button>
          </div>
        </div>
      </StudioCard>
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/15 p-4 text-xs text-cyan-200/90 flex items-start gap-3">
        <Key className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
        <div>
          <strong className="font-semibold text-cyan-200">Arsitektur BYOK (Bring Your Own Key):</strong>{' '}
          Tidak ada API Key yang di-hardcode di aplikasi. Kunci API Anda hanya disimpan di{' '}
          <code className="rounded bg-zinc-900 px-1 py-0.5">localStorage</code> browser Anda dan dikirim langsung ke endpoint AI pilihan Anda.
        </div>
      </div>

      {renderModuleCard(
        'analyzer',
        '1. Konfigurasi AI Video Analyzer (Multimodal Vision)',
        'Digunakan untuk menganalisis frame video referensi, produk referensi, produk pengguna, gerakan, interaksi, kamera, dan timeline.',
        'Kebutuhan: Model Multimodal Vision yang mendukung banyak gambar (keyframe video + foto produk) dengan kecepatan & akurasi visual tinggi (mis. varian Flash / Pro Vision / GPT-4o).'
      )}

      {renderModuleCard(
        'promptGenerator',
        '2. Konfigurasi AI Prompt Generator & Consistency Checker',
        'Digunakan untuk memvalidasi konsistensi dan menyusun 21 bagian Final AI Video Prompt berbahasa Inggris.',
        'Kebutuhan: Model dengan penalaran terstruktur & penguasaan bahasa Inggris presisi untuk JSON 21-bagian dan pengecekan konflik (mis. varian Pro / Flash / GPT-4o / 4.1).'
      )}

      <StudioCard
        title="3. Pengaturan Ekstraksi Frame Video"
        subtitle="Untuk video panjang, aplikasi mengekstrak keyframe pada rentang timestamp yang dipilih agar tidak mengirim video penuh ke model berbasis gambar."
      >
        <div className="max-w-xs">
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Jumlah Sampel Frame per Analisis ({settings.frameSampleCount} Frame)
          </label>
          <input
            type="range"
            min={4}
            max={16}
            step={2}
            value={settings.frameSampleCount}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                frameSampleCount: Number(e.target.value),
              })
            }
            className="w-full accent-violet-500"
          />
          <div className="flex justify-between text-[11px] text-zinc-500 mt-1">
            <span>4 (Cepat)</span>
            <span>8 (Standar)</span>
            <span>16 (Detail)</span>
          </div>
        </div>
      </StudioCard>
    </div>
  );
};
