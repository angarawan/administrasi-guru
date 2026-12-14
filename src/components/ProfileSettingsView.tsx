import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Cloud,
  Download,
  ExternalLink,
  HardDrive,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { formatBytes } from '../lib/attachmentStore';
import {
  deleteDriveFile,
  downloadWorkspaceFromDrive,
  DRIVE_BACKUP_FILENAME,
  findDriveFileByName,
  listSikepoDriveFiles,
  saveWorkspaceToDrive,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  useGoogleDriveAuth,
  type DriveFileItem,
} from '../lib/googleDrive';
import {
  loadLocalData,
  parseWorkspaceBackup,
  type LocalWorkspaceData,
} from '../lib/localWorkspace';
import type { TeacherProfile } from '../types/sikepo';
import { DriveConfirmModal } from './DriveConfirmModal';
import { GoogleSignInButton } from './GoogleSignInButton';

interface Props {
  profile: TeacherProfile;
  onSave: (next: TeacherProfile) => Promise<void>;
  onRestoreWorkspace: (data: LocalWorkspaceData) => void;
}

type PendingDriveAction =
  | { kind: 'overwrite_backup'; folderId: string; file: DriveFileItem }
  | { kind: 'restore_backup'; file: DriveFileItem }
  | { kind: 'delete_file'; file: DriveFileItem };

export const ProfileSettingsView: React.FC<Props> = ({
  profile,
  onSave,
  onRestoreWorkspace,
}) => {
  const driveAuth = useGoogleDriveAuth();
  const [form, setForm] = useState<TeacherProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [backupMsg, setBackupMsg] = useState('');
  const [backupError, setBackupError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveMsg, setDriveMsg] = useState('');
  const [driveError, setDriveError] = useState('');
  const [pendingAction, setPendingAction] = useState<PendingDriveAction | null>(null);

  const refreshDriveFiles = useCallback(async (token: string) => {
    setDriveBusy(true);
    setDriveError('');
    try {
      const files = await listSikepoDriveFiles(token);
      setDriveFiles(files);
    } catch (err) {
      setDriveError(
        err instanceof Error ? err.message : 'Gagal memuat daftar file di Google Drive.'
      );
    } finally {
      setDriveBusy(false);
    }
  }, []);

  useEffect(() => {
    if (driveAuth.isConnected && driveAuth.accessToken) {
      refreshDriveFiles(driveAuth.accessToken);
    } else {
      setDriveFiles([]);
    }
  }, [driveAuth.isConnected, driveAuth.accessToken, refreshDriveFiles]);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await onSave(form);
      setSavedMsg('Profil guru dan sekolah berhasil disimpan di penyimpanan lokal perangkat.');
    } catch (err) {
      setSavedMsg(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadBackup = () => {
    setBackupMsg('');
    setBackupError('');
    try {
      const workspace = loadLocalData();
      const json = JSON.stringify(workspace, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `cadangan-sikepo-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupMsg('File cadangan data SIKEPO (.json) berhasil diunduh.');
    } catch {
      setBackupError('Gagal membuat file cadangan data lokal.');
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupMsg('');
    setBackupError('');
    try {
      const text = await file.text();
      const restored = parseWorkspaceBackup(text);
      onRestoreWorkspace(restored);
      setForm(restored.profile);
      setBackupMsg('Data cadangan berhasil dipulihkan ke penyimpanan lokal perangkat.');
    } catch (err) {
      setBackupError(
        err instanceof Error ? err.message : 'File cadangan tidak dapat dibaca.'
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDriveSignIn = async () => {
    setDriveBusy(true);
    setDriveMsg('');
    setDriveError('');
    try {
      const { accessToken } = await signInWithGoogleDrive();
      setDriveMsg('Akun Google Drive berhasil terhubung.');
      await refreshDriveFiles(accessToken);
    } catch (err) {
      setDriveError(
        err instanceof Error ? err.message : 'Gagal menghubungkan akun Google Drive.'
      );
    } finally {
      setDriveBusy(false);
    }
  };

  const handleBackupToDriveClick = async () => {
    if (!driveAuth.accessToken) return;
    setDriveBusy(true);
    setDriveMsg('');
    setDriveError('');
    try {
      const { folderId, existingFile } = await findDriveFileByName(
        driveAuth.accessToken,
        DRIVE_BACKUP_FILENAME
      );
      if (existingFile) {
        setDriveBusy(false);
        setPendingAction({ kind: 'overwrite_backup', folderId, file: existingFile });
        return;
      }
      const workspace = loadLocalData();
      await saveWorkspaceToDrive(driveAuth.accessToken, workspace, folderId);
      setDriveMsg(
        `Cadangan data berhasil disimpan ke folder "SIKEPO - Laporan Kinerja Guru" di Google Drive.`
      );
      await refreshDriveFiles(driveAuth.accessToken);
    } catch (err) {
      setDriveError(
        err instanceof Error ? err.message : 'Gagal menyimpan cadangan ke Google Drive.'
      );
      setDriveBusy(false);
    }
  };

  const handleConfirmPendingAction = async () => {
    if (!pendingAction || !driveAuth.accessToken) return;
    const token = driveAuth.accessToken;
    setDriveBusy(true);
    setDriveMsg('');
    setDriveError('');
    try {
      if (pendingAction.kind === 'overwrite_backup') {
        const workspace = loadLocalData();
        await saveWorkspaceToDrive(
          token,
          workspace,
          pendingAction.folderId,
          pendingAction.file.id
        );
        setDriveMsg('Cadangan data di Google Drive berhasil diperbarui.');
        await refreshDriveFiles(token);
      } else if (pendingAction.kind === 'restore_backup') {
        const restored = await downloadWorkspaceFromDrive(token, pendingAction.file.id);
        onRestoreWorkspace(restored);
        setForm(restored.profile);
        setDriveMsg(`Data berhasil dipulihkan dari "${pendingAction.file.name}".`);
      } else if (pendingAction.kind === 'delete_file') {
        await deleteDriveFile(token, pendingAction.file.id);
        setDriveMsg(`File "${pendingAction.file.name}" berhasil dihapus dari Google Drive.`);
        await refreshDriveFiles(token);
      }
      setPendingAction(null);
    } catch (err) {
      setDriveError(
        err instanceof Error ? err.message : 'Gagal memproses operasi Google Drive.'
      );
      setPendingAction(null);
    } finally {
      setDriveBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Pengaturan Identitas Guru &amp; Sekolah
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Data ini mengisi sampul laporan SIKEPO dan kolom pengesahan (Kepala Sekolah &amp; Guru) pada Modul Ajar, LKM, dan Penilaian.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Lengkap &amp; Gelar Guru
            </label>
            <input
              type="text"
              required
              value={form.namaGuru}
              onChange={(e) => setForm({ ...form, namaGuru: e.target.value })}
              placeholder="Contoh: I Ketut Agus Nova Anggarawan, S.Pd."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              NIP / NIPPPK / NUPTK
            </label>
            <input
              type="text"
              value={form.nip}
              onChange={(e) => setForm({ ...form, nip: e.target.value })}
              placeholder="Contoh: NIPPPK. 19881115 202221 1 012"
              className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mata Pelajaran Utama
            </label>
            <input
              type="text"
              value={form.mataPelajaran}
              onChange={(e) => setForm({ ...form, mataPelajaran: e.target.value })}
              placeholder="Contoh: Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Fase / Kelas Ampuan Default
            </label>
            <input
              type="text"
              value={form.faseKelas}
              onChange={(e) => setForm({ ...form, faseKelas: e.target.value })}
              placeholder="Contoh: F / XI"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Sekolah / Satuan Pendidikan
            </label>
            <input
              type="text"
              required
              value={form.namaSekolah}
              onChange={(e) => setForm({ ...form, namaSekolah: e.target.value })}
              placeholder="Contoh: SMA Negeri 1 Tejakula"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">NPSN</label>
            <input
              type="text"
              value={form.npsn}
              onChange={(e) => setForm({ ...form, npsn: e.target.value })}
              placeholder="50100282"
              className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Sekolah
            </label>
            <input
              type="text"
              value={form.alamatSekolah}
              onChange={(e) => setForm({ ...form, alamatSekolah: e.target.value })}
              placeholder="Jalan Singaraja-Amlapura, Tejakula, Buleleng"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kota / Kec. (untuk tanggal pengesahan)
            </label>
            <input
              type="text"
              value={form.kota}
              onChange={(e) => setForm({ ...form, kota: e.target.value })}
              placeholder="Tejakula"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Kepala Sekolah
            </label>
            <input
              type="text"
              value={form.namaKepalaSekolah}
              onChange={(e) => setForm({ ...form, namaKepalaSekolah: e.target.value })}
              placeholder="Contoh: Nyoman Sukrada, S.Pd., M.Pd."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              NIP Kepala Sekolah
            </label>
            <input
              type="text"
              value={form.nipKepalaSekolah}
              onChange={(e) => setForm({ ...form, nipKepalaSekolah: e.target.value })}
              placeholder="Contoh: 19680105 199103 1 020"
              className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg bg-white"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5 space-y-2">
          <div className="text-xs font-semibold text-slate-700">
            Kop Sekolah Resmi Perangkat Ajar &amp; Asesmen (Format Tetap)
          </div>
          <p className="text-xs text-slate-500">
            Kop Sekolah telah disamakan dengan format contoh resmi dan dikunci agar konsisten saat dicetak ke PDF.
          </p>
          <div className="border border-slate-200 rounded-lg p-3 bg-white">
            <img
              src="/assets/kop-sekolah-resmi.png"
              alt="Kop Sekolah Resmi SMA Negeri 1 Tejakula"
              className="w-full h-auto block"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="text-xs text-emerald-700 font-medium">{savedMsg}</div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan Profil'}</span>
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <HardDrive className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Penyimpanan Lokal &amp; Cadangan Data
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Seluruh laporan, perangkat ajar, dan lampiran PDF/Excel/foto tersimpan langsung di perangkat Anda tanpa perlu masuk akun atau koneksi cloud. Gunakan fitur cadangan di bawah ini bila ingin memindahkan data teks laporan ke perangkat lain.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Cadangan Data (.json)</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap">
            <Upload className="w-4 h-4" />
            <span>Pulihkan dari File (.json)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleRestoreFile}
              className="hidden"
            />
          </label>
        </div>

        {backupMsg && (
          <div className="text-xs font-medium text-emerald-700">{backupMsg}</div>
        )}
        {backupError && (
          <div className="text-xs font-medium text-rose-700">{backupError}</div>
        )}
      </div>

      {/* Penyimpanan & Sinkronisasi Google Drive */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <Cloud className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Penyimpanan &amp; Cadangan Google Drive
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Simpan cadangan seluruh laporan, perangkat ajar, dan file PDF langsung ke folder khusus <span className="font-medium text-slate-700">SIKEPO - Laporan Kinerja Guru</span> di Google Drive Anda agar aman dan mudah diakses dari perangkat lain.
              </p>
            </div>
          </div>

          {driveAuth.isConnected && (
            <button
              type="button"
              onClick={() => signOutGoogleDrive()}
              disabled={driveBusy}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap self-start"
            >
              Putuskan Akun
            </button>
          )}
        </div>

        {!driveAuth.isConnected ? (
          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-600">
              {driveAuth.user
                ? `Terakhir terhubung sebagai ${driveAuth.user.email}. Masuk kembali untuk memperbarui akses Google Drive.`
                : 'Hubungkan akun Google Anda untuk menyimpan cadangan data dan PDF ke Google Drive.'}
            </div>
            <GoogleSignInButton
              onClick={handleDriveSignIn}
              disabled={driveBusy}
              label={driveBusy ? 'Menghubungkan...' : 'Sign in with Google'}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border border-blue-200 bg-blue-50/60 rounded-lg px-4 py-3">
              <div className="text-xs">
                <span className="text-slate-600">Terhubung sebagai </span>
                <span className="font-semibold text-slate-900">{driveAuth.user?.email}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleBackupToDriveClick}
                  disabled={driveBusy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{driveBusy ? 'Memproses...' : 'Simpan Cadangan ke Google Drive'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    driveAuth.accessToken && refreshDriveFiles(driveAuth.accessToken)
                  }
                  disabled={driveBusy}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Muat Ulang</span>
                </button>
              </div>
            </div>

            {driveFiles.length > 0 ? (
              <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
                {driveFiles.map((file) => {
                  const isBackupJson =
                    file.mimeType === 'application/json' ||
                    file.name.toLowerCase().endsWith('.json');
                  const sizeNum = Number(file.size || 0);
                  return (
                    <div
                      key={file.id}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {file.name}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                          {sizeNum > 0 && (
                            <span className="font-mono-tabular">{formatBytes(sizeNum)}</span>
                          )}
                          {file.modifiedTime && (
                            <span>
                              Diperbarui:{' '}
                              {new Date(file.modifiedTime).toLocaleString('id-ID', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {isBackupJson && (
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({ kind: 'restore_backup', file })
                            }
                            disabled={driveBusy}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Pulihkan</span>
                          </button>
                        )}
                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-md transition-colors whitespace-nowrap"
                          >
                            <span>Buka</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setPendingAction({ kind: 'delete_file', file })}
                          disabled={driveBusy}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-white hover:bg-red-50 border border-red-200 rounded-md transition-colors whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg p-4 text-center">
                Belum ada file cadangan atau PDF di folder SIKEPO Google Drive Anda.
              </div>
            )}
          </div>
        )}

        {driveMsg && <div className="text-xs font-medium text-emerald-700">{driveMsg}</div>}
        {driveError && (
          <div className="text-xs font-medium text-rose-700 leading-relaxed">{driveError}</div>
        )}
      </div>

      <DriveConfirmModal
        open={Boolean(pendingAction)}
        busy={driveBusy}
        danger={pendingAction?.kind === 'delete_file'}
        title={
          pendingAction?.kind === 'overwrite_backup'
            ? 'Perbarui Cadangan di Google Drive?'
            : pendingAction?.kind === 'restore_backup'
            ? 'Pulihkan Data dari Google Drive?'
            : 'Hapus File dari Google Drive?'
        }
        description={
          pendingAction?.kind === 'overwrite_backup'
            ? `File "${pendingAction.file.name}" sudah ada di Google Drive. Mengunggah cadangan baru akan menggantikan isi file cadangan sebelumnya.`
            : pendingAction?.kind === 'restore_backup'
            ? `Data laporan, profil, dan perangkat ajar lokal saat ini akan digantikan dengan isi dari "${pendingAction.file.name}".`
            : pendingAction?.kind === 'delete_file'
            ? `File "${pendingAction.file.name}" akan dihapus permanen dari folder SIKEPO di Google Drive Anda.`
            : ''
        }
        confirmLabel={
          pendingAction?.kind === 'delete_file'
            ? 'Ya, Hapus File'
            : pendingAction?.kind === 'restore_backup'
            ? 'Ya, Pulihkan Data'
            : 'Ya, Perbarui Cadangan'
        }
        onCancel={() => setPendingAction(null)}
        onConfirm={handleConfirmPendingAction}
      />
    </div>
  );
};
