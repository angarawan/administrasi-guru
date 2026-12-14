import type { AttachmentRef } from '../types/sikepo';

const DB_NAME = 'sikepo_attachments_db';
const STORE_NAME = 'files';
const DB_VERSION = 1;

// In-memory fallback so previews and PDF export keep working even when browser disk/IndexedDB is full
const memoryStore = new Map<string, Blob>();
let dbPromise: Promise<IDBDatabase | null> | null = null;
let idbDisabled = false;

function openAttachmentDb(): Promise<IDBDatabase | null> {
  if (idbDisabled || typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        try {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        } catch {
          // ignore upgrade errors; handled in onerror/onsuccess
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        db.onclose = () => {
          dbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () => {
        idbDisabled = true;
        dbPromise = null;
        resolve(null);
      };
      request.onblocked = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      idbDisabled = true;
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

async function compressImageIfNeeded(file: File): Promise<{ blob: Blob; mimeType: string }> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return { blob: file, mimeType: file.type || 'application/octet-stream' };
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1280;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ blob: file, mimeType: file.type });
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve({ blob: result, mimeType: 'image/jpeg' });
          } else {
            resolve({ blob: file, mimeType: file.type });
          }
        },
        'image/jpeg',
        0.8
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ blob: file, mimeType: file.type });
    };
    img.src = objectUrl;
  });
}

export async function saveUploadedFile(
  file: File,
  caption = ''
): Promise<{ ref: AttachmentRef; previewUrl: string; persistedToDisk: boolean }> {
  const attachmentId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const { blob, mimeType } = await compressImageIfNeeded(file);

  // Always keep in memory first so preview and PDF export work immediately
  memoryStore.set(attachmentId, blob);

  let persistedToDisk = false;
  try {
    const db = await openAttachmentDb();
    if (db) {
      persistedToDisk = await new Promise<boolean>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(blob, attachmentId);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }
  } catch {
    persistedToDisk = false;
  }

  const previewUrl = URL.createObjectURL(blob);
  const ref: AttachmentRef = {
    attachmentId,
    fileName: file.name.slice(0, 120),
    mimeType,
    sizeBytes: blob.size,
    externalUrl: '',
    caption: caption.slice(0, 200),
    uploadedAt: new Date().toISOString(),
  };

  return { ref, previewUrl, persistedToDisk };
}

export async function getAttachmentBlob(attachmentId: string): Promise<Blob | null> {
  if (!attachmentId) return null;

  const memBlob = memoryStore.get(attachmentId);
  if (memBlob) return memBlob;

  try {
    const db = await openAttachmentDb();
    if (!db) return null;

    const blob = await new Promise<Blob | undefined>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(attachmentId);
        req.onsuccess = () => resolve(req.result as Blob | undefined);
        req.onerror = () => resolve(undefined);
      } catch {
        resolve(undefined);
      }
    });

    if (blob) {
      memoryStore.set(attachmentId, blob);
    }
    return blob || null;
  } catch {
    return null;
  }
}

export async function getAttachmentPreviewUrl(attachmentId: string): Promise<string | null> {
  try {
    const blob = await getAttachmentBlob(attachmentId);
    if (!blob) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function deleteAttachmentBlob(attachmentId: string): Promise<void> {
  if (!attachmentId) return;
  memoryStore.delete(attachmentId);
  try {
    const db = await openAttachmentDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(attachmentId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {
    // ignore cleanup failure
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
