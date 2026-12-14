import type { AttachmentRef } from '../types/sikepo';

const DB_NAME = 'sikepo_attachments_db';
const STORE_NAME = 'files';
const DB_VERSION = 1;

function openAttachmentDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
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
): Promise<{ ref: AttachmentRef; previewUrl: string }> {
  const attachmentId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const { blob, mimeType } = await compressImageIfNeeded(file);

  const db = await openAttachmentDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, attachmentId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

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

  return { ref, previewUrl };
}

export async function getAttachmentBlob(attachmentId: string): Promise<Blob | null> {
  if (!attachmentId) return null;
  try {
    const db = await openAttachmentDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(attachmentId);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    return blob || null;
  } catch {
    return null;
  }
}

export async function getAttachmentPreviewUrl(attachmentId: string): Promise<string | null> {
  const blob = await getAttachmentBlob(attachmentId);
  if (!blob) return null;
  return URL.createObjectURL(blob);
}

export async function deleteAttachmentBlob(attachmentId: string): Promise<void> {
  if (!attachmentId) return;
  try {
    const db = await openAttachmentDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(attachmentId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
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
