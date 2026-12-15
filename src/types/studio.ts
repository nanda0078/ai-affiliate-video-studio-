export type NavTabId =
  | 'dashboard'
  | 'input'
  | 'input-clone'
  | 'video-analysis'
  | 'product-analysis'
  | 'motion-scenes'
  | 'replacement'
  | 'scene-editor'
  | 'prompt-generator'
  | 'history'
  | 'settings';

export type ProductPhotoAngle =
  | 'main'
  | 'front'
  | 'back'
  | 'side'
  | 'top'
  | 'detail'
  | 'packaging'
  | 'in_use';

export interface ProductPhoto {
  id: string;
  angle: ProductPhotoAngle;
  label: string;
  dataUrl: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface VideoMetadata {
  fileName: string;
  fileSize: number;
  mimeType: string;
  duration: number;
  width: number;
  height: number;
  aspectRatio: string;
  rangeStart: number;
  rangeEnd: number;
}

export interface ExtractedFrame {
  id: string;
  timestamp: number;
  dataUrl: string;
}

export interface VideoIdentification {
  sceneCount: number;
  totalDuration: string;
  sceneDurationsSummary: string;
  sceneChangeCount: number;
  affiliateContentType: string;
  marketingConcept: string;
  presentationStyle: string;
}

export interface VisualAnalysis {
  environment: string;
  background: string;
  dominantColors: string;
  lighting: string;
  composition: string;
  perspective: string;
  depthOfField: string;
  cameraFocus: string;
  subjectAndProductPosition: string;
}

export interface ReferenceProductAnalysis {
  productType: string;
  shape: string;
  colors: string;
  material: string;
  relativeSize: string;
  packaging: string;
  displayMethod: string;
  usageMethod: string;
  brandIndicatorsToRemove: string;
}

export interface UserProductAnalysis {
  productName: string;
  category: string;
  shape: string;
  proportions: string;
  colors: string;
  material: string;
  texture: string;
  logoAndText: string;
  labels: string;
  designDetails: string;
  uniqueCharacteristics: string;
  functionalUse: string;
}

export interface InteractionAnalysis {
  holding: string;
  pickingUp: string;
  openingPackaging: string;
  rotating: string;
  showingDetails: string;
  usingProduct: string;
  placingBack: string;
  environmentInteraction: string;
}

export interface CameraAnalysis {
  cameraAngle: string;
  cameraDistance: string;
  shotBreakdown: string;
  cameraMovement: string;
  focusChanges: string;
}

export interface MotionItem {
  id: string;
  sceneNumber: number;
  startPosition: string;
  actionPerformed: string;
  direction: string;
  speed: string;
  duration: string;
  endPosition: string;
  relationToProduct: string;
  relationToCamera: string;
}

export type LockableSceneField =
  | 'visualDescription'
  | 'productInteraction'
  | 'subjectAction'
  | 'cameraMovement'
  | 'cameraAngle'
  | 'lighting'
  | 'background'
  | 'duration'
  | 'transition'
  | 'textOverlay'
  | 'voiceOver';

export interface SceneItem {
  id: string;
  sceneNumber: number;
  startTime: number;
  endTime: number;
  duration: number;
  visualDescription: string;
  productPosition: string;
  subjectPosition: string;
  subjectAction: string;
  productInteraction: string;
  cameraAngle: string;
  cameraMovement: string;
  lighting: string;
  background: string;
  transition: string;
  textOverlay: string;
  voiceOver: string;
  referenceFrameDataUrl?: string;
  locked: boolean;
  lockedFields: LockableSceneField[];
}

export type AudioNarrativeOption =
  | 'Tanpa narasi'
  | 'Narasi voice-over'
  | 'Dialog manusia'
  | 'Teks overlay'
  | 'Musik dan sound effect'
  | 'Ambient sound';

export interface AffiliateStructure {
  openingHook: string;
  productIntroduction: string;
  productDemonstration: string;
  productHighlight: string;
  productBenefitsObserved: string;
  unverifiedClaimsNote: string;
  visualProof: string;
  closing: string;
  callToAction: string;
  selectedAudioModes: AudioNarrativeOption[];
}

export type DevelopmentMode =
  | 'reference_replication'
  | 'product_showcase'
  | 'creative_variation';

export interface ReplacementSceneMapping {
  sceneNumber: number;
  referenceProductAction: string;
  adaptedUserProductAction: string;
  relativeScaleAndPerspective: string;
  physicalInteractionAdjustment: string;
}

export interface CreativeVariationConcept {
  id: string;
  title: string;
  visualApproach: string;
  motionConcept: string;
  compositionConcept: string;
  sceneFlow: string;
}

export interface ProductReplacementMapping {
  mode: DevelopmentMode;
  adaptationSummary: string;
  physicalFeasibilityNotes: string;
  brandRemovalNotes: string;
  newVideoConceptSummary: string;
  sceneMappings: ReplacementSceneMapping[];
  creativeVariations: CreativeVariationConcept[];
  selectedVariationId?: string;
}

export interface OmniReferenceSettings {
  enableCharacterTag: boolean;
  characterName: string;
  characterDescription: string;
  characterRefImages: string[];
  enableVoiceTag: boolean;
  voiceLabel: string;
  voiceCharacteristics: string;
}

export interface OutputSettings {
  aspectRatio: '9:16' | '16:9' | '1:1' | '4:5';
  durationPreset: '5s' | '10s' | '15s' | '30s' | 'custom';
  customDurationSeconds: number;
  visualStyle:
    | 'Commercial Product Advertisement'
    | 'Realistic Lifestyle'
    | 'Cinematic Product Showcase'
    | 'UGC Affiliate Style'
    | 'Professional Studio Product Video'
    | 'Minimalist Product Demonstration';
  motionLevel: 'Static' | 'Slow' | 'Natural' | 'Dynamic' | 'Fast';
  cameraStyle:
    | 'Static Camera'
    | 'Handheld'
    | 'Tracking'
    | 'Dolly'
    | 'Pan'
    | 'Tilt'
    | 'Zoom';
  audioType:
    | 'No Music'
    | 'Ambient Sound'
    | 'Sound Effects'
    | 'Voice-over'
    | 'Dialogue';
  audioLanguage: 'Indonesia' | 'Inggris';
  omniReference?: OmniReferenceSettings;
}

export type ConsistencyStatus = 'Valid' | 'Warning' | 'Conflict Detected';

export interface ConsistencyCategoryResult {
  status: ConsistencyStatus;
  details: string;
}

export interface ConsistencyCheckResult {
  overallStatus: ConsistencyStatus;
  productConsistency: ConsistencyCategoryResult;
  motionConsistency: ConsistencyCategoryResult;
  cameraConsistency: ConsistencyCategoryResult;
  promptConflict: ConsistencyCategoryResult;
  recommendations: string[];
  checkedAt: string;
}

export type PromptSectionKey =
  | 'VIDEO_CONCEPT'
  | 'PRODUCT_IDENTITY'
  | 'PRODUCT_APPEARANCE'
  | 'SCENE_DESCRIPTION'
  | 'SUBJECT_DESCRIPTION'
  | 'SUBJECT_ACTION'
  | 'PRODUCT_INTERACTION'
  | 'MOTION_SEQUENCE'
  | 'CAMERA_ANGLE'
  | 'CAMERA_MOVEMENT'
  | 'SHOT_COMPOSITION'
  | 'LIGHTING'
  | 'BACKGROUND'
  | 'VISUAL_STYLE'
  | 'TEMPORAL_CONSISTENCY'
  | 'PRODUCT_IDENTITY_PRESERVATION'
  | 'SCENE_TRANSITIONS'
  | 'VIDEO_DURATION'
  | 'ASPECT_RATIO'
  | 'AUDIO_INSTRUCTIONS'
  | 'NEGATIVE_PROMPT';

export interface GeneratedPromptData {
  sections: Record<PromptSectionKey, string>;
  fullPromptText: string;
  negativePrompt: string;
  generatedAt: string;
}

export interface AnalysisProject {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  videoMeta: VideoMetadata | null;
  promptShotVideoInput?: string;
  voiceOverScriptInput?: string;
  extractedFrames: ExtractedFrame[];
  productPhotos: ProductPhoto[];
  userProductNameInput: string;
  userProductDimensionsInput: string;
  userProductNotesInput: string;
  analysisModeLabel: 'ai' | 'none';
  lastAnalyzedAt: string | null;
  videoIdentification: VideoIdentification | null;
  visualAnalysis: VisualAnalysis | null;
  referenceProduct: ReferenceProductAnalysis | null;
  userProduct: UserProductAnalysis | null;
  interactionAnalysis: InteractionAnalysis | null;
  cameraAnalysis: CameraAnalysis | null;
  motions: MotionItem[];
  scenes: SceneItem[];
  affiliateStructure: AffiliateStructure | null;
  replacementMapping: ProductReplacementMapping | null;
  outputSettings: OutputSettings;
  consistencyCheck: ConsistencyCheckResult | null;
  generatedPrompt: GeneratedPromptData | null;
}

export type AIProviderType = 'gemini' | 'openai' | 'custom';

export interface AIModuleConfig {
  provider: AIProviderType;
  apiKey: string;
  model: string;
  baseUrl: string;
  connectionStatus: 'untested' | 'connected' | 'error';
  lastTestedAt?: string;
  lastError?: string;
}

export interface APISettings {
  analyzer: AIModuleConfig;
  promptGenerator: AIModuleConfig;
  frameSampleCount: number;
}
