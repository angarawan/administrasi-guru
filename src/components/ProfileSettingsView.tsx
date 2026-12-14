import React, { useState } from 'react';
import { Save } from 'lucide-react';
import type { TeacherProfile } from '../types/sikepo';

interface Props {
  profile: TeacherProfile;
  onSave: (next: TeacherProfile) => Promise<void>;
}

export const ProfileSettingsView: React.FC<Props> = ({ profile, onSave }) => {
  const [form, setForm] = useState<TeacherProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await onSave(form);
      setSavedMsg('Profil guru dan sekolah berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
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
      </div>
    </form>
  );
};
