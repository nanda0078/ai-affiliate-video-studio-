import type {
  AffiliateStructure,
  AIModuleConfig,
  AnalysisProject,
  CameraAnalysis,
  ConsistencyCheckResult,
  DevelopmentMode,
  ExtractedFrame,
  GeneratedPromptData,
  InteractionAnalysis,
  MotionItem,
  OutputSettings,
  ProductPhoto,
  ProductReplacementMapping,
  PromptSectionKey,
  ReferenceProductAnalysis,
  SceneItem,
  UserProductAnalysis,
  VideoIdentification,
  VideoMetadata,
  VisualAnalysis,
} from '../types/studio';
import { PROMPT_SECTION_ORDER } from '../utils/defaults';

interface ImagePart {
  mimeType: string;
  base64: string;
  caption?: string;
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return { mimeType: 'image/jpeg', base64: dataUrl };
  }
  return { mimeType: match[1], base64: match[2] };
}

function extractJsonFromText<T>(raw: string): T {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  const jsonStr =
    firstBrace !== -1 && lastBrace !== -1
      ? candidate.slice(firstBrace, lastBrace + 1)
      : candidate;
  return JSON.parse(jsonStr) as T;
}

async function callMultimodalLLM(
  config: AIModuleConfig,
  systemPrompt: string,
  userPrompt: string,
  images: ImagePart[] = []
): Promise<string> {
  if (!config.apiKey.trim()) {
    throw new Error('API Key belum diisi. Silakan masukkan API Key di menu API & Pengaturan.');
  }

  if (config.provider === 'gemini') {
    const base = (config.baseUrl || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
    const cleanModel = config.model.trim().replace(/^models\//, '');
    if (!cleanModel) {
      throw new Error('Nama model AI belum diisi atau tidak valid.');
    }
    const url = `${base}/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;

    const parts: Array<Record<string, unknown>> = [];
    for (const img of images) {
      if (img.caption) {
        parts.push({ text: img.caption });
      }
      parts.push({
        inline_data: {
          mime_type: img.mimeType,
          data: img.base64,
        },
      });
    }
    parts.push({ text: userPrompt });

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API Error (${res.status}): ${errText.slice(0, 300)}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!text) {
      throw new Error('Gemini API mengembalikan respons kosong.');
    }
    return text;
  }

  // OpenAI or OpenAI-Compatible Custom Endpoint
  const base = (config.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const url = `${base}/chat/completions`;

  const contentParts: Array<Record<string, unknown>> = [{ type: 'text', text: userPrompt }];
  for (const img of images) {
    if (img.caption) {
      contentParts.push({ type: 'text', text: img.caption });
    }
    contentParts.push({
      type: 'image_url',
      image_url: {
        url: `data:${img.mimeType};base64,${img.base64}`,
        detail: 'low',
      },
    });
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: contentParts },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`API Error (${res.status}): ${errText.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content || '';
  if (!text) {
    throw new Error('Model AI mengembalikan respons kosong.');
  }
  return text;
}

export interface FetchedModelInfo {
  id: string;
  displayName: string;
  description?: string;
  recommended: boolean;
  recommendationReason?: string;
}

function evaluateModelRecommendation(
  modelId: string,
  role: 'analyzer' | 'promptGenerator'
): { recommended: boolean; reason?: string } {
  const lower = modelId.toLowerCase();
  const isNonTextOrSpecialized =
    lower.includes('embedding') ||
    lower.includes('tts') ||
    lower.includes('aqa') ||
    lower.includes('imagen') ||
    lower.includes('veo') ||
    lower.includes('whisper') ||
    lower.includes('dall-e') ||
    lower.includes('moderation') ||
    lower.includes('robotics') ||
    lower.includes('computer-use');

  if (isNonTextOrSpecialized) {
    return { recommended: false };
  }

  if (role === 'analyzer') {
    if (lower.includes('flash-lite') || lower.includes('flash')) {
      return {
        recommended: true,
        reason: 'Rekomendasi Utama Analyzer: Cepat & hemat untuk membaca banyak frame video + foto produk multimodal.',
      };
    }
    if (lower.includes('pro') && lower.includes('gemini')) {
      return {
        recommended: true,
        reason: 'Rekomendasi Akurasi Tinggi: Detail kuat untuk analisis produk & gerakan kompleks.',
      };
    }
    if (lower.includes('gpt-4o') || lower.includes('gpt-4.1') || lower.includes('gpt-5') || lower.includes('vision')) {
      return {
        recommended: true,
        reason: 'Rekomendasi Multimodal Vision: Mendukung input gambar frame video & foto produk.',
      };
    }
  } else {
    if (lower.includes('pro') && lower.includes('gemini')) {
      return {
        recommended: true,
        reason: 'Rekomendasi Utama Prompt Generator: Penalaran terstruktur kuat untuk 21-bagian prompt bahasa Inggris.',
      };
    }
    if (lower.includes('flash') && lower.includes('gemini')) {
      return {
        recommended: true,
        reason: 'Rekomendasi Cepat: Respons cepat & stabil untuk Consistency Check dan generasi prompt.',
      };
    }
    if (lower.includes('gpt-4o') || lower.includes('gpt-4.1') || lower.includes('gpt-5') || lower.includes('claude')) {
      return {
        recommended: true,
        reason: 'Rekomendasi Prompt Engineering: Konsisten mengikuti skema JSON 21-bagian.',
      };
    }
  }

  return { recommended: false };
}

export async function fetchAvailableModels(
  config: AIModuleConfig,
  role: 'analyzer' | 'promptGenerator'
): Promise<FetchedModelInfo[]> {
  if (!config.apiKey.trim()) {
    throw new Error('Masukkan API Key terlebih dahulu untuk memuat daftar model.');
  }

  if (config.provider === 'gemini') {
    const base = (config.baseUrl || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
    const url = `${base}/models?pageSize=100&key=${encodeURIComponent(config.apiKey.trim())}`;
    const res = await fetch(url);
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gagal memuat model Gemini (${res.status}): ${errText.slice(0, 240)}`);
    }

    const data = (await res.json()) as {
      models?: Array<{
        name: string;
        displayName?: string;
        description?: string;
        supportedGenerationMethods?: string[];
      }>;
    };

    const list = (data.models || [])
      .filter((m) =>
        !m.supportedGenerationMethods ||
        m.supportedGenerationMethods.includes('generateContent')
      )
      .map((m) => {
        const id = m.name.replace(/^models\//, '');
        const rec = evaluateModelRecommendation(id, role);
        return {
          id,
          displayName: m.displayName || id,
          description: m.description,
          recommended: rec.recommended,
          recommendationReason: rec.reason,
        };
      });

    return list.sort((a, b) => Number(b.recommended) - Number(a.recommended));
  }

  // OpenAI or Custom OpenAI-Compatible
  const base = (config.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const res = await fetch(`${base}/models`, {
    headers: {
      Authorization: `Bearer ${config.apiKey.trim()}`,
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memuat daftar model (${res.status}): ${errText.slice(0, 240)}`);
  }

  const data = (await res.json()) as {
    data?: Array<{ id: string; owned_by?: string }>;
  };

  const list = (data.data || [])
    .filter((m) => {
      const l = m.id.toLowerCase();
      return (
        !l.includes('embedding') &&
        !l.includes('whisper') &&
        !l.includes('tts') &&
        !l.includes('dall-e') &&
        !l.includes('moderation')
      );
    })
    .map((m) => {
      const rec = evaluateModelRecommendation(m.id, role);
      return {
        id: m.id,
        displayName: m.id,
        description: m.owned_by ? `Provider: ${m.owned_by}` : undefined,
        recommended: rec.recommended,
        recommendationReason: rec.reason,
      };
    });

  return list.sort((a, b) => Number(b.recommended) - Number(a.recommended));
}

export async function testProviderConnection(config: AIModuleConfig): Promise<{ ok: boolean; message: string }> {
  if (!config.apiKey.trim()) {
    return { ok: false, message: 'API Key masih kosong.' };
  }
  if (!config.model.trim()) {
    return { ok: false, message: 'Nama model belum diisi.' };
  }

  try {
    const raw = await callMultimodalLLM(
      config,
      'Respond with valid JSON: {"status":"ok"}',
      'Connection test. Return {"status":"ok"}.'
    );
    const parsed = extractJsonFromText<{ status?: string }>(raw);
    if (parsed && parsed.status) {
      return { ok: true, message: `Terhubung ke ${config.provider.toUpperCase()} (${config.model})` };
    }
    return { ok: true, message: `Respons diterima dari ${config.model}` };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Gagal menghubungi endpoint AI.',
    };
  }
}

export interface FullAnalysisResponse {
  videoIdentification: VideoIdentification;
  visualAnalysis: VisualAnalysis;
  referenceProduct: ReferenceProductAnalysis;
  userProduct: UserProductAnalysis;
  interactionAnalysis: InteractionAnalysis;
  cameraAnalysis: CameraAnalysis;
  motions: Omit<MotionItem, 'id'>[];
  scenes: Array<Omit<SceneItem, 'id' | 'locked' | 'lockedFields' | 'referenceFrameDataUrl'>>;
  affiliateStructure: AffiliateStructure;
  replacementMapping: ProductReplacementMapping;
}

export async function analyzeVideoAndProducts(
  config: AIModuleConfig,
  params: {
    videoMeta: VideoMetadata;
    frames: ExtractedFrame[];
    productPhotos: ProductPhoto[];
    userProductName: string;
    userProductDimensions: string;
    userProductNotes: string;
    developmentMode: DevelopmentMode;
  }
): Promise<FullAnalysisResponse> {
  const images: ImagePart[] = [];

  params.frames.forEach((f, idx) => {
    const { mimeType, base64 } = parseDataUrl(f.dataUrl);
    images.push({
      mimeType,
      base64,
      caption: `[VIDEO_FRAME_${idx + 1} at ${f.timestamp}s]`,
    });
  });

  params.productPhotos.forEach((p, idx) => {
    const { mimeType, base64 } = parseDataUrl(p.dataUrl);
    images.push({
      mimeType,
      base64,
      caption: `[USER_PRODUCT_PHOTO_${idx + 1} - Angle: ${p.label} - PART OF ONE SINGLE PRODUCT IDENTITY]`,
    });
  });

  const systemPrompt = `You are the AI Affiliate Video Analyzer & Product Replacement Studio engine.
CRITICAL RULES:
1. You are analyzing SAMPLED KEYFRAMES from a reference affiliate video (not continuous raw video). Only report visual elements, objects, actions, and transitions grounded in the provided frames. Never fabricate unseen movements or unverified product claims.
2. All USER_PRODUCT_PHOTO images represent ONE SINGLE PRODUCT IDENTITY (Product Source of Truth). Preserve its exact shape, proportions, colors, material, texture, logo, text, and labels.
3. For Intelligent Product Replacement, adapt interactions physically to fit the user's product (e.g. do not apply bottle-cap twisting to a handbag). Remove all reference brand/product identities.
4. All analysis text fields must be written in clear, professional Indonesian.
5. Output ONLY valid JSON matching the exact schema requested.`;

  const userPrompt = `Analyze the attached ${params.frames.length} reference video keyframes (range ${params.videoMeta.rangeStart}s - ${params.videoMeta.rangeEnd}s, total video duration ${params.videoMeta.duration.toFixed(2)}s, resolution ${params.videoMeta.width}x${params.videoMeta.height}, aspect ratio ${params.videoMeta.aspectRatio}) and ${params.productPhotos.length} user product photos.

User Product Name: ${params.userProductName || 'Tidak disebutkan (identifikasi dari foto)'}
User Product Real-World Dimensions / Scale: ${params.userProductDimensions || 'Tidak disebutkan (estimasi dari foto dan sesuaikan skala fisik secara realistis)'}
User Product Notes: ${params.userProductNotes || 'Tidak ada catatan tambahan'}
Selected Development Mode: ${params.developmentMode}

IMPORTANT SCALE RULE: If User Product Real-World Dimensions / Scale is provided, strictly use it as the real physical size in "userProduct.proportions", "replacementMapping.sceneMappings[].relativeScaleAndPerspective", and adjust hand grip, camera distance, and framing realistically instead of forcing the reference video product's size.

Return a single JSON object with these exact keys:
{
  "videoIdentification": {
    "sceneCount": number,
    "totalDuration": "string",
    "sceneDurationsSummary": "string",
    "sceneChangeCount": number,
    "affiliateContentType": "string",
    "marketingConcept": "string",
    "presentationStyle": "string"
  },
  "visualAnalysis": {
    "environment": "string",
    "background": "string",
    "dominantColors": "string",
    "lighting": "string",
    "composition": "string",
    "perspective": "string",
    "depthOfField": "string",
    "cameraFocus": "string",
    "subjectAndProductPosition": "string"
  },
  "referenceProduct": {
    "productType": "string",
    "shape": "string",
    "colors": "string",
    "material": "string",
    "relativeSize": "string",
    "packaging": "string",
    "displayMethod": "string",
    "usageMethod": "string",
    "brandIndicatorsToRemove": "string"
  },
  "userProduct": {
    "productName": "string",
    "category": "string",
    "shape": "string",
    "proportions": "string",
    "colors": "string",
    "material": "string",
    "texture": "string",
    "logoAndText": "string",
    "labels": "string",
    "designDetails": "string",
    "uniqueCharacteristics": "string",
    "functionalUse": "string"
  },
  "interactionAnalysis": {
    "holding": "string",
    "pickingUp": "string",
    "openingPackaging": "string",
    "rotating": "string",
    "showingDetails": "string",
    "usingProduct": "string",
    "placingBack": "string",
    "environmentInteraction": "string"
  },
  "cameraAnalysis": {
    "cameraAngle": "string",
    "cameraDistance": "string",
    "shotBreakdown": "string",
    "cameraMovement": "string",
    "focusChanges": "string"
  },
  "motions": [
    {
      "sceneNumber": 1,
      "startPosition": "string",
      "actionPerformed": "string",
      "direction": "string",
      "speed": "string",
      "duration": "string",
      "endPosition": "string",
      "relationToProduct": "string",
      "relationToCamera": "string"
    }
  ],
  "scenes": [
    {
      "sceneNumber": 1,
      "startTime": 0,
      "endTime": 3.5,
      "duration": 3.5,
      "visualDescription": "string",
      "productPosition": "string",
      "subjectPosition": "string",
      "subjectAction": "string",
      "productInteraction": "string",
      "cameraAngle": "string",
      "cameraMovement": "string",
      "lighting": "string",
      "background": "string",
      "transition": "string",
      "textOverlay": "string",
      "voiceOver": "string"
    }
  ],
  "affiliateStructure": {
    "openingHook": "string",
    "productIntroduction": "string",
    "productDemonstration": "string",
    "productHighlight": "string",
    "productBenefitsObserved": "string",
    "unverifiedClaimsNote": "string",
    "visualProof": "string",
    "closing": "string",
    "callToAction": "string",
    "selectedAudioModes": ["Narasi voice-over"]
  },
  "replacementMapping": {
    "mode": "${params.developmentMode}",
    "adaptationSummary": "string",
    "physicalFeasibilityNotes": "string",
    "brandRemovalNotes": "string",
    "newVideoConceptSummary": "string",
    "sceneMappings": [
      {
        "sceneNumber": 1,
        "referenceProductAction": "string",
        "adaptedUserProductAction": "string",
        "relativeScaleAndPerspective": "string",
        "physicalInteractionAdjustment": "string"
      }
    ],
    "creativeVariations": [
      {
        "id": "var_1",
        "title": "string",
        "visualApproach": "string",
        "motionConcept": "string",
        "compositionConcept": "string",
        "sceneFlow": "string"
      },
      {
        "id": "var_2",
        "title": "string",
        "visualApproach": "string",
        "motionConcept": "string",
        "compositionConcept": "string",
        "sceneFlow": "string"
      }
    ],
    "selectedVariationId": "var_1"
  }
}`;

  const raw = await callMultimodalLLM(config, systemPrompt, userPrompt, images);
  return extractJsonFromText<FullAnalysisResponse>(raw);
}

export async function runAIConsistencyCheck(
  config: AIModuleConfig,
  project: AnalysisProject
): Promise<ConsistencyCheckResult> {
  const systemPrompt = `You are a strict AI Video Prompt Consistency Auditor.
Check Product Consistency, Motion Consistency, Camera Consistency, and Prompt Conflicts before final prompt generation.
Respond ONLY with valid JSON in Indonesian.`;

  const userPrompt = `Audit this project state:
User Product (Source of Truth): ${JSON.stringify(project.userProduct)}
Reference Product: ${JSON.stringify(project.referenceProduct)}
Replacement Mapping: ${JSON.stringify(project.replacementMapping)}
Scenes: ${JSON.stringify(project.scenes.map(({ referenceFrameDataUrl: _omit, ...rest }) => rest))}
Output Settings: ${JSON.stringify(project.outputSettings)}

Return JSON:
{
  "overallStatus": "Valid" | "Warning" | "Conflict Detected",
  "productConsistency": { "status": "Valid" | "Warning" | "Conflict Detected", "details": "string" },
  "motionConsistency": { "status": "Valid" | "Warning" | "Conflict Detected", "details": "string" },
  "cameraConsistency": { "status": "Valid" | "Warning" | "Conflict Detected", "details": "string" },
  "promptConflict": { "status": "Valid" | "Warning" | "Conflict Detected", "details": "string" },
  "recommendations": ["string"]
}`;

  const raw = await callMultimodalLLM(config, systemPrompt, userPrompt);
  const parsed = extractJsonFromText<Omit<ConsistencyCheckResult, 'checkedAt'>>(raw);
  return {
    ...parsed,
    checkedAt: new Date().toISOString(),
  };
}

export async function generateProfessionalVideoPrompt(
  config: AIModuleConfig,
  project: AnalysisProject
): Promise<GeneratedPromptData> {
  const images: ImagePart[] = project.productPhotos.slice(0, 4).map((p, idx) => {
    const { mimeType, base64 } = parseDataUrl(p.dataUrl);
    return {
      mimeType,
      base64,
      caption: `[USER_PRODUCT_SOURCE_OF_TRUTH_${idx + 1}: ${p.label}]`,
    };
  });

  const systemPrompt = `You are an expert AI Video Prompt Engineer for affiliate product videos (Sora, Runway, Kling, Veo, Luma).
CRITICAL RULES:
1. ALL output prompt sections MUST be written in precise, unambiguous, production-grade ENGLISH.
2. Preserve 100% of the user's product visual identity from the photos (shape, proportions, colors, material, texture, logo, text, labels).
3. Respect all scene edits, locked fields, and OutputSettings (Aspect Ratio, Duration, Visual Style, Motion, Camera, Audio).
4. Never include conflicting camera or motion instructions. Never claim to have generated a video file—you are generating a video prompt.
5. Output ONLY valid JSON containing all 21 required sections.`;

  const durationText =
    project.outputSettings.durationPreset === 'custom'
      ? `${project.outputSettings.customDurationSeconds} seconds`
      : project.outputSettings.durationPreset.replace('s', ' seconds');

  const userPrompt = `Generate a complete 21-section professional AI video prompt in ENGLISH based on:
User Product: ${JSON.stringify(project.userProduct)}
User Product Real-World Dimensions (must be strictly preserved in scale, hand grip, and camera framing): ${project.userProductDimensionsInput || 'Use proportions from userProduct analysis'}
Affiliate Structure: ${JSON.stringify(project.affiliateStructure)}
Replacement Mapping (${project.replacementMapping?.mode}): ${JSON.stringify(project.replacementMapping)}
Scenes (respecting edits & locks): ${JSON.stringify(project.scenes.map(({ referenceFrameDataUrl: _omit, ...rest }) => rest))}
Motion Breakdown: ${JSON.stringify(project.motions)}
Output Settings:
- Aspect Ratio: ${project.outputSettings.aspectRatio}
- Duration: ${durationText}
- Visual Style: ${project.outputSettings.visualStyle}
- Motion Level: ${project.outputSettings.motionLevel}
- Camera Style: ${project.outputSettings.cameraStyle}
- Audio: ${project.outputSettings.audioType}
- Audio Language (Voice-over / Dialogue): ${(project.outputSettings.audioLanguage || 'Indonesia') === 'Indonesia' ? 'Indonesian (Bahasa Indonesia)' : 'English'}

Note: Keep all 21 section headers and technical video instructions in English, but in 20. AUDIO INSTRUCTIONS explicitly specify that the spoken voice-over/dialogue must be delivered in ${(project.outputSettings.audioLanguage || 'Indonesia') === 'Indonesia' ? 'Indonesian (Bahasa Indonesia)' : 'English'}.

Return JSON with exact keys:
{
  "sections": {
    "VIDEO_CONCEPT": "string",
    "PRODUCT_IDENTITY": "string",
    "PRODUCT_APPEARANCE": "string",
    "SCENE_DESCRIPTION": "string",
    "SUBJECT_DESCRIPTION": "string",
    "SUBJECT_ACTION": "string",
    "PRODUCT_INTERACTION": "string",
    "MOTION_SEQUENCE": "string",
    "CAMERA_ANGLE": "string",
    "CAMERA_MOVEMENT": "string",
    "SHOT_COMPOSITION": "string",
    "LIGHTING": "string",
    "BACKGROUND": "string",
    "VISUAL_STYLE": "string",
    "TEMPORAL_CONSISTENCY": "string",
    "PRODUCT_IDENTITY_PRESERVATION": "string",
    "SCENE_TRANSITIONS": "string",
    "VIDEO_DURATION": "string",
    "ASPECT_RATIO": "string",
    "AUDIO_INSTRUCTIONS": "string",
    "NEGATIVE_PROMPT": "string"
  }
}`;

  const raw = await callMultimodalLLM(config, systemPrompt, userPrompt, images);
  const parsed = extractJsonFromText<{ sections: Record<PromptSectionKey, string> }>(raw);

  const mainLines = PROMPT_SECTION_ORDER.filter((s) => s.key !== 'NEGATIVE_PROMPT').map(
    (s) => `${s.label}:\n${parsed.sections[s.key] || ''}`
  );

  return {
    sections: parsed.sections,
    fullPromptText: mainLines.join('\n\n'),
    negativePrompt: parsed.sections.NEGATIVE_PROMPT || '',
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Deterministic local consistency check fallback when user wants instant pre-check without spending API tokens.
 */
export function runLocalPreCheck(project: AnalysisProject): ConsistencyCheckResult {
  const recommendations: string[] = [];
  let productStatus: ConsistencyCheckResult['productConsistency'] = {
    status: 'Valid',
    details: 'Foto produk pengguna tersedia dan identitas produk terdefinisi.',
  };
  let motionStatus: ConsistencyCheckResult['motionConsistency'] = {
    status: 'Valid',
    details: 'Urutan gerakan dan adegan konsisten.',
  };
  let cameraStatus: ConsistencyCheckResult['cameraConsistency'] = {
    status: 'Valid',
    details: 'Pengaturan kamera selaras dengan adegan.',
  };
  let conflictStatus: ConsistencyCheckResult['promptConflict'] = {
    status: 'Valid',
    details: 'Tidak ditemukan konflik instruksi.',
  };

  if (project.productPhotos.length === 0) {
    productStatus = {
      status: 'Conflict Detected',
      details: 'Belum ada foto produk pengguna yang diunggah (Product Source of Truth kosong).',
    };
    recommendations.push('Unggah minimal 1 foto produk utama di menu Input Video & Produk.');
  } else if (!project.userProduct) {
    productStatus = {
      status: 'Warning',
      details: 'Analisis produk pengguna belum dijalankan.',
    };
    recommendations.push('Jalankan ANALISIS VIDEO terlebih dahulu agar AI mengenali detail produk Anda.');
  }

  if (project.scenes.length === 0) {
    motionStatus = {
      status: 'Conflict Detected',
      details: 'Belum ada timeline adegan yang tersedia.',
    };
    recommendations.push('Jalankan analisis video atau tambahkan adegan di Scene Editor.');
  }

  if (
    project.outputSettings.motionLevel === 'Static' &&
    ['Tracking', 'Dolly', 'Handheld'].includes(project.outputSettings.cameraStyle)
  ) {
    cameraStatus = {
      status: 'Warning',
      details: `Motion level "Static" berpotensi kurang selaras dengan gaya kamera "${project.outputSettings.cameraStyle}".`,
    };
    conflictStatus = {
      status: 'Warning',
      details: 'Terdapat potensi kontradiksi antara Motion Level Static dan Camera Style bergerak.',
    };
    recommendations.push(
      'Pertimbangkan mengubah Motion Level ke "Slow" atau "Natural", atau ubah Camera Style ke "Static Camera".'
    );
  }

  const statuses = [
    productStatus.status,
    motionStatus.status,
    cameraStatus.status,
    conflictStatus.status,
  ];
  const overallStatus = statuses.includes('Conflict Detected')
    ? 'Conflict Detected'
    : statuses.includes('Warning')
      ? 'Warning'
      : 'Valid';

  return {
    overallStatus,
    productConsistency: productStatus,
    motionConsistency: motionStatus,
    cameraConsistency: cameraStatus,
    promptConflict: conflictStatus,
    recommendations,
    checkedAt: new Date().toISOString(),
  };
}

export function buildLocalStructuredPrompt(project: AnalysisProject): GeneratedPromptData {
  const up = project.userProduct;
  const vis = project.visualAnalysis;
  const cam = project.cameraAnalysis;
  const rep = project.replacementMapping;
  const os: OutputSettings = project.outputSettings;
  const durationText =
    os.durationPreset === 'custom'
      ? `${os.customDurationSeconds} seconds`
      : os.durationPreset.replace('s', ' seconds');

  const sceneLines = project.scenes
    .map(
      (s) =>
        `Scene ${s.sceneNumber} (${s.startTime}s-${s.endTime}s): ${s.visualDescription}. Action: ${s.subjectAction}. Product interaction: ${s.productInteraction}. Camera: ${s.cameraAngle}, ${s.cameraMovement}. Transition: ${s.transition}.`
    )
    .join(' ');

  const motionLines = project.motions
    .map(
      (m) =>
        `[Scene ${m.sceneNumber}] From ${m.startPosition}, ${m.actionPerformed} (${m.direction}, ${m.speed}, ${m.duration}) to ${m.endPosition}; product relation: ${m.relationToProduct}; camera relation: ${m.relationToCamera}.`
    )
    .join(' ');

  const sections: Record<PromptSectionKey, string> = {
    VIDEO_CONCEPT: rep?.newVideoConceptSummary || 'Affiliate product showcase video reconstructing reference pacing with user product.',
    PRODUCT_IDENTITY: `${up?.productName || project.userProductNameInput || 'User Product'} (${up?.category || 'Consumer Product'}).`,
    PRODUCT_APPEARANCE: `Exact shape: ${up?.shape || 'match reference photo'}. Real-world dimensions & proportions: ${project.userProductDimensionsInput ? `${project.userProductDimensionsInput}; ` : ''}${up?.proportions || 'true to photo'}. Colors: ${up?.colors || 'match photo'}. Material & texture: ${up?.material || 'match photo'}, ${up?.texture || 'natural'}. Logo & labels: ${up?.logoAndText || 'preserve exact branding'}, ${up?.labels || 'preserve exact label'}.`,
    SCENE_DESCRIPTION: sceneLines || 'Clean affiliate demonstration setting.',
    SUBJECT_DESCRIPTION: 'Natural human presenter hands and torso framed cleanly without distracting elements.',
    SUBJECT_ACTION: project.scenes.map((s) => s.subjectAction).filter(Boolean).join('; ') || 'Demonstrating the product naturally.',
    PRODUCT_INTERACTION: project.scenes.map((s) => s.productInteraction).filter(Boolean).join('; ') || 'Holding and showcasing product details.',
    MOTION_SEQUENCE: motionLines || 'Smooth, natural product presentation motion.',
    CAMERA_ANGLE: cam?.cameraAngle || project.scenes[0]?.cameraAngle || 'Eye-level and 45-degree product angle.',
    CAMERA_MOVEMENT: `${os.cameraStyle} — ${cam?.cameraMovement || 'Controlled smooth movement'}.`,
    SHOT_COMPOSITION: vis?.composition || 'Balanced rule-of-thirds framing with product as focal point.',
    LIGHTING: vis?.lighting || 'Soft diffused studio and natural key lighting.',
    BACKGROUND: vis?.background || 'Clean, uncluttered lifestyle background.',
    VISUAL_STYLE: os.visualStyle,
    TEMPORAL_CONSISTENCY: 'Maintain continuous subject appearance, lighting temperature, and environment across all scene transitions.',
    PRODUCT_IDENTITY_PRESERVATION: 'Strictly preserve the exact geometry, proportions, color palette, material finish, logo, and typography of the user product from the reference product photos. Do not hallucinate extra text or alter branding.',
    SCENE_TRANSITIONS: project.scenes.map((s) => `Scene ${s.sceneNumber}: ${s.transition}`).join(' | ') || 'Smooth cut transitions.',
    VIDEO_DURATION: durationText,
    ASPECT_RATIO: os.aspectRatio,
    AUDIO_INSTRUCTIONS: `Audio mode: ${os.audioType}. Spoken audio / voice-over language: ${(os.audioLanguage || 'Indonesia') === 'Indonesia' ? 'Indonesian (Bahasa Indonesia)' : 'English'}. ${project.affiliateStructure?.selectedAudioModes.join(', ') || ''}`,
    NEGATIVE_PROMPT: 'distorted product shape, altered logo, unreadable or hallucinated text, extra fingers, morphing object, inconsistent lighting, blurry product label, reference brand watermark, sudden teleportation, low resolution, artifacts.',
  };

  const mainLines = PROMPT_SECTION_ORDER.filter((s) => s.key !== 'NEGATIVE_PROMPT').map(
    (s) => `${s.label}:\n${sections[s.key]}`
  );

  return {
    sections,
    fullPromptText: mainLines.join('\n\n'),
    negativePrompt: sections.NEGATIVE_PROMPT,
    generatedAt: new Date().toISOString(),
  };
}
