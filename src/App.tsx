import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  FileText,
  Film,
  Package,
  Activity,
  Repeat,
  Clapperboard,
  Sparkles,
  History,
  Settings,
  Menu,
  X,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type {
  AnalysisProject,
  APISettings,
  AudioNarrativeOption,
  DevelopmentMode,
  NavTabId,
  OutputSettings,
  ProductPhoto,
  ProductPhotoAngle,
  ProductReplacementMapping,
  SceneItem,
} from './types/studio';
import {
  APP_FULL_NAME,
  APP_SHORT_NAME,
  APP_VERSION_TAG,
  createNewProject,
} from './utils/defaults';
import {
  deleteProject,
  deleteProjectVideoBlob,
  getActiveProjectId,
  getProjectVideoBlob,
  listProjects,
  loadAPISettings,
  saveAPISettings,
  saveProject,
  saveProjectVideoBlob,
  setActiveProjectId,
} from './services/storage';
import { extractVideoFrames, readVideoMetadata } from './services/videoProcessor';
import {
  analyzeProductOnly,
  analyzeShotPromptAndProducts,
  analyzeVideoAndProducts,
  buildLocalCreativeVariations,
  buildLocalStructuredPrompt,
  enforceOmniReferenceTags,
  generateCreativeVariations,
  generateProfessionalVideoPrompt,
  runAIConsistencyCheck,
  runLocalPreCheck,
} from './services/aiProviders';
import { PROMPT_SECTION_ORDER } from './utils/defaults';
import { DashboardPage } from './pages/DashboardPage';
import { InputPage } from './pages/InputPage';
import { VideoAnalysisPage } from './pages/VideoAnalysisPage';
import { ProductAnalysisPage } from './pages/ProductAnalysisPage';
import { MotionScenesPage } from './pages/MotionScenesPage';
import { ReplacementPage } from './pages/ReplacementPage';
import { SceneEditorPage } from './pages/SceneEditorPage';
import { PromptGeneratorPage } from './pages/PromptGeneratorPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';

const NAV_ITEMS: Array<{
  id: NavTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'DASHBOARD', icon: LayoutDashboard },
  { id: 'input', label: 'INPUT VIDEO & PRODUK', icon: UploadCloud },
  { id: 'input-clone', label: 'INPUT SHOT & PRODUK', icon: FileText },
  { id: 'video-analysis', label: 'ANALISIS VIDEO REFERENSI', icon: Film },
  { id: 'product-analysis', label: 'ANALISIS PRODUK', icon: Package },
  { id: 'motion-scenes', label: 'ANALISIS GERAKAN & ADEGAN', icon: Activity },
  { id: 'replacement', label: 'PRODUCT REPLACEMENT', icon: Repeat },
  { id: 'scene-editor', label: 'SCENE EDITOR', icon: Clapperboard },
  { id: 'prompt-generator', label: 'PROMPT GENERATOR', icon: Sparkles },
  { id: 'history', label: 'RIWAYAT ANALISIS', icon: History },
  { id: 'settings', label: 'API & PENGATURAN', icon: Settings },
];

export function App() {
  const [activeTab, setActiveTab] = useState<NavTabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [projects, setProjects] = useState<AnalysisProject[]>([]);
  const [project, setProject] = useState<AnalysisProject>(() => createNewProject());
  const [videoObjectUrl, setVideoObjectUrl] = useState<string | null>(null);
  const [apiSettings, setApiSettings] = useState<APISettings>(() => loadAPISettings());

  const [selectedMode, setSelectedMode] = useState<DevelopmentMode>('reference_replication');
  const [shotPromptMode, setShotPromptMode] = useState<DevelopmentMode>('creative_variation');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState('');
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [isCheckingConsistency, setIsCheckingConsistency] = useState(false);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [isGeneratingVariations, setIsGeneratingVariations] = useState(false);
  const [promptError, setPromptError] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [inputResetNonce, setInputResetNonce] = useState(0);

  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const showToast = useCallback((text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    document.title = APP_FULL_NAME;
  }, []);

  // Load projects from IndexedDB on startup
  useEffect(() => {
    (async () => {
      try {
        const stored = await listProjects();
        if (stored.length > 0) {
          setProjects(stored);
          const savedActiveId = getActiveProjectId();
          const target = stored.find((p) => p.id === savedActiveId) || stored[0];
          setProject(target);
          setActiveProjectId(target.id);
          if (target.replacementMapping?.mode) {
            setSelectedMode(target.replacementMapping.mode);
          }
          const blob = await getProjectVideoBlob(target.id);
          if (blob) {
            setVideoObjectUrl(URL.createObjectURL(blob));
          }
        } else {
          const initial = createNewProject();
          await saveProject(initial);
          setProjects([initial]);
          setProject(initial);
          setActiveProjectId(initial.id);
        }
      } catch (err) {
        console.error('Failed to initialize IndexedDB:', err);
      }
    })();
  }, []);

  const persistProject = useCallback(async (updated: AnalysisProject) => {
    const withTimestamp = { ...updated, updatedAt: new Date().toISOString() };
    setProject(withTimestamp);
    try {
      await saveProject(withTimestamp);
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === withTimestamp.id);
        if (!exists) return [withTimestamp, ...prev];
        return prev
          .map((p) => (p.id === withTimestamp.id ? withTimestamp : p))
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      });
    } catch (err) {
      console.error('Save project failed:', err);
    }
  }, []);

  const handleUpdateSettings = (next: APISettings) => {
    setApiSettings(next);
    saveAPISettings(next);
  };

  const handleVideoUpload = async (file: File) => {
    const { metadata, objectUrl } = await readVideoMetadata(file);
    if (videoObjectUrl) {
      URL.revokeObjectURL(videoObjectUrl);
    }
    setVideoObjectUrl(objectUrl);
    await saveProjectVideoBlob(project.id, file);
    await persistProject({
      ...project,
      videoMeta: metadata,
      extractedFrames: [],
    });
    showToast('Video referensi berhasil dimuat. Tekan ANALISIS VIDEO saat siap.');
  };

  const handleVideoRemove = async () => {
    if (videoObjectUrl) {
      URL.revokeObjectURL(videoObjectUrl);
    }
    setVideoObjectUrl(null);
    await deleteProjectVideoBlob(project.id);
    await persistProject({
      ...project,
      videoMeta: null,
      extractedFrames: [],
    });
    showToast('Video referensi dihapus.');
  };

  const handleVideoRangeChange = (rangeStart: number, rangeEnd: number) => {
    if (!project.videoMeta) return;
    persistProject({
      ...project,
      videoMeta: { ...project.videoMeta, rangeStart, rangeEnd },
    });
  };

  const handleResetInputTab = async () => {
    if (videoObjectUrl) {
      URL.revokeObjectURL(videoObjectUrl);
    }
    setVideoObjectUrl(null);
    if (activeTab === 'input-clone') {
      setShotPromptMode('creative_variation');
    } else {
      setSelectedMode('reference_replication');
    }
    setAnalysisProgress('');
    setAnalysisError(null);
    setInputResetNonce((n) => n + 1);
    setShowResetConfirm(false);

    const hasSavedAnalysis = Boolean(
      project.lastAnalyzedAt ||
        project.videoIdentification ||
        project.generatedPrompt ||
        project.scenes.length > 0
    );

    if (hasSavedAnalysis) {
      // Preserve the analyzed project in Riwayat Analisis and start a clean input state
      const fresh = createNewProject();
      setProject(fresh);
      setActiveProjectId(fresh.id);
    } else {
      await deleteProjectVideoBlob(project.id);
      const resetState: AnalysisProject = {
        ...project,
        name: 'Proyek Affiliate Baru',
        videoMeta: null,
        promptShotVideoInput: '',
        voiceOverScriptInput: '',
        extractedFrames: [],
        productPhotos: [],
        userProductNameInput: '',
        userProductDimensionsInput: '',
        userProductNotesInput: '',
      };
      await persistProject(resetState);
    }

    showToast('Input Video & Produk dikembalikan ke kondisi awal.');
  };

  const handleAddOrReplaceProductPhoto = (
    angle: ProductPhotoAngle,
    _label: string,
    photo: ProductPhoto
  ) => {
    const existingIdx = project.productPhotos.findIndex((p) => p.angle === angle);
    let nextPhotos: ProductPhoto[];
    if (existingIdx !== -1) {
      nextPhotos = project.productPhotos.map((p, idx) =>
        idx === existingIdx ? photo : p
      );
    } else {
      nextPhotos = [...project.productPhotos, photo];
    }
    persistProject({ ...project, productPhotos: nextPhotos });
  };

  const handleRemoveProductPhoto = (id: string) => {
    persistProject({
      ...project,
      productPhotos: project.productPhotos.filter((p) => p.id !== id),
    });
  };

  const handleSetPrimaryPhoto = (id: string) => {
    const target = project.productPhotos.find((p) => p.id === id);
    if (!target) return;
    const rest = project.productPhotos.filter((p) => p.id !== id);
    persistProject({ ...project, productPhotos: [target, ...rest] });
  };

  const handleRunAnalysis = async () => {
    if (!project.videoMeta || !videoObjectUrl || project.productPhotos.length === 0) return;

    if (!apiSettings.analyzer.apiKey.trim()) {
      setAnalysisError(
        'API Key AI Video Analyzer belum diisi. Silakan konfigurasi di menu API & PENGATURAN.'
      );
      showToast('Masukkan API Key di menu API & Pengaturan terlebih dahulu.', 'err');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisProgress('Mengekstrak keyframe dari rentang timestamp video...');

    try {
      const frames = await extractVideoFrames(
        videoObjectUrl,
        project.videoMeta.rangeStart,
        project.videoMeta.rangeEnd,
        apiSettings.frameSampleCount,
        (pct) => setAnalysisProgress(`Mengekstrak keyframe video (${pct}%)...`)
      );

      setAnalysisProgress(
        `Mengirim ${frames.length} frame + ${project.productPhotos.length} foto produk ke ${apiSettings.analyzer.model}...`
      );

      const result = await analyzeVideoAndProducts(apiSettings.analyzer, {
        videoMeta: project.videoMeta,
        frames,
        productPhotos: project.productPhotos,
        userProductName: project.userProductNameInput,
        userProductDimensions: project.userProductDimensionsInput || '',
        userProductNotes: project.userProductNotesInput,
        developmentMode: shotPromptMode,
      });

      const scenesWithFrames: SceneItem[] = result.scenes.map((sc, idx) => {
        // Match closest extracted frame to scene startTime
        const closestFrame = frames.reduce((prev, curr) =>
          Math.abs(curr.timestamp - sc.startTime) < Math.abs(prev.timestamp - sc.startTime)
            ? curr
            : prev
        );
        return {
          ...sc,
          id: `scene_${Date.now()}_${idx}`,
          locked: false,
          lockedFields: [],
          referenceFrameDataUrl: closestFrame?.dataUrl,
        };
      });

      const motionsWithIds = result.motions.map((m, idx) => ({
        ...m,
        id: `motion_${Date.now()}_${idx}`,
      }));

      const updated: AnalysisProject = {
        ...project,
        extractedFrames: frames,
        analysisModeLabel: 'ai',
        lastAnalyzedAt: new Date().toISOString(),
        videoIdentification: result.videoIdentification,
        visualAnalysis: result.visualAnalysis,
        referenceProduct: result.referenceProduct,
        userProduct: result.userProduct,
        interactionAnalysis: result.interactionAnalysis,
        cameraAnalysis: result.cameraAnalysis,
        motions: motionsWithIds,
        scenes: scenesWithFrames,
        affiliateStructure: result.affiliateStructure,
        replacementMapping: result.replacementMapping,
      };

      await persistProject(updated);
      setAnalysisProgress('');
      showToast('Analisis video & product replacement selesai!');
      setActiveTab('dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menjalankan analisis AI.';
      setAnalysisError(msg);
      setAnalysisProgress('');
      showToast(msg, 'err');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunProductOnlyAnalysis = async () => {
    if (project.productPhotos.length === 0) return;

    if (!apiSettings.analyzer.apiKey.trim()) {
      setAnalysisError(
        'API Key AI Video Analyzer belum diisi. Silakan konfigurasi di menu API & PENGATURAN.'
      );
      showToast('Masukkan API Key di menu API & Pengaturan terlebih dahulu.', 'err');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisProgress(
      `Menganalisis ${project.productPhotos.length} foto produk tanpa video referensi dengan ${apiSettings.analyzer.model}...`
    );

    try {
      const result = await analyzeProductOnly(apiSettings.analyzer, {
        productPhotos: project.productPhotos,
        userProductName: project.userProductNameInput,
        userProductDimensions: project.userProductDimensionsInput || '',
        userProductNotes: project.userProductNotesInput,
        developmentMode: shotPromptMode,
      });

      const scenesWithFrames: SceneItem[] = result.scenes.map((sc, idx) => ({
        ...sc,
        id: `scene_${Date.now()}_${idx}`,
        locked: false,
        lockedFields: [],
        referenceFrameDataUrl: project.productPhotos[0]?.dataUrl,
      }));

      const motionsWithIds = result.motions.map((m, idx) => ({
        ...m,
        id: `motion_${Date.now()}_${idx}`,
      }));

      const updated: AnalysisProject = {
        ...project,
        analysisModeLabel: 'ai',
        lastAnalyzedAt: new Date().toISOString(),
        videoIdentification: result.videoIdentification,
        visualAnalysis: result.visualAnalysis,
        referenceProduct: result.referenceProduct,
        userProduct: result.userProduct,
        interactionAnalysis: result.interactionAnalysis,
        cameraAnalysis: result.cameraAnalysis,
        motions: motionsWithIds,
        scenes: scenesWithFrames,
        affiliateStructure: result.affiliateStructure,
        replacementMapping: result.replacementMapping,
      };

      await persistProject(updated);
      setAnalysisProgress('');
      showToast('Analisis produk & penyusunan konsep tanpa video selesai!');
      setActiveTab('dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menjalankan analisis produk.';
      setAnalysisError(msg);
      setAnalysisProgress('');
      showToast(msg, 'err');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunShotPromptAnalysis = async () => {
    const hasShotOrVoice = Boolean(
      (project.promptShotVideoInput || '').trim() ||
        (project.voiceOverScriptInput || '').trim()
    );
    if (!hasShotOrVoice || project.productPhotos.length === 0) return;

    if (!apiSettings.analyzer.apiKey.trim()) {
      setAnalysisError(
        'API Key AI Video Analyzer belum diisi. Silakan konfigurasi di menu API & PENGATURAN.'
      );
      showToast('Masukkan API Key di menu API & Pengaturan terlebih dahulu.', 'err');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    const sourceLabel = (project.promptShotVideoInput || '').trim()
      ? 'Prompt Shot Video'
      : 'Skrip Voice-Over';
    setAnalysisProgress(
      `Menganalisis ${sourceLabel} + ${project.productPhotos.length} foto produk dengan ${apiSettings.analyzer.model}...`
    );

    try {
      const result = await analyzeShotPromptAndProducts(apiSettings.analyzer, {
        promptShotVideo: project.promptShotVideoInput || '',
        voiceOverScript: project.voiceOverScriptInput || '',
        productPhotos: project.productPhotos,
        userProductName: project.userProductNameInput,
        userProductDimensions: project.userProductDimensionsInput || '',
        userProductNotes: project.userProductNotesInput,
        developmentMode: shotPromptMode,
      });

      const scenesWithFrames: SceneItem[] = result.scenes.map((sc, idx) => ({
        ...sc,
        id: `scene_${Date.now()}_${idx}`,
        locked: false,
        lockedFields: [],
        referenceFrameDataUrl: project.productPhotos[0]?.dataUrl,
      }));

      const motionsWithIds = result.motions.map((m, idx) => ({
        ...m,
        id: `motion_${Date.now()}_${idx}`,
      }));

      const updated: AnalysisProject = {
        ...project,
        analysisModeLabel: 'ai',
        lastAnalyzedAt: new Date().toISOString(),
        videoIdentification: result.videoIdentification,
        visualAnalysis: result.visualAnalysis,
        referenceProduct: result.referenceProduct,
        userProduct: result.userProduct,
        interactionAnalysis: result.interactionAnalysis,
        cameraAnalysis: result.cameraAnalysis,
        motions: motionsWithIds,
        scenes: scenesWithFrames,
        affiliateStructure: result.affiliateStructure,
        replacementMapping: result.replacementMapping,
      };

      await persistProject(updated);
      setAnalysisProgress('');
      showToast('Analisis Prompt Shot Video & produk selesai!');
      setActiveTab('dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menganalisis Prompt Shot Video.';
      setAnalysisError(msg);
      setAnalysisProgress('');
      showToast(msg, 'err');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunConsistencyCheck = async (useAI: boolean) => {
    setIsCheckingConsistency(true);
    setPromptError(null);
    try {
      const result = useAI
        ? await runAIConsistencyCheck(apiSettings.promptGenerator, project)
        : runLocalPreCheck(project);
      await persistProject({ ...project, consistencyCheck: result });
      showToast(`Consistency Check selesai: ${result.overallStatus}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menjalankan Consistency Check.';
      setPromptError(msg);
      showToast(msg, 'err');
    } finally {
      setIsCheckingConsistency(false);
    }
  };

  const handleGeneratePrompt = async (useAI: boolean) => {
    setIsGeneratingPrompt(true);
    setPromptError(null);
    try {
      const preCheck = runLocalPreCheck(project);
      const generated = useAI
        ? await generateProfessionalVideoPrompt(apiSettings.promptGenerator, project)
        : buildLocalStructuredPrompt(project);
      await persistProject({
        ...project,
        consistencyCheck: project.consistencyCheck || preCheck,
        generatedPrompt: generated,
      });
      showToast('Prompt video 21-bagian (English) berhasil dibuat!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghasilkan prompt.';
      setPromptError(msg);
      showToast(msg, 'err');
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const handleGenerateVariations = async (useAI: boolean) => {
    if (!project.replacementMapping) return;
    setIsGeneratingVariations(true);
    try {
      const variations = useAI
        ? await generateCreativeVariations(apiSettings.promptGenerator, project)
        : buildLocalCreativeVariations(project);
      const existing = project.replacementMapping.creativeVariations || [];
      const mergedVariations = [...existing, ...variations];
      const existingSelectedId = project.replacementMapping.selectedVariationId;
      const fallbackFirst = mergedVariations[0];
      await persistProject({
        ...project,
        replacementMapping: {
          ...project.replacementMapping,
          mode: 'creative_variation',
          creativeVariations: mergedVariations,
          selectedVariationId: existingSelectedId || fallbackFirst?.id,
          newVideoConceptSummary:
            project.replacementMapping.newVideoConceptSummary ||
            (fallbackFirst
              ? `${fallbackFirst.title} — ${fallbackFirst.visualApproach} ${fallbackFirst.sceneFlow}`
              : ''),
        },
      });
      showToast(`${variations.length} variasi kreatif baru ditambahkan (total ${mergedVariations.length}).`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat variasi kreatif.';
      showToast(msg, 'err');
    } finally {
      setIsGeneratingVariations(false);
    }
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} disalin ke clipboard.`);
    } catch {
      showToast('Gagal menyalin ke clipboard.', 'err');
    }
  };

  const handleExportTxt = () => {
    if (!project.generatedPrompt) return;
    const content = [
      `PROJECT: ${project.name}`,
      `GENERATED AT: ${project.generatedPrompt.generatedAt}`,
      `============================================================`,
      project.generatedPrompt.fullPromptText,
      ``,
      `21. NEGATIVE PROMPT:`,
      project.generatedPrompt.negativePrompt,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.replace(/[^a-z0-9_-]/gi, '_')}_prompt.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File TXT berhasil diunduh.');
  };

  const handleCreateNewProject = async () => {
    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    setVideoObjectUrl(null);
    const next = createNewProject(`Proyek Affiliate ${projects.length + 1}`);
    await saveProject(next);
    setActiveProjectId(next.id);
    setProject(next);
    setProjects((prev) => [next, ...prev]);
    setSelectedMode('reference_replication');
    setShotPromptMode('creative_variation');
    setActiveTab('input');
    showToast('Proyek baru dibuat.');
  };

  const handleOpenProject = async (id: string) => {
    const found = projects.find((p) => p.id === id);
    if (!found) return;
    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    setVideoObjectUrl(null);
    const blob = await getProjectVideoBlob(id);
    if (blob) {
      setVideoObjectUrl(URL.createObjectURL(blob));
    }
    setProject(found);
    setActiveProjectId(found.id);
    if (found.replacementMapping?.mode) {
      setSelectedMode(found.replacementMapping.mode);
    }
    setActiveTab('dashboard');
    showToast(`Proyek "${found.name}" dibuka.`);
  };

  const handleDeleteProject = async (id: string) => {
    await deleteProject(id);
    const remaining = projects.filter((p) => p.id !== id);
    if (remaining.length === 0) {
      const fresh = createNewProject();
      await saveProject(fresh);
      setProjects([fresh]);
      setProject(fresh);
      setActiveProjectId(fresh.id);
      if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
      setVideoObjectUrl(null);
    } else {
      setProjects(remaining);
      if (project.id === id) {
        await handleOpenProject(remaining[0].id);
      }
    }
    showToast('Proyek dihapus.');
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeTab)!;

  return (
    <div className="flex min-h-screen bg-[#09090b] text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-zinc-800/80 bg-zinc-950/90">
        <div className="flex items-center gap-2.5 border-b border-zinc-800/80 px-4 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white font-bold text-sm">
            AI
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-xs font-bold tracking-wide text-zinc-100">
                {APP_SHORT_NAME}
              </span>
              <span className="shrink-0 rounded bg-violet-500/20 border border-violet-500/30 px-1.5 py-0.5 text-[10px] font-bold text-violet-300">
                {APP_VERSION_TAG}
              </span>
            </div>
            <div className="truncate text-[10px] text-zinc-500">
              Analyzer &amp; Replacement
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? 'bg-violet-600/20 text-violet-200 border border-violet-500/30'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-violet-400' : 'text-zinc-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800/80 p-3 text-[11px] text-zinc-500">
          <div className="flex items-center justify-between">
            <span>Analyzer API:</span>
            <span
              className={
                apiSettings.analyzer.apiKey ? 'text-emerald-400' : 'text-amber-400'
              }
            >
              {apiSettings.analyzer.apiKey ? 'BYOK Siap' : 'Belum Diisi'}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span>Prompt API:</span>
            <span
              className={
                apiSettings.promptGenerator.apiKey ? 'text-emerald-400' : 'text-amber-400'
              }
            >
              {apiSettings.promptGenerator.apiKey ? 'BYOK Siap' : 'Belum Diisi'}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-zinc-950 border-r border-zinc-800">
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-4">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-zinc-100">{APP_SHORT_NAME}</span>
                <span className="rounded bg-violet-500/20 border border-violet-500/30 px-1.5 py-0.5 text-[10px] font-bold text-violet-300">
                  {APP_VERSION_TAG}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium ${
                      active
                        ? 'bg-violet-600/20 text-violet-200 border border-violet-500/30'
                        : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-72 min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-zinc-800/80 bg-[#09090b]/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-300 lg:hidden"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-bold text-zinc-100 sm:text-base">
                  {activeNavMeta.label}
                </h1>
                <span className="hidden sm:inline-flex shrink-0 rounded-md border border-violet-500/30 bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold text-violet-300">
                  {APP_VERSION_TAG}
                </span>
              </div>
              <p className="truncate text-[11px] text-zinc-500">
                {APP_FULL_NAME} • Proyek: {project.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {(activeTab === 'input' || activeTab === 'input-clone') && (
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                aria-label="Reset Input Video & Produk"
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>RESET</span>
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await persistProject(project);
                showToast('Proyek disimpan ke Riwayat Analisis.');
              }}
              aria-label="Simpan proyek"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              <Save className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Simpan</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardPage
              project={project}
              onNavigate={setActiveTab}
              onCopyText={handleCopyText}
            />
          )}

          {(activeTab === 'input' || activeTab === 'input-clone') && (
            <InputPage
              key={`input_tab_${inputResetNonce}`}
              project={project}
              videoObjectUrl={videoObjectUrl}
              isAnalyzing={isAnalyzing}
              analysisProgress={analysisProgress}
              analysisError={analysisError}
              selectedMode={activeTab === 'input-clone' ? shotPromptMode : selectedMode}
              onSelectMode={(mode) => {
                if (activeTab === 'input-clone') {
                  setShotPromptMode(mode);
                } else {
                  setSelectedMode(mode);
                }
                if (project.replacementMapping) {
                  persistProject({
                    ...project,
                    replacementMapping: { ...project.replacementMapping, mode },
                  });
                }
              }}
              onProjectRename={(name) => persistProject({ ...project, name })}
              onVideoUpload={handleVideoUpload}
              onVideoRemove={handleVideoRemove}
              onVideoRangeChange={handleVideoRangeChange}
              onAddOrReplaceProductPhoto={handleAddOrReplaceProductPhoto}
              onRemoveProductPhoto={handleRemoveProductPhoto}
              onSetPrimaryPhoto={handleSetPrimaryPhoto}
              onUpdateProductInfo={(
                userProductNameInput,
                userProductDimensionsInput,
                userProductNotesInput
              ) =>
                persistProject({
                  ...project,
                  userProductNameInput,
                  userProductDimensionsInput,
                  userProductNotesInput,
                })
              }
              onRunAnalysis={handleRunAnalysis}
              onRunProductOnlyAnalysis={handleRunProductOnlyAnalysis}
              inputVariant={activeTab === 'input-clone' ? 'shot-prompt' : 'video'}
              onPromptShotVideoChange={(promptShotVideoInput) =>
                persistProject({ ...project, promptShotVideoInput })
              }
              onVoiceOverScriptChange={(voiceOverScriptInput) =>
                persistProject({ ...project, voiceOverScriptInput })
              }
              onRunShotPromptAnalysis={handleRunShotPromptAnalysis}
            />
          )}

          {activeTab === 'video-analysis' && (
            <VideoAnalysisPage
              project={project}
              onNavigate={setActiveTab}
              onUpdateAudioModes={(selectedAudioModes: AudioNarrativeOption[]) => {
                if (!project.affiliateStructure) return;
                persistProject({
                  ...project,
                  affiliateStructure: {
                    ...project.affiliateStructure,
                    selectedAudioModes,
                  },
                });
              }}
            />
          )}

          {activeTab === 'product-analysis' && (
            <ProductAnalysisPage project={project} onNavigate={setActiveTab} />
          )}

          {activeTab === 'motion-scenes' && (
            <MotionScenesPage
              project={project}
              onNavigate={setActiveTab}
              onUpdateScenes={(scenes: SceneItem[]) => persistProject({ ...project, scenes })}
            />
          )}

          {activeTab === 'replacement' && (
            <ReplacementPage
              project={project}
              isGeneratingVariations={isGeneratingVariations}
              onNavigate={setActiveTab}
              onUpdateReplacement={(replacementMapping: ProductReplacementMapping) => {
                setSelectedMode(replacementMapping.mode);
                persistProject({ ...project, replacementMapping });
              }}
              onGenerateVariations={handleGenerateVariations}
            />
          )}

          {activeTab === 'scene-editor' && (
            <SceneEditorPage
              project={project}
              onNavigate={setActiveTab}
              onUpdateScenes={(scenes: SceneItem[]) => persistProject({ ...project, scenes })}
            />
          )}

          {activeTab === 'prompt-generator' && (
            <PromptGeneratorPage
              project={project}
              isCheckingConsistency={isCheckingConsistency}
              isGeneratingPrompt={isGeneratingPrompt}
              promptError={promptError}
              onUpdateOutputSettings={(outputSettings: OutputSettings) => {
                if (project.generatedPrompt) {
                  const syncedSections = enforceOmniReferenceTags(
                    project.generatedPrompt.sections,
                    outputSettings
                  );
                  const mainLines = PROMPT_SECTION_ORDER.filter(
                    (s) => s.key !== 'NEGATIVE_PROMPT'
                  ).map((s) => `${s.label}:\n${syncedSections[s.key] || ''}`);
                  persistProject({
                    ...project,
                    outputSettings,
                    generatedPrompt: {
                      ...project.generatedPrompt,
                      sections: syncedSections,
                      fullPromptText: mainLines.join('\n\n'),
                      negativePrompt: syncedSections.NEGATIVE_PROMPT || '',
                    },
                  });
                } else {
                  persistProject({ ...project, outputSettings });
                }
              }}
              onRunConsistencyCheck={handleRunConsistencyCheck}
              onGeneratePrompt={handleGeneratePrompt}
              onCopyText={handleCopyText}
              onExportTxt={handleExportTxt}
            />
          )}

          {activeTab === 'history' && (
            <HistoryPage
              projects={projects}
              activeProjectId={project.id}
              onSaveCurrent={async () => {
                await persistProject(project);
                showToast('Proyek aktif disimpan.');
              }}
              onCreateNew={handleCreateNewProject}
              onOpenProject={handleOpenProject}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              settings={apiSettings}
              onUpdateSettings={handleUpdateSettings}
            />
          )}
        </main>
      </div>

      {/* Reset Input Confirmation Modal */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-input-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/15 p-2.5 text-rose-400 shrink-0">
                <RotateCcw className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="reset-input-dialog-title"
                  className="text-sm font-bold text-zinc-100"
                >
                  Reset Input Video &amp; Produk?
                </h2>
                <p className="mt-2 text-xs text-zinc-300 leading-relaxed">
                  Seluruh input, video, foto produk, dan pengaturan pada halaman ini akan dikembalikan ke kondisi awal. Riwayat analisis yang telah tersimpan tidak akan terhapus.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                BATAL
              </button>
              <button
                type="button"
                onClick={handleResetInputTab}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
              >
                YA, RESET
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium shadow-xl ${
            toast.type === 'ok'
              ? 'border-emerald-500/40 bg-zinc-900 text-emerald-200'
              : 'border-rose-500/40 bg-zinc-900 text-rose-200'
          }`}
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}

export default App;
