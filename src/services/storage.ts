import type { AnalysisProject, APISettings } from '../types/studio';
import { DEFAULT_API_SETTINGS } from '../utils/defaults';

const DB_NAME = 'ai_affiliate_studio_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_VIDEOS = 'videos';
const API_SETTINGS_KEY = 'ai_affiliate_studio_api_settings_v1';
const ACTIVE_PROJECT_KEY = 'ai_affiliate_studio_active_project_id_v1';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_VIDEOS)) {
        db.createObjectStore(STORE_VIDEOS);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Gagal membuka IndexedDB'));
  });
}

export async function listProjects(): Promise<AnalysisProject[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as AnalysisProject[]) || [];
      items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveProject(project: AnalysisProject): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    const store = tx.objectStore(STORE_PROJECTS);
    const updated: AnalysisProject = {
      ...project,
      updatedAt: new Date().toISOString(),
    };
    store.put(updated);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan proyek ke IndexedDB'));
  });
}

export async function deleteProject(projectId: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_PROJECTS, STORE_VIDEOS], 'readwrite');
    tx.objectStore(STORE_PROJECTS).delete(projectId);
    tx.objectStore(STORE_VIDEOS).delete(projectId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Gagal menghapus proyek'));
  });
}

export async function saveProjectVideoBlob(projectId: string, file: Blob): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_VIDEOS, 'readwrite');
    tx.objectStore(STORE_VIDEOS).put(file, projectId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan file video ke IndexedDB'));
  });
}

export async function getProjectVideoBlob(projectId: string): Promise<Blob | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_VIDEOS, 'readonly');
    const req = tx.objectStore(STORE_VIDEOS).get(projectId);
    req.onsuccess = () => resolve((req.result as Blob) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteProjectVideoBlob(projectId: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_VIDEOS, 'readwrite');
    tx.objectStore(STORE_VIDEOS).delete(projectId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function loadAPISettings(): APISettings {
  try {
    const raw = localStorage.getItem(API_SETTINGS_KEY);
    if (!raw) return structuredClone(DEFAULT_API_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<APISettings>;
    return {
      analyzer: { ...DEFAULT_API_SETTINGS.analyzer, ...(parsed.analyzer || {}) },
      promptGenerator: { ...DEFAULT_API_SETTINGS.promptGenerator, ...(parsed.promptGenerator || {}) },
      frameSampleCount: parsed.frameSampleCount ?? DEFAULT_API_SETTINGS.frameSampleCount,
    };
  } catch {
    return structuredClone(DEFAULT_API_SETTINGS);
  }
}

export function saveAPISettings(settings: APISettings): void {
  localStorage.setItem(API_SETTINGS_KEY, JSON.stringify(settings));
}

export function getActiveProjectId(): string | null {
  return localStorage.getItem(ACTIVE_PROJECT_KEY);
}

export function setActiveProjectId(id: string): void {
  localStorage.setItem(ACTIVE_PROJECT_KEY, id);
}
