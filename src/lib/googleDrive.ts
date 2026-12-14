import { useEffect, useState } from 'react';
import { parseWorkspaceBackup, type LocalWorkspaceData } from './localWorkspace';

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'];
const SIKEPO_FOLDER_NAME = 'SIKEPO - Laporan Kinerja Guru';
export const DRIVE_BACKUP_FILENAME = 'sikepo-workspace-backup.json';
const DEFAULT_GOOGLE_CLIENT_ID =
  '1000034283605-jp2jr5rb1lnp2kla473vmo7n06s89lfn.apps.googleusercontent.com';

interface GisTokenResponse {
  access_token?: string;
  expires_in?: number | string;
  scope?: string;
  token_type?: string;
  error?: string;
  error_description?: string;
}

interface GisError {
  type?: string;
  message?: string;
}

interface GisTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string; hint?: string }) => void;
}

interface GoogleOAuth2Namespace {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    callback: (response: GisTokenResponse) => void;
    error_callback?: (error: GisError) => void;
  }) => GisTokenClient;
  revoke: (accessToken: string, done?: () => void) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: GoogleOAuth2Namespace;
      };
    };
  }
}

export interface DriveUser {
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface DriveAuthSnapshot {
  user: DriveUser | null;
  accessToken: string | null;
  ready: boolean;
}

let cachedAccessToken: string | null = null;
let tokenExpiresAt = 0;
let currentUser: DriveUser | null = null;
let authReady = false;
let gisLoadPromise: Promise<GoogleOAuth2Namespace> | null = null;

const listeners = new Set<(snap: DriveAuthSnapshot) => void>();

function getGoogleClientId(): string {
  const customId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim();
  return customId || DEFAULT_GOOGLE_CLIENT_ID;
}

function notifyListeners() {
  const snap: DriveAuthSnapshot = {
    user: currentUser,
    accessToken: getAccessToken(),
    ready: authReady,
  };
  listeners.forEach((fn) => fn(snap));
}

function loadGoogleIdentityServices(): Promise<GoogleOAuth2Namespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In hanya tersedia di browser.'));
  }

  const existing = window.google?.accounts?.oauth2;
  if (existing) {
    return Promise.resolve(existing);
  }

  if (gisLoadPromise) {
    return gisLoadPromise;
  }

  gisLoadPromise = new Promise<GoogleOAuth2Namespace>((resolve, reject) => {
    const startTime = Date.now();
    const checkReady = () => {
      const oauth2 = window.google?.accounts?.oauth2;
      if (oauth2) {
        resolve(oauth2);
        return true;
      }
      if (Date.now() - startTime > 10000) {
        gisLoadPromise = null;
        reject(
          new Error(
            'Layanan masuk Google tidak dapat dimuat. Pastikan koneksi internet aktif dan pemblokir skrip tidak memblokir accounts.google.com.'
          )
        );
        return true;
      }
      return false;
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src^="https://accounts.google.com/gsi/client"]'
    );

    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        gisLoadPromise = null;
        reject(
          new Error(
            'Gagal memuat layanan Google Sign-In. Periksa koneksi internet Anda lalu coba lagi.'
          )
        );
      };
      document.head.appendChild(script);
    }

    const timer = window.setInterval(() => {
      if (checkReady()) {
        window.clearInterval(timer);
      }
    }, 80);
  });

  return gisLoadPromise;
}

async function fetchDriveUserProfile(accessToken: string): Promise<DriveUser> {
  try {
    const res = await fetch(
      'https://www.googleapis.com/drive/v3/about?fields=user(displayName,emailAddress,photoLink)',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    if (!res.ok) {
      return {
        displayName: 'Pengguna Google',
        email: 'Google Drive Terhubung',
        photoURL: null,
      };
    }
    const data = (await res.json()) as {
      user?: {
        displayName?: string;
        emailAddress?: string;
        photoLink?: string;
      };
    };
    return {
      displayName: data.user?.displayName || null,
      email: data.user?.emailAddress || 'Google Drive Terhubung',
      photoURL: data.user?.photoLink || null,
    };
  } catch {
    return {
      displayName: 'Pengguna Google',
      email: 'Google Drive Terhubung',
      photoURL: null,
    };
  }
}

export function initGoogleDriveAuth() {
  if (!authReady) {
    authReady = true;
    notifyListeners();
  }
}

export function getAccessToken(): string | null {
  if (!cachedAccessToken) return null;
  if (tokenExpiresAt > 0 && Date.now() >= tokenExpiresAt) {
    cachedAccessToken = null;
    tokenExpiresAt = 0;
    return null;
  }
  return cachedAccessToken;
}

export function getDriveAuthSnapshot(): DriveAuthSnapshot {
  return {
    user: currentUser,
    accessToken: getAccessToken(),
    ready: authReady,
  };
}

export async function signInWithGoogleDrive(): Promise<{ user: DriveUser; accessToken: string }> {
  const oauth2 = await loadGoogleIdentityServices();
  const clientId = getGoogleClientId();

  const tokenResponse = await new Promise<GisTokenResponse>((resolve, reject) => {
    let settled = false;
    const finishResolve = (res: GisTokenResponse) => {
      if (settled) return;
      settled = true;
      resolve(res);
    };
    const finishReject = (err: Error) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    try {
      const tokenClient = oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPES.join(' '),
        callback: (response) => {
          if (response.error) {
            if (response.error === 'access_denied') {
              finishReject(
                new Error('Akses Google Drive dibatalkan. Silakan izinkan akses agar cadangan dapat disimpan.')
              );
              return;
            }
            finishReject(
              new Error(
                response.error_description ||
                  `Gagal masuk dengan Google (${response.error}). Pastikan domain "${window.location.hostname}" terdaftar pada Authorized JavaScript origins di Google Cloud Console.`
              )
            );
            return;
          }
          if (!response.access_token) {
            finishReject(
              new Error('Token akses Google Drive tidak diperoleh. Silakan coba masuk lagi.')
            );
            return;
          }
          finishResolve(response);
        },
        error_callback: (error) => {
          if (error.type === 'popup_closed') {
            finishReject(new Error('Jendela masuk Google ditutup sebelum proses selesai.'));
            return;
          }
          if (error.type === 'popup_failed_to_open') {
            finishReject(
              new Error('Pop-up masuk Google diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.')
            );
            return;
          }
          finishReject(
            new Error(
              error.message ||
                `Gagal membuka otorisasi Google untuk domain "${window.location.hostname}".`
            )
          );
        },
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      finishReject(
        err instanceof Error ? err : new Error('Gagal memulai autentikasi Google Drive.')
      );
    }
  });

  const accessToken = tokenResponse.access_token!;
  const expiresInSec = Number(tokenResponse.expires_in || 3500);
  cachedAccessToken = accessToken;
  tokenExpiresAt = Date.now() + Math.max(60, expiresInSec - 60) * 1000;

  const user = await fetchDriveUserProfile(accessToken);
  currentUser = user;
  authReady = true;
  notifyListeners();

  return { user, accessToken };
}

export async function signOutGoogleDrive(): Promise<void> {
  const tokenToRevoke = cachedAccessToken;
  cachedAccessToken = null;
  tokenExpiresAt = 0;
  currentUser = null;
  notifyListeners();

  if (tokenToRevoke && window.google?.accounts?.oauth2?.revoke) {
    await new Promise<void>((resolve) => {
      try {
        window.google!.accounts!.oauth2!.revoke(tokenToRevoke, () => resolve());
      } catch {
        resolve();
      }
    });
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
    tokenExpiresAt = 0;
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
