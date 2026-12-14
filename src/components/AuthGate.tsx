import React, { useState } from 'react';
import { BookOpenCheck, ExternalLink, FileCheck2, LogIn, Printer, ShieldCheck } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { signInWithGoogle } from '../lib/firebase';

interface AuthGateProps {
  onUseLocalMode: () => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({ onUseLocalMode }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unauthorizedHost, setUnauthorizedHost] = useState('');

  const handleGoogleLogin = async () => {
    setError('');
    setUnauthorizedHost('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.';
      if (code === 'auth/unauthorized-domain' || msg.includes('unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setUnauthorizedHost(host);
        setError(
          `Domain "${host}" belum terdaftar pada Authorized Domains di Firebase Authentication.`
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-blue-700 mb-3">
              Sistem Administrasi &amp; Kinerja Pendidik
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight mb-3 text-balance">
              SIKEPO — Laporan Kinerja Guru Terintegrasi
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-8">
              Susun, lengkapi, dan cetak 7 dokumen laporan kinerja guru mulai dari Perencanaan Pembelajaran hingga Laporan Guru Wali dalam satu ruang kerja terstruktur.
            </p>

            <div className="space-y-4 border-t border-slate-200 pt-6">
              <div className="flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    7 Modul Laporan Standar Sekolah
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Perencanaan, Pelaksanaan, Penilaian, Pengembangan Diri, Ekstrakurikuler, Wali Kelas, dan Guru Wali.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <BookOpenCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Input Fleksibel Manual &amp; Unggah Berkas
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Setiap komponen mendukung pengisian tabel/narasi langsung maupun unggah dokumen PDF dan foto kegiatan.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Printer className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Pratinjau Cover Resmi &amp; Cetak PDF A4
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Halaman sampul, kop sekolah, pengesahan kepala sekolah, dan lampiran foto tersusun otomatis siap cetak.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 text-xs text-slate-500">
            Format dokumen disesuaikan untuk kebutuhan administrasi guru &amp; supervisi kepala sekolah.
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 p-8 lg:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-base mb-1">
              <ShieldCheck className="w-5 h-5 text-blue-700" />
              <span>Masuk ke Ruang Kerja</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Masuk dengan akun Google untuk menyimpan seluruh laporan secara otomatis dan aman di cloud.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 space-y-2">
              <div>{error}</div>
              {unauthorizedHost && (
                <div className="pt-1 border-t border-red-200 text-[11px] text-red-900 space-y-1.5">
                  <div>
                    Tambahkan domain <span className="font-mono-tabular font-semibold break-all">{unauthorizedHost}</span> pada menu{' '}
                    <strong>Authentication &rarr; Settings &rarr; Authorized domains</strong> di Firebase Console, atau gunakan Mode Lokal di bawah.
                  </div>
                  {firebaseConfig.projectId && (
                    <a
                      href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold underline text-red-900 hover:text-red-700"
                    >
                      <span>Buka Pengaturan Firebase Authentication</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-3 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'Memproses...' : 'Masuk dengan Google'}</span>
            </button>

            <button
              type="button"
              onClick={onUseLocalMode}
              className="w-full flex items-center justify-center px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              Gunakan Mode Lokal (Perangkat Ini)
            </button>
          </div>

          <p className="mt-5 text-[11px] text-slate-500 leading-relaxed">
            Pada Mode Lokal, laporan disimpan di penyimpanan browser perangkat ini. Gunakan Masuk dengan Google untuk sinkronisasi cloud.
          </p>
        </div>
      </div>
    </div>
  );
};
