import { useEffect, useState } from 'react';
import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { parseWorkspaceBackup, type LocalWorkspaceData } from './localWorkspace';

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'];
const SIKEPO_FOLDER_NAME = 'SIKEPO - Laporan Kinerja Guru';
export const DRIVE_BACKUP_FILENAME = 'sikepo-workspace-backup.json';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface DriveAuthSnapshot {
  user: User | null;
  accessToken: string | null;
  ready: boolean;
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let isSigningIn = false;
let cachedAccessToken: string | null = null;
let currentUser: User | null = null;
let authReady = false;
let authListenerInitialized = false;

const listeners = new Set<(snap: DriveAuthSnapshot) => void>();

function getFirebaseAuth(): Auth {
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  if (!authInstance) {
    authInstance = getAuth(appInstance);
  }
  return authInstance;
}

function notifyListeners() {
  const snap: DriveAuthSnapshot = {
    user: currentUser,
    accessToken: cachedAccessToken,
    ready: authReady,
  };
  listeners.forEach((fn) => fn(snap));
}

export function initGoogleDriveAuth() {
  if (authListenerInitialized) return;
  authListenerInitialized = true;
  try {
    const auth = getFirebaseAuth();
    onAuthStateChanged(auth, (user) => {
      currentUser = user;
      authReady = true;
      if (!user) {
        cachedAccessToken = null;
      } else if (!cachedAccessToken && !isSigningIn) {
        cachedAccessToken = null;
      }
      notifyListeners();
    });
  } catch {
    authReady = true;
    notifyListeners();
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export function getDriveAuthSnapshot(): DriveAuthSnapshot {
  return {
    user: currentUser,
    accessToken: cachedAccessToken,
    ready: authReady,
  };
}

export async function signInWithGoogleDrive(): Promise<{ user: User; accessToken: string }> {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  SCOPES.forEach((scope) => provider.addScope(scope));
  provider.setCustomParameters({ prompt: 'select_account' });

  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Token akses Google Drive tidak diperoleh. Silakan coba masuk lagi.');
    }
    currentUser = result.user;
    cachedAccessToken = credential.accessToken;
    authReady = true;
    notifyListeners();
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/unauthorized-domain') {
      throw new Error(
        `Domain pratinjau (${window.location.hostname}) belum diizinkan pada proyek autentikasi Firebase (${firebaseConfig.projectId}). Tambahkan domain ini di Authorized Domains atau gunakan penyimpanan lokal & unduh cadangan JSON.`
      );
    }
    if (code === 'auth/popup-closed-by-user') {
      throw new Error('Jendela masuk Google ditutup sebelum proses selesai.');
    }
    if (code === 'auth/popup-blocked') {
      throw new Error('Pop-up masuk Google diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.');
    }
    throw err instanceof Error ? err : new Error('Gagal menghubungkan akun Google Drive.');
  } finally {
    isSigningIn = false;
  }
}

export async function signOutGoogleDrive(): Promise<void> {
  try {
    const auth = getFirebaseAuth();
    await signOut(auth);
  } finally {
    currentUser = null;
    cachedAccessToken = null;
    notifyListeners();
  }
}

export function useGoogleDriveAuth() {
  const [snap, setSnap] = useState<DriveAuthSnapshot>(() => {
    initGoogleDriveAuth();
    return getDriveAuthSnapshot();
  });

  useEffect(() => {
    initGoogleDriveAuth();
    const handleUpdate = (next: DriveAuthSnapshot) => setSnap(next);
    listeners.add(handleUpdate);
    setSnap(getDriveAuthSnapshot());
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  return {
    user: snap.user,
    accessToken: snap.accessToken,
    ready: snap.ready,
    isConnected: Boolean(snap.user && snap.accessToken),
  };
}

async function driveFetch(url: string, accessToken: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers || {}),
    },
  });

  if (res.status === 401) {
    cachedAccessToken = null;
    notifyListeners();
    throw new Error('Sesi akses Google Drive telah berakhir. Silakan klik Masuk dengan Google lagi.');
  }

  if (!res.ok) {
    let msg = `Permintaan Google Drive gagal (${res.status})`;
    try {
      const json = (await res.json()) as { error?: { message?: string } };
      if (json?.error?.message) msg = json.error.message;
    } catch {
      // ignore json parse error
    }
    throw new Error(msg);
  }

  return res;
}

export async function ensureSikepoFolder(accessToken: string): Promise<string> {
  const q = encodeURIComponent(
    `name = '${SIKEPO_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&spaces=drive`,
    accessToken
  );
  const data = (await res.json()) as { files?: { id: string; name: string }[] };
  if (data.files && data.files.length > 0) {
    return data.files[0].id;
  }

  const createRes = await driveFetch('https://www.googleapis.com/drive/v3/files', accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: SIKEPO_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  const created = (await createRes.json()) as { id: string };
  return created.id;
}

export async function listSikepoDriveFiles(accessToken: string): Promise<DriveFileItem[]> {
  const folderId = await ensureSikepoFolder(accessToken);
  const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime desc&fields=files(id,name,mimeType,size,modifiedTime,webViewLink)&pageSize=50`,
    accessToken
  );
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files || [];
}

export async function findDriveFileByName(
  accessToken: string,
  fileName: string
): Promise<{ folderId: string; existingFile: DriveFileItem | null }> {
  const folderId = await ensureSikepoFolder(accessToken);
  const escapedName = fileName.replace(/'/g, "\\'");
  const q = encodeURIComponent(
    `'${folderId}' in parents and name = '${escapedName}' and trashed = false`
  );
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType,size,modifiedTime,webViewLink)`,
    accessToken
  );
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return {
    folderId,
    existingFile: data.files && data.files.length > 0 ? data.files[0] : null,
  };
}

async function uploadMultipartBlob(
  accessToken: string,
  metadata: Record<string, unknown>,
  blob: Blob,
  mimeType: string,
  existingFileId?: string
): Promise<DriveFileItem> {
  const boundary = `sikepo_boundary_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const metaPart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
    metadata
  )}\r\n`;
  const mediaHeader = `--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`;
  const endPart = `\r\n--${boundary}--`;

  const bodyBlob = new Blob([metaPart, mediaHeader, blob, endPart]);
  const url = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink`
    : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink`;

  const res = await driveFetch(url, accessToken, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: bodyBlob,
  });

  return (await res.json()) as DriveFileItem;
}

export async function saveWorkspaceToDrive(
  accessToken: string,
  workspace: LocalWorkspaceData,
  folderId: string,
  existingFileId?: string
): Promise<DriveFileItem> {
  const jsonBlob = new Blob([JSON.stringify(workspace, null, 2)], {
    type: 'application/json',
  });
  const metadata = existingFileId
    ? { name: DRIVE_BACKUP_FILENAME, mimeType: 'application/json' }
    : {
        name: DRIVE_BACKUP_FILENAME,
        mimeType: 'application/json',
        parents: [folderId],
      };

  return uploadMultipartBlob(
    accessToken,
    metadata,
    jsonBlob,
    'application/json',
    existingFileId
  );
}

export async function uploadPdfToDrive(
  accessToken: string,
  pdfBlob: Blob,
  fileName: string,
  folderId: string,
  existingFileId?: string
): Promise<DriveFileItem> {
  const safeName = fileName.toLowerCase().endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  const metadata = existingFileId
    ? { name: safeName, mimeType: 'application/pdf' }
    : {
        name: safeName,
        mimeType: 'application/pdf',
        parents: [folderId],
      };

  return uploadMultipartBlob(
    accessToken,
    metadata,
    pdfBlob,
    'application/pdf',
    existingFileId
  );
}

export async function downloadWorkspaceFromDrive(
  accessToken: string,
  fileId: string
): Promise<LocalWorkspaceData> {
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    accessToken
  );
  const text = await res.text();
  return parseWorkspaceBackup(text);
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  await driveFetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, accessToken, {
    method: 'DELETE',
  });
}
