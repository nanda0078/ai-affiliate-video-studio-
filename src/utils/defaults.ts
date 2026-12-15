import type {
  AnalysisProject,
  APISettings,
  OmniReferenceSettings,
  OutputSettings,
  ProductPhotoAngle,
  PromptSectionKey,
} from '../types/studio';

export const APP_NAME = 'AI Affiliate Video Analyzer & Product Replacement Studio';
export const APP_SHORT_NAME = 'AFFILIATE STUDIO';
export const APP_VERSION = '2.0';
export const APP_VERSION_TAG = `V${APP_VERSION}`;
export const APP_FULL_NAME = `${APP_NAME} ${APP_VERSION_TAG}`;

export const PRODUCT_PHOTO_SLOTS: Array<{
  angle: ProductPhotoAngle;
  label: string;
  description: string;
}> = [
  { angle: 'main', label: 'Foto Produk Utama', description: 'Wajib minimal 1 foto sebagai identitas utama' },
  { angle: 'front', label: 'Tampak Depan', description: 'Menampilkan label, logo, dan muka depan' },
  { angle: 'back', label: 'Tampak Belakang', description: 'Detail belakang, komposisi, atau info kemasan' },
  { angle: 'side', label: 'Tampak Samping', description: 'Ketebalan, siluet, dan proporsi samping' },
  { angle: 'top', label: 'Tampak Atas', description: 'Bentuk tutup, atas, atau sudut pandang atas' },
  { angle: 'detail', label: 'Foto Detail Produk', description: 'Tekstur material, logo, dan finishing' },
  { angle: 'packaging', label: 'Foto Kemasan', description: 'Box, botol, pouch, atau kemasan luar' },
  { angle: 'in_use', label: 'Saat Digunakan (Opsional)', description: 'Referensi skala & cara penggunaan nyata' },
];

export const PROMPT_SECTION_ORDER: Array<{ key: PromptSectionKey; label: string }> = [
  { key: 'VIDEO_CONCEPT', label: '1. VIDEO CONCEPT' },
  { key: 'PRODUCT_IDENTITY', label: '2. PRODUCT IDENTITY' },
  { key: 'PRODUCT_APPEARANCE', label: '3. PRODUCT APPEARANCE' },
  { key: 'SCENE_DESCRIPTION', label: '4. SCENE DESCRIPTION' },
  { key: 'SUBJECT_DESCRIPTION', label: '5. SUBJECT DESCRIPTION' },
  { key: 'SUBJECT_ACTION', label: '6. SUBJECT ACTION' },
  { key: 'PRODUCT_INTERACTION', label: '7. PRODUCT INTERACTION' },
  { key: 'MOTION_SEQUENCE', label: '8. MOTION SEQUENCE' },
  { key: 'CAMERA_ANGLE', label: '9. CAMERA ANGLE' },
  { key: 'CAMERA_MOVEMENT', label: '10. CAMERA MOVEMENT' },
  { key: 'SHOT_COMPOSITION', label: '11. SHOT COMPOSITION' },
  { key: 'LIGHTING', label: '12. LIGHTING' },
  { key: 'BACKGROUND', label: '13. BACKGROUND' },
  { key: 'VISUAL_STYLE', label: '14. VISUAL STYLE' },
  { key: 'TEMPORAL_CONSISTENCY', label: '15. TEMPORAL CONSISTENCY' },
  { key: 'PRODUCT_IDENTITY_PRESERVATION', label: '16. PRODUCT IDENTITY PRESERVATION' },
  { key: 'SCENE_TRANSITIONS', label: '17. SCENE TRANSITIONS' },
  { key: 'VIDEO_DURATION', label: '18. VIDEO DURATION' },
  { key: 'ASPECT_RATIO', label: '19. ASPECT RATIO' },
  { key: 'AUDIO_INSTRUCTIONS', label: '20. AUDIO INSTRUCTIONS' },
  { key: 'NEGATIVE_PROMPT', label: '21. NEGATIVE PROMPT' },
];

export const DEFAULT_OMNI_REFERENCE: OmniReferenceSettings = {
  enableCharacterTag: false,
  characterName: '',
  characterDescription: '',
  characterRefImages: [],
  enableVoiceTag: false,
  voiceLabel: '',
  voiceCharacteristics: '',
};

export const DEFAULT_OUTPUT_SETTINGS: OutputSettings = {
  aspectRatio: '9:16',
  durationPreset: '15s',
  customDurationSeconds: 15,
  visualStyle: 'UGC Affiliate Style',
  motionLevel: 'Natural',
  cameraStyle: 'Handheld',
  audioType: 'Voice-over',
  audioLanguage: 'Indonesia',
  omniReference: { ...DEFAULT_OMNI_REFERENCE },
};

export const DEFAULT_API_SETTINGS: APISettings = {
  analyzer: {
    provider: 'gemini',
    apiKey: '',
    model: 'gemini-3.5-flash-lite',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    connectionStatus: 'untested',
  },
  promptGenerator: {
    provider: 'gemini',
    apiKey: '',
    model: 'gemini-3.5-flash-lite',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    connectionStatus: 'untested',
  },
  frameSampleCount: 8,
};

export function createNewProject(name = 'Proyek Affiliate Baru'): AnalysisProject {
  const now = new Date().toISOString();
  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    createdAt: now,
    updatedAt: now,
    videoMeta: null,
    extractedFrames: [],
    productPhotos: [],
    userProductNameInput: '',
    userProductDimensionsInput: '',
    userProductNotesInput: '',
    analysisModeLabel: 'none',
    lastAnalyzedAt: null,
    videoIdentification: null,
    visualAnalysis: null,
    referenceProduct: null,
    userProduct: null,
    interactionAnalysis: null,
    cameraAnalysis: null,
    motions: [],
    scenes: [],
    affiliateStructure: null,
    replacementMapping: null,
    outputSettings: { ...DEFAULT_OUTPUT_SETTINGS },
    consistencyCheck: null,
    generatedPrompt: null,
  };
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${ms}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeAspectRatioLabel(width: number, height: number): string {
  if (!width || !height) return 'Tidak diketahui';
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(width, height);
  const rw = Math.round(width / d);
  const rh = Math.round(height / d);
  const ratio = width / height;
  if (Math.abs(ratio - 9 / 16) < 0.04) return '9:16 (Vertical)';
  if (Math.abs(ratio - 16 / 9) < 0.04) return '16:9 (Landscape)';
  if (Math.abs(ratio - 1) < 0.04) return '1:1 (Square)';
  if (Math.abs(ratio - 4 / 5) < 0.04) return '4:5 (Portrait)';
  return `${rw}:${rh}`;
}
