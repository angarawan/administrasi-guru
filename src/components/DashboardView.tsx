import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileSpreadsheet,
  FileText,
  GitBranch,
  Printer,
  Target,
} from 'lucide-react';
import {
  REPORT_META_LIST,
  type PerangkatItem,
  type PerangkatKind,
  type ReportKey,
  type ReportPeriod,
  type SikepoReportDoc,
  type TeacherProfile,
} from '../types/sikepo';

interface Props {
  profile: TeacherProfile;
  periods: ReportPeriod[];
  activePeriod: ReportPeriod;
  onSelectPeriod: (periodId: string) => void;
  onCreatePeriod: (input: Omit<ReportPeriod, 'id' | 'ownerId'>) => Promise<void>;
  reports: Partial<Record<ReportKey, SikepoReportDoc>>;
  perangkatItems: PerangkatItem[];
  onOpenReport: (key: ReportKey, preview?: boolean) => void;
  onOpenPerangkat: (kind: PerangkatKind) => void;
  onOpenProfile: () => void;
}

export const DashboardView: React.FC<Props> = ({
  profile,
  periods,
  activePeriod,
  onSelectPeriod,
  onCreatePeriod,
  reports,
  perangkatItems,
  onOpenReport,
  onOpenPerangkat,
  onOpenProfile,
}) => {
  const [showNewPeriod, setShowNewPeriod] = useState(false);
  const [tahunAjaran, setTahunAjaran] = useState('2026/2027');
  const [semester, setSemester] = useState<'Ganjil' | 'Genap'>('Ganjil');
  const [bulan, setBulan] = useState('Desember 2026');
  const [creating, setCreating] = useState(false);

  const avgCompletion = Math.round(
    REPORT_META_LIST.reduce((acc, meta) => {
      const doc = reports[meta.key];
      return acc + (doc ? doc.completionPercent : 0);
    }, 0) / REPORT_META_LIST.length
  );

  const completedCount = REPORT_META_LIST.filter(
    (m) => (reports[m.key]?.completionPercent || 0) >= 80
  ).length;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tahunAjaran.trim() || !bulan.trim()) return;
    setCreating(true);
    try {
      await onCreatePeriod({
        tahunAjaran: tahunAjaran.trim(),
        semester,
        bulan: bulan.trim(),
        label: `${semester} ${tahunAjaran.trim()} · ${bulan.trim()}`,
      });
      setShowNewPeriod(false);
    } finally {
      setCreating(false);
    }
  };

  const countPerangkat = (kind: PerangkatKind) =>
    perangkatItems.filter((item) => item.kind === kind).length;

  return (
    <div className="space-y-6">
      {/* Header & Period Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-blue-700 mb-1">
            Ringkasan Kinerja &amp; Administrasi Guru
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Selamat datang, {profile.namaGuru || 'Bapak/Ibu Guru'}
          </h2>
          <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{profile.namaSekolah || 'Sekolah belum diatur'}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.mataPelajaran || 'Mata pelajaran belum diisi'}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenProfile}
              className="text-blue-700 hover:underline font-medium"
            >
              Ubah Profil &amp; Kop Surat
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activePeriod.id}
            onChange={(e) => onSelectPeriod(e.target.value)}
            aria-label="Pilih periode laporan"
            className="px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {periods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewPeriod(!showNewPeriod)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-blue-700" />
            <span>Periode Baru</span>
          </button>
        </div>
      </div>

      {showNewPeriod && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tahun Ajaran</label>
            <input
              type="text"
              value={tahunAjaran}
              onChange={(e) => setTahunAjaran(e.target.value)}
              placeholder="2026/2027"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Semester</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value as 'Ganjil' | 'Genap')}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Bulan Pelaporan</label>
            <input
              type="text"
              value={bulan}
              onChange={(e) => setBulan(e.target.value)}
              placeholder="Desember 2026"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={creating}
              className="flex-1 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
            >
              {creating ? 'Menyimpan...' : 'Buat Periode'}
            </button>
            <button
              type="button"
              onClick={() => setShowNewPeriod(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Periode Aktif</div>
          <div className="text-base font-bold text-slate-900 mt-1">{activePeriod.label}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Rata-Rata Kelengkapan Berkas</div>
          <div className="text-2xl font-bold text-blue-700 font-mono-tabular mt-1">
            {avgCompletion}%
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Laporan Siap Cetak (&ge;80%)</div>
          <div className="text-2xl font-bold text-slate-900 font-mono-tabular mt-1">
            {completedCount} / {REPORT_META_LIST.length}
          </div>
        </div>
      </div>

      {/* Perangkat Ajar & Asesmen */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Perangkat Ajar &amp; Asesmen</h3>
          <span className="text-xs text-slate-500">
            CP, TP, ATP, Modul Ajar, LKM &amp; Penilaian terpisah
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onOpenPerangkat('cp')}
            className="text-left bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Compass className="w-5 h-5 text-blue-700" />
                <span className="text-xs font-mono-tabular text-slate-500">
                  {countPerangkat('cp')} dokumen
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">Capaian Pembelajaran (CP)</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Susun dokumen CP resmi mencakup rasional, tujuan, karakteristik, dan deskripsi per elemen.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
              <span>Buka Penyusun</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenPerangkat('tp')}
            className="text-left bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Target className="w-5 h-5 text-blue-700" />
                <span className="text-xs font-mono-tabular text-slate-500">
                  {countPerangkat('tp')} dokumen
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">Tujuan Pembelajaran (TP)</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Turunkan CP menjadi butir-butir Tujuan Pembelajaran terukur lengkap dengan kode, kompetensi, dan JP.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
              <span>Buka Penyusun</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenPerangkat('atp')}
            className="text-left bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <GitBranch className="w-5 h-5 text-blue-700" />
                <span className="text-xs font-mono-tabular text-slate-500">
                  {countPerangkat('atp')} dokumen
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">Alur Tujuan Pembelajaran (ATP)</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Petakan urutan TP lintas semester beserta alokasi waktu dan asesmen kunci dalam tabel resmi.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
              <span>Buka Penyusun</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenPerangkat('modul_ajar')}
            className="text-left bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <BookOpenCheck className="w-5 h-5 text-blue-700" />
                <span className="text-xs font-mono-tabular text-slate-500">
                  {countPerangkat('modul_ajar')} dokumen
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">Penyusun Modul Ajar</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Format Komponen I–VII lengkap dengan Kop Surat resmi, Langkah Pembelajaran, Asesmen, dan Pengesahan.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
              <span>Buka Penyusun</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenPerangkat('lkm')}
            className="text-left bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <FileSpreadsheet className="w-5 h-5 text-blue-700" />
                <span className="text-xs font-mono-tabular text-slate-500">
                  {countPerangkat('lkm')} dokumen
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">Lembar Kerja Murid (LKM)</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Susun aktivitas belajar murid, tabel pengamatan praktik, pertanyaan analisis, dan refleksi.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
              <span>Buka Penyusun</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenPerangkat('penilaian')}
            className="text-left bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-5 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <ClipboardList className="w-5 h-5 text-blue-700" />
                <span className="text-xs font-mono-tabular text-slate-500">
                  {countPerangkat('penilaian')} dokumen
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">Instrumen &amp; Rubrik Penilaian</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Susun Asesmen Awal, Rubrik Observasi Sikap, Soal Pilihan Ganda/Bloom, dan Rubrik Unjuk Kerja.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
              <span>Buka Penyusun</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </div>

      {/* Report Cards List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Daftar Modul Laporan SIKEPO
          </h3>
          <span className="text-xs text-slate-500">
            Klik modul untuk mengisi atau melihat pratinjau PDF
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {REPORT_META_LIST.map((meta) => {
            const doc = reports[meta.key];
            const pct = doc?.completionPercent || 0;
            const statusText =
              pct >= 80 ? 'Siap Cetak' : pct > 0 ? 'Dalam Proses' : 'Belum Diisi';
            const statusColor =
              pct >= 80
                ? 'text-emerald-700'
                : pct > 0
                ? 'text-amber-700'
                : 'text-slate-500';

            return (
              <div
                key={meta.key}
                className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 text-xs text-slate-500 mb-1">
                    <span className={`font-semibold inline-flex items-center gap-1 ${statusColor}`}>
                      {pct >= 80 && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{statusText}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{pct}% terisi</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{meta.title}</div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {meta.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenReport(meta.key, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Pratinjau PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenReport(meta.key, false)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Isi Laporan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
