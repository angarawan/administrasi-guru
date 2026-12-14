import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CheckSquare,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  bloomToLevelLabel,
  computeNilaiAkhirRow,
  computeRataRataRow,
  computeStatusSoal,
  computeTafsiranDayaBeda,
  computeTafsiranKesukaran,
  createDefaultTelaahRows,
  createPenilaianSamplePayload,
  normalizePenilaianPayload,
  resizeTelaahRows,
  TELAAH_ASPECTS,
} from '../../lib/penilaianPreset';
import type {
  AnalisisButirRow,
  CoverData,
  DaftarNilaiRow,
  KisiKisiRow,
  PenilaianPayload,
  ReportPeriod,
  SoalFormatifItem,
  TeacherProfile,
} from '../../types/sikepo';
import { FileUploadBox, HybridField } from '../HybridField';
import { PhotoGalleryField } from '../PhotoGalleryField';
import { ReportCoverForm } from '../ReportCoverForm';

interface Props {
  cover: CoverData;
  onCoverChange: (next: CoverData) => void;
  payload: PenilaianPayload;
  onChange: (next: PenilaianPayload) => void;
  profile: TeacherProfile;
  period: ReportPeriod;
}

type PenilaianSectionTab =
  | 'identitas'
  | 'kisi'
  | 'telaah'
  | 'soal'
  | 'analisis'
  | 'nilai'
  | 'rtl'
  | 'foto'
  | 'semua';

const newId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

const parseNullableNum = (raw: string): number | null => {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
};

export const Module3Penilaian: React.FC<Props> = ({
  cover,
  onCoverChange,
  payload,
  onChange,
  profile,
  period,
}) => {
  const [activeTab, setActiveTab] = useState<PenilaianSectionTab>('identitas');
  const [soalSubMode, setSoalSubMode] = useState<'structured' | 'hybrid'>(() =>
    (payload.soalFormatifItems?.length || 0) > 0 || !payload.instrumenSoal?.attachment
      ? 'structured'
      : 'hybrid'
  );
  const [newSiswaKelas, setNewSiswaKelas] = useState('XI 1');
  const [filterKelasNilai, setFilterKelasNilai] = useState('SEMUA');

  const normalized = useMemo(
    () => normalizePenilaianPayload(payload, profile, period),
    [payload, profile, period]
  );

  const ident = normalized.identitasPenilaian!;
  const telaah = normalized.telaahSoal!;
  const soalItems = normalized.soalFormatifItems || [];
  const rtl4f = normalized.rencanaTindakLanjut4F!;

  const updateIdentitas = (patch: Partial<typeof ident>) => {
    onChange({
      ...normalized,
      identitasPenilaian: { ...ident, ...patch },
    });
  };

  const updateTelaah = (patch: Partial<typeof telaah>) => {
    onChange({
      ...normalized,
      telaahSoal: { ...telaah, ...patch },
    });
  };

  const updateRtl4f = (patch: Partial<typeof rtl4f>) => {
    onChange({
      ...normalized,
      rencanaTindakLanjut4F: { ...rtl4f, ...patch },
    });
  };

  const handleLoadSampleFormat = () => {
    const sample = createPenilaianSamplePayload(profile, period);
    onChange(sample);
    onCoverChange({
      ...cover,
      coverMode: 'auto',
      judulLaporan: 'LAPORAN PENILAIAN FORMATIF',
      subJudul: `${profile.mataPelajaran || 'PJOK'} · ${sample.identitasPenilaian?.materiPokok || 'Permainan Bulutangkis'}`,
      kelasRombel: cover.kelasRombel || 'XI',
    });
    setSoalSubMode('structured');
  };

  // --- KISI-KISI ---
  const addKisi = () => {
    const nextNo = String(normalized.kisiKisiRows.length + 1);
    const row: KisiKisiRow = {
      id: newId('kk'),
      nomorSoal: nextNo,
      capaianPembelajaran: ident.capaianPembelajaran || '',
      tujuanPembelajaran: '',
      materiPokok: ident.materiPokok || '',
      indikatorSoal: '',
      levelBloom: 'C2',
      levelKognitifLabel: 'L1 (C2)',
      tingkatKesukaran: 'Sedang',
      bentukSoal: ident.bentukSoal || 'Pilihan Ganda',
    };
    onChange({ ...normalized, kisiKisiRows: [...normalized.kisiKisiRows, row] });
  };

  // --- TELAAH SOAL ---
  const handleTelaahCountChange = (nextCountRaw: number) => {
    const nextCount = Math.max(1, Math.min(50, nextCountRaw || 1));
    updateTelaah({
      jumlahSoal: nextCount,
      rows: resizeTelaahRows(telaah.rows, nextCount),
    });
  };

  const handleToggleTelaahCell = (aspectId: string, qIndex: number) => {
    const nextRows = telaah.rows.map((r) => {
      if (r.aspectId !== aspectId) return r;
      const nextVals = [...r.values];
      const cur = nextVals[qIndex] || '';
      nextVals[qIndex] = cur === '' ? '√' : cur === '√' ? 'X' : '';
      return { ...r, values: nextVals };
    });
    updateTelaah({ rows: nextRows });
  };

  const handleSetTelaahBloom = (qIndex: number, val: string) => {
    const nextRows = telaah.rows.map((r) => {
      if (r.aspectId !== 'A5') return r;
      const nextVals = [...r.values];
      nextVals[qIndex] = val;
      return { ...r, values: nextVals };
    });
    updateTelaah({ rows: nextRows });
  };

  const handleCheckAllTelaah = () => {
    const blooms = normalized.kisiKisiRows.map((r) => r.levelBloom);
    updateTelaah({
      rows: createDefaultTelaahRows(telaah.jumlahSoal, true, blooms),
    });
  };

  const handleSyncBloomFromKisi = () => {
    const blooms = normalized.kisiKisiRows.map((r) => r.levelBloom);
    const targetCount = Math.max(telaah.jumlahSoal, normalized.kisiKisiRows.length || 1);
    const resized = resizeTelaahRows(telaah.rows, targetCount).map((r) => {
      if (r.aspectId !== 'A5') return r;
      return {
        ...r,
        values: r.values.map((v, idx) => blooms[idx] || v || 'C2'),
      };
    });
    updateTelaah({
      jumlahSoal: targetCount,
      rows: resized,
    });
  };

  // --- SOAL FORMATIF ---
  const addSoalFormatif = () => {
    const item: SoalFormatifItem = {
      id: newId('sf'),
      nomorSoal: String(soalItems.length + 1),
      pertanyaan: '',
      pilihanA: '',
      pilihanB: '',
      pilihanC: '',
      pilihanD: '',
      pilihanE: '',
      kunciJawaban: 'A',
    };
    onChange({ ...normalized, soalFormatifItems: [...soalItems, item] });
  };

  const updateSoalItem = (id: string, patch: Partial<SoalFormatifItem>) => {
    onChange({
      ...normalized,
      soalFormatifItems: soalItems.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  // --- ANALISIS BUTIR ---
  const addAnalisis = () => {
    const row: AnalisisButirRow = {
      id: newId('ab'),
      nomorSoal: String(normalized.analisisKuantitatifRows.length + 1),
      tingkatKesukaranIndeks: '0.70',
      tingkatKesukaranTafsiran: 'Soal Sedang',
      dayaBedaIndeks: '0.41',
      dayaBedaTafsiran: 'Daya Beda Baik',
      statusSoal: 'Soal Baik',
      validitas: 'Valid',
      reliabilitas: '0.78',
      dayaPembeda: 'Daya Beda Baik (0.41)',
      indeksKesukaran: 'Soal Sedang (0.70)',
      keputusan: 'Dipakai',
    };
    onChange({
      ...normalized,
      analisisKuantitatifRows: [...normalized.analisisKuantitatifRows, row],
    });
  };

  const handleAutoComputeAnalisis = () => {
    onChange({
      ...normalized,
      analisisKuantitatifRows: normalized.analisisKuantitatifRows.map((r) => {
        const tkIdx = r.tingkatKesukaranIndeks ?? r.indeksKesukaran ?? '0.70';
        const dbIdx = r.dayaBedaIndeks ?? r.dayaPembeda ?? '0.40';
        const tkTaf = computeTafsiranKesukaran(tkIdx);
        const dbTaf = computeTafsiranDayaBeda(dbIdx);
        const { statusSoal, keputusan } = computeStatusSoal(tkIdx, dbIdx);
        return {
          ...r,
          tingkatKesukaranIndeks: tkIdx,
          tingkatKesukaranTafsiran: tkTaf,
          dayaBedaIndeks: dbIdx,
          dayaBedaTafsiran: dbTaf,
          statusSoal,
          keputusan,
          dayaPembeda: `${dbTaf} (${dbIdx})`,
          indeksKesukaran: `${tkTaf} (${tkIdx})`,
        };
      }),
    });
  };

  // --- DAFTAR NILAI ---
  const addNilai = () => {
    const row: DaftarNilaiRow = {
      id: newId('dn'),
      namaSiswa: '',
      kelas: newSiswaKelas.trim() || profile.faseKelas || 'XI 1',
      prtk1: null,
      for1: null,
      prtk2: null,
      for2: null,
      prtk3: null,
      for3: null,
      prtk4: null,
      for4: null,
      prtk5: null,
      for5: null,
      rataRataNilai: 0,
      sts: null,
      sas: null,
      nilai: 0,
      kktpTarget: 75,
      catatan: '',
    };
    onChange({ ...normalized, daftarNilaiRows: [...normalized.daftarNilaiRows, row] });
  };

  const updateNilaiRow = (id: string, patch: Partial<DaftarNilaiRow>) => {
    onChange({
      ...normalized,
      daftarNilaiRows: normalized.daftarNilaiRows.map((r) => {
        if (r.id !== id) return r;
        const merged = { ...r, ...patch };
        // Auto-recompute rataRataNilai & nilai when Prtk/For/STS/SAS edited
        const scoreKeysChanged =
          'prtk1' in patch ||
          'for1' in patch ||
          'prtk2' in patch ||
          'for2' in patch ||
          'prtk3' in patch ||
          'for3' in patch ||
          'prtk4' in patch ||
          'for4' in patch ||
          'prtk5' in patch ||
          'for5' in patch;
        if (scoreKeysChanged) {
          merged.rataRataNilai = computeRataRataRow(merged);
        }
        if (scoreKeysChanged || 'sts' in patch || 'sas' in patch || 'rataRataNilai' in patch) {
          merged.nilai = computeNilaiAkhirRow(merged);
        }
        return merged;
      }),
    });
  };

  const handleRecalculateAllNilai = () => {
    onChange({
      ...normalized,
      daftarNilaiRows: normalized.daftarNilaiRows.map((r) => {
        const rata = computeRataRataRow(r);
        const withRata = { ...r, rataRataNilai: rata };
        const akhir = computeNilaiAkhirRow(withRata);
        return {
          ...withRata,
          nilai: akhir,
          catatan: akhir >= (r.kktpTarget || 75) ? 'Tuntas' : 'Remedial',
        };
      }),
    });
  };

  const distinctKelas = useMemo(() => {
    const list: string[] = [];
    normalized.daftarNilaiRows.forEach((r) => {
      const k = (r.kelas || 'Umum').trim();
      if (!list.includes(k)) list.push(k);
    });
    return list;
  }, [normalized.daftarNilaiRows]);

  const visibleNilaiRows = useMemo(() => {
    if (filterKelasNilai === 'SEMUA') return normalized.daftarNilaiRows;
    return normalized.daftarNilaiRows.filter((r) => (r.kelas || 'Umum').trim() === filterKelasNilai);
  }, [normalized.daftarNilaiRows, filterKelasNilai]);

  const avgNilai =
    visibleNilaiRows.length > 0
      ? (
          visibleNilaiRows.reduce(
            (s, r) => s + (Number(r.nilai ?? r.rataRataNilai) || 0),
            0
          ) / visibleNilaiRows.length
        ).toFixed(1)
      : '0.0';

  const tuntasCount = visibleNilaiRows.filter(
    (r) => (Number(r.nilai ?? r.rataRataNilai) || 0) >= (Number(r.kktpTarget) || 75)
  ).length;

  const show = (tab: Exclude<PenilaianSectionTab, 'semua'>) =>
    activeTab === 'semua' || activeTab === tab;

  const sectionTabs: Array<{ id: PenilaianSectionTab; label: string }> = [
    { id: 'identitas', label: 'Identitas & Cover' },
    { id: 'kisi', label: `1. Kisi-Kisi (${normalized.kisiKisiRows.length})` },
    { id: 'telaah', label: '2. Telaah Soal' },
    { id: 'soal', label: `3. Soal (${soalItems.length})` },
    { id: 'analisis', label: `4. Analisis (${normalized.analisisKuantitatifRows.length})` },
    { id: 'nilai', label: `5. Daftar Nilai (${normalized.daftarNilaiRows.length})` },
    { id: 'rtl', label: '6. RTL (4F)' },
    { id: 'foto', label: `7. Dokumentasi (${normalized.dokumentasiFoto.length})` },
    { id: 'semua', label: 'Lihat Semua' },
  ];

  const groupedAspects = useMemo(() => {
    const groups: Array<{ section: string; items: typeof TELAAH_ASPECTS }> = [
      { section: 'A. MATERI', items: TELAAH_ASPECTS.filter((a) => a.section === 'A. MATERI') },
      {
        section: 'B. KONSTRUKSI',
        items: TELAAH_ASPECTS.filter((a) => a.section === 'B. KONSTRUKSI'),
      },
      { section: 'C. BAHASA', items: TELAAH_ASPECTS.filter((a) => a.section === 'C. BAHASA') },
    ];
    return groups;
  }, []);

  return (
    <div className="space-y-5">
      {/* Header Preset & Navigasi 7 Komponen Formatif */}
      <div className="border border-slate-200 rounded-xl bg-white p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Struktur Laporan Penilaian Formatif (7 Komponen Resmi)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mengikuti format Daftar Isi resmi: Kisi-Kisi, Lembar Telaah PG, Soal Formatif, Analisis Butir Soal, Daftar Nilai (TP 1–5), Rencana Tindak Lanjut 4F, dan Dokumentasi.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSampleFormat}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap self-start"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Muat Contoh Format PDF (PJOK Bulutangkis)</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
          {sectionTabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* BAGIAN 0: IDENTITAS & COVER */}
      {show('identitas') && (
        <div className="space-y-5">
          <ReportCoverForm cover={cover} onChange={onCoverChange} profile={profile} period={period} />

          <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Identitas Dokumen Penilaian Formatif
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Data ini digunakan otomatis pada kepala tabel Kisi-Kisi, Soal Formatif, Analisis Butir Soal, Daftar Nilai, dan Rencana Tindak Lanjut.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nama Tes</label>
                <input
                  type="text"
                  value={ident.judulTes}
                  onChange={(e) => updateIdentitas({ judulTes: e.target.value })}
                  placeholder="Penilaian Formatif"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Materi Pokok</label>
                <input
                  type="text"
                  value={ident.materiPokok}
                  onChange={(e) => updateIdentitas({ materiPokok: e.target.value })}
                  placeholder="Contoh: Permainan Bulutangkis"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kelas / Semester
                </label>
                <input
                  type="text"
                  value={ident.kelasSemester}
                  onChange={(e) => updateIdentitas({ kelasSemester: e.target.value })}
                  placeholder="XI / Ganjil"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Bentuk Soal</label>
                <input
                  type="text"
                  value={ident.bentukSoal}
                  onChange={(e) => updateIdentitas({ bentukSoal: e.target.value })}
                  placeholder="Pilihan Ganda"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Jumlah Soal</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={ident.jumlahSoal}
                  onChange={(e) => updateIdentitas({ jumlahSoal: Number(e.target.value) || 25 })}
                  className="w-full px-3 py-2 text-xs font-mono-tabular border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Label Kolom TP pada Daftar Nilai
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {ident.tpLabels.map((lbl, idx) => (
                    <input
                      key={idx}
                      type="text"
                      value={lbl}
                      onChange={(e) => {
                        const next = [...ident.tpLabels] as [string, string, string, string, string];
                        next[idx] = e.target.value;
                        updateIdentitas({ tpLabels: next });
                      }}
                      className="px-1.5 py-2 text-[11px] border border-slate-300 rounded bg-white text-center font-medium"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Capaian Pembelajaran (CP) Acuan
              </label>
              <textarea
                rows={3}
                value={ident.capaianPembelajaran}
                onChange={(e) => updateIdentitas({ capaianPembelajaran: e.target.value })}
                placeholder="Pada akhir fase F, peserta didik dapat menganalisis dan mempraktikkan..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 leading-relaxed"
              />
            </div>
          </div>
        </div>
      )}

      {/* BAGIAN 1: KISI-KISI FORMATIF */}
      {show('kisi') && (
        <div className="border border-slate-200 rounded-xl bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                1. Kisi-Kisi Soal Formatif
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Format kolom: No, Capaian Pembelajaran (CP), Tujuan Pembelajaran (TP), Materi Pokok, Level Kognitif (L1–L3 / C1–C6), Kategori Soal, Indikator Soal, dan No Soal.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start shrink-0">
              <button
                type="button"
                onClick={() => onChange({ ...normalized, kisiKisiMode: 'manual' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  normalized.kisiKisiMode === 'manual'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Isi Tabel
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...normalized, kisiKisiMode: 'upload' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  normalized.kisiKisiMode === 'upload'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Upload Berkas
              </button>
            </div>
          </div>

          {normalized.kisiKisiMode === 'upload' ? (
            <FileUploadBox
              attachment={normalized.kisiKisiAttachment}
              onChange={(kisiKisiAttachment) => onChange({ ...normalized, kisiKisiAttachment })}
              accept=".pdf,.xlsx,.xls,.csv,.doc,.docx,image/*"
              hint="Unggah berkas Kisi-Kisi Soal Formatif (PDF, Excel, Word, atau Gambar)."
            />
          ) : (
            <div className="space-y-3">
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <tr>
                      <th className="py-2.5 px-2.5 font-semibold w-12">No</th>
                      <th className="py-2.5 px-2.5 font-semibold min-w-[180px]">
                        Tujuan Pembelajaran (TP)
                      </th>
                      <th className="py-2.5 px-2.5 font-semibold min-w-[140px]">Materi Pokok</th>
                      <th className="py-2.5 px-2.5 font-semibold w-32">Level Kognitif</th>
                      <th className="py-2.5 px-2.5 font-semibold w-28">Kategori Soal</th>
                      <th className="py-2.5 px-2.5 font-semibold min-w-[220px]">Indikator Soal</th>
                      <th className="py-2.5 px-2.5 font-semibold w-16">No Soal</th>
                      <th className="py-2.5 px-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {normalized.kisiKisiRows.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-6 text-center text-slate-500">
                          Belum ada baris kisi-kisi soal. Klik &ldquo;Tambah Butir Kisi-Kisi&rdquo; atau muat contoh format PDF.
                        </td>
                      </tr>
                    ) : (
                      normalized.kisiKisiRows.map((row, idx) => (
                        <tr key={row.id} className="align-top">
                          <td className="p-2 font-mono-tabular text-slate-500 pt-3">{idx + 1}</td>
                          <td className="p-2">
                            <textarea
                              rows={2}
                              value={row.tujuanPembelajaran}
                              onChange={(e) =>
                                onChange({
                                  ...normalized,
                                  kisiKisiRows: normalized.kisiKisiRows.map((r) =>
                                    r.id === row.id
                                      ? { ...r, tujuanPembelajaran: e.target.value }
                                      : r
                                  ),
                                })
                              }
                              placeholder="Menganalisis dan mempraktikkan..."
                              className="w-full px-2 py-1.5 border border-slate-300 rounded resize-y"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.materiPokok || ''}
                              onChange={(e) =>
                                onChange({
                                  ...normalized,
                                  kisiKisiRows: normalized.kisiKisiRows.map((r) =>
                                    r.id === row.id ? { ...r, materiPokok: e.target.value } : r
                                  ),
                                })
                              }
                              placeholder="Pegangan Raket..."
                              className="w-full px-2 py-1.5 border border-slate-300 rounded"
                            />
                          </td>
                          <td className="p-2">
                            <select
                              value={row.levelBloom}
                              onChange={(e) => {
                                const bloom = e.target.value as KisiKisiRow['levelBloom'];
                                onChange({
                                  ...normalized,
                                  kisiKisiRows: normalized.kisiKisiRows.map((r) =>
                                    r.id === row.id
                                      ? {
                                          ...r,
                                          levelBloom: bloom,
                                          levelKognitifLabel: bloomToLevelLabel(bloom),
                                        }
                                      : r
                                  ),
                                });
                              }}
                              className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white font-mono-tabular"
                            >
                              <option value="C1">L1 (C1)</option>
                              <option value="C2">L1 (C2)</option>
                              <option value="C3">L2 (C3)</option>
                              <option value="C4">L3 (C4)</option>
                              <option value="C5">L3 (C5)</option>
                              <option value="C6">L3 (C6)</option>
                            </select>
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.bentukSoal}
                              onChange={(e) =>
                                onChange({
                                  ...normalized,
                                  kisiKisiRows: normalized.kisiKisiRows.map((r) =>
                                    r.id === row.id ? { ...r, bentukSoal: e.target.value } : r
                                  ),
                                })
                              }
                              className="w-full px-2 py-1.5 border border-slate-300 rounded"
                            />
                          </td>
                          <td className="p-2">
                            <textarea
                              rows={2}
                              value={row.indikatorSoal}
                              onChange={(e) =>
                                onChange({
                                  ...normalized,
                                  kisiKisiRows: normalized.kisiKisiRows.map((r) =>
                                    r.id === row.id ? { ...r, indikatorSoal: e.target.value } : r
                                  ),
                                })
                              }
                              placeholder="Disajikan situasi..., peserta didik dapat..."
                              className="w-full px-2 py-1.5 border border-slate-300 rounded resize-y"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.nomorSoal}
                              onChange={(e) =>
                                onChange({
                                  ...normalized,
                                  kisiKisiRows: normalized.kisiKisiRows.map((r) =>
                                    r.id === row.id ? { ...r, nomorSoal: e.target.value } : r
                                  ),
                                })
                              }
                              className="w-14 px-2 py-1.5 border border-slate-300 rounded font-mono-tabular text-center"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...normalized,
                                  kisiKisiRows: normalized.kisiKisiRows.filter(
                                    (r) => r.id !== row.id
                                  ),
                                })
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                              title="Hapus baris"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={addKisi}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Butir Kisi-Kisi</span>
                </button>
                {normalized.kisiKisiRows.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSyncBloomFromKisi}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Sinkronkan Level C1–C6 ke Lembar Telaah</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* BAGIAN 2: LEMBAR TELAAH SOAL PILIHAN GANDA / ANALISIS KUALITATIF */}
      {show('telaah') && (
        <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                2. Lembar Telaah Soal Pilihan Ganda (Analisis Kualitatif)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Menilai 19 aspek Materi, Konstruksi, dan Bahasa untuk setiap nomor soal beserta klasifikasi C1–C6.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start shrink-0">
              <button
                type="button"
                onClick={() => updateTelaah({ mode: 'manual' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  telaah.mode === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Isi Matriks
              </button>
              <button
                type="button"
                onClick={() => updateTelaah({ mode: 'upload' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  telaah.mode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Upload Berkas
              </button>
            </div>
          </div>

          {telaah.mode === 'upload' ? (
            <FileUploadBox
              attachment={telaah.attachment}
              onChange={(attachment) => updateTelaah({ attachment })}
              accept=".pdf,.xlsx,.xls,.doc,.docx,image/*"
              hint="Unggah Lembar Telaah Soal / Analisis Kualitatif (PDF, Excel, Word, atau Gambar)."
            />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Mata Pelajaran
                  </label>
                  <input
                    type="text"
                    value={telaah.mataPelajaran || ''}
                    onChange={(e) => updateTelaah({ mataPelajaran: e.target.value })}
                    placeholder={profile.mataPelajaran || 'PJOK'}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Jumlah Kolom Soal (1–50)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={telaah.jumlahSoal}
                    onChange={(e) => handleTelaahCountChange(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Penyusun Soal
                  </label>
                  <input
                    type="text"
                    value={telaah.penyusunSoal}
                    onChange={(e) => updateTelaah({ penyusunSoal: e.target.value })}
                    placeholder={profile.namaGuru}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Penelaah
                  </label>
                  <input
                    type="text"
                    value={telaah.penelaah}
                    onChange={(e) => updateTelaah({ penelaah: e.target.value })}
                    placeholder="Nama rekan sejawat penelaah"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] text-slate-600">
                  Klik sel nomor soal untuk mengganti status: <strong>√</strong> (Sesuai),{' '}
                  <strong>X</strong> (Tidak Sesuai), atau kosong.
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCheckAllTelaah}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>Tandai Semua Sesuai (√)</span>
                  </button>
                  {normalized.kisiKisiRows.length > 0 && (
                    <button
                      type="button"
                      onClick={handleSyncBloomFromKisi}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Sinkron Klasifikasi dari Kisi-Kisi</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-300 rounded-lg">
                <table className="w-full text-[11px] border-collapse">
                  <thead className="bg-slate-100 text-slate-800">
                    <tr>
                      <th
                        rowSpan={2}
                        className="border border-slate-300 px-2.5 py-2 text-left min-w-[280px] sticky left-0 bg-slate-100 z-10"
                      >
                        Aspek yang ditelaah
                      </th>
                      <th
                        colSpan={telaah.jumlahSoal}
                        className="border border-slate-300 px-2 py-1.5 text-center font-semibold"
                      >
                        Nomor Soal *)
                      </th>
                    </tr>
                    <tr>
                      {Array.from({ length: telaah.jumlahSoal }, (_, i) => (
                        <th
                          key={i}
                          className="border border-slate-300 px-1 py-1 text-center font-mono-tabular min-w-[34px]"
                        >
                          {i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {groupedAspects.map((grp) => (
                      <React.Fragment key={grp.section}>
                        <tr className="bg-slate-50 font-bold text-slate-900">
                          <td
                            colSpan={telaah.jumlahSoal + 1}
                            className="border border-slate-300 px-2.5 py-1.5"
                          >
                            {grp.section}
                          </td>
                        </tr>
                        {grp.items.map((asp) => {
                          const rowObj = telaah.rows.find((r) => r.aspectId === asp.id);
                          const vals = rowObj?.values || [];
                          return (
                            <tr key={asp.id} className="hover:bg-slate-50/70">
                              <td className="border border-slate-300 px-2.5 py-1.5 text-slate-800 sticky left-0 bg-white">
                                {asp.label}
                              </td>
                              {Array.from({ length: telaah.jumlahSoal }, (_, qIdx) => {
                                const val = vals[qIdx] || (asp.isClassification ? 'C2' : '');
                                if (asp.isClassification) {
                                  return (
                                    <td key={qIdx} className="border border-slate-300 p-0.5 text-center">
                                      <select
                                        value={val}
                                        onChange={(e) => handleSetTelaahBloom(qIdx, e.target.value)}
                                        className="w-full text-[10px] font-mono-tabular font-semibold bg-white border-0 py-1 text-center focus:outline-none"
                                      >
                                        {['C1', 'C2', 'C3', 'C4', 'C5', 'C6'].map((lvl) => (
                                          <option key={lvl} value={lvl}>
                                            {lvl}
                                          </option>
                                        ))}
                                      </select>
                                    </td>
                                  );
                                }
                                return (
                                  <td key={qIdx} className="border border-slate-300 p-0 text-center">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleTelaahCell(asp.id, qIdx)}
                                      className={`w-full h-7 text-xs font-semibold transition-colors ${
                                        val === '√'
                                          ? 'text-emerald-700 hover:bg-emerald-50'
                                          : val === 'X'
                                            ? 'text-red-600 bg-red-50 hover:bg-red-100'
                                            : 'text-slate-400 hover:bg-slate-100'
                                      }`}
                                    >
                                      {val || '·'}
                                    </button>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BAGIAN 3: SOAL FORMATIF */}
      {show('soal') && (
        <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                3. Soal Formatif (Pilihan Ganda A–E &amp; Kunci Jawaban)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Susun butir soal pilihan ganda lengkap opsi A–E dan kunci jawaban sesuai format PDF, atau unggah berkas soal.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start shrink-0">
              <button
                type="button"
                onClick={() => setSoalSubMode('structured')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  soalSubMode === 'structured'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Butir Soal (A–E)
              </button>
              <button
                type="button"
                onClick={() => setSoalSubMode('hybrid')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  soalSubMode === 'hybrid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Teks / Upload Berkas
              </button>
            </div>
          </div>

          {soalSubMode === 'hybrid' ? (
            <HybridField
              label="Naskah Soal atau Lampiran Berkas"
              description="Gunakan mode ini apabila Anda ingin menempelkan naskah uraian/teks bebas atau mengunggah file PDF/Word soal."
              value={normalized.instrumenSoal}
              onChange={(instrumenSoal) => onChange({ ...normalized, instrumenSoal })}
              placeholder="Tuliskan naskah soal, pedoman penskoran, atau catatan instrumen..."
            />
          ) : (
            <div className="space-y-4">
              {soalItems.length === 0 ? (
                <div className="border border-dashed border-slate-300 rounded-lg p-6 text-center text-xs text-slate-500">
                  Belum ada butir Soal Formatif. Klik &ldquo;Tambah Butir Soal&rdquo; atau klik tombol muat contoh format PDF di atas.
                </div>
              ) : (
                <div className="space-y-3">
                  {soalItems.map((item) => (
                    <div
                      key={item.id}
                      className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">No. Soal:</span>
                          <input
                            type="text"
                            value={item.nomorSoal}
                            onChange={(e) => updateSoalItem(item.id, { nomorSoal: e.target.value })}
                            className="w-14 px-2 py-1 text-xs font-mono-tabular border border-slate-300 rounded bg-white text-center"
                          />
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                            <span>Kunci Jawaban:</span>
                            <select
                              value={item.kunciJawaban}
                              onChange={(e) =>
                                updateSoalItem(item.id, {
                                  kunciJawaban: e.target.value as SoalFormatifItem['kunciJawaban'],
                                })
                              }
                              className="px-2 py-1 text-xs font-bold border border-slate-300 rounded bg-white"
                            >
                              {(['A', 'B', 'C', 'D', 'E'] as const).map((k) => (
                                <option key={k} value={k}>
                                  {k}
                                </option>
                              ))}
                            </select>
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...normalized,
                                soalFormatifItems: soalItems.filter((s) => s.id !== item.id),
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                            title="Hapus soal"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={item.pertanyaan}
                        onChange={(e) => updateSoalItem(item.id, { pertanyaan: e.target.value })}
                        placeholder="Tuliskan pokok pertanyaan..."
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {(['A', 'B', 'C', 'D', 'E'] as const).map((opt) => {
                          const key = `pilihan${opt}` as keyof SoalFormatifItem;
                          return (
                            <div key={opt} className="flex items-center gap-2">
                              <span className="w-5 text-xs font-bold text-slate-700 shrink-0">
                                {opt}.
                              </span>
                              <input
                                type="text"
                                value={String(item[key] || '')}
                                onChange={(e) =>
                                  updateSoalItem(item.id, { [key]: e.target.value })
                                }
                                placeholder={`Opsi ${opt}`}
                                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={addSoalFormatif}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Butir Soal</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* BAGIAN 4: ANALISIS BUTIR SOAL (ANALISIS KUANTITATIF) */}
      {show('analisis') && (
        <div className="border border-slate-200 rounded-xl bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                4. Analisis Butir Soal (Analisis Kuantitatif Hasil)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tabel 2-tingkat sesuai format PDF: Tingkat Kesukaran (Indeks &amp; Tafsiran), Daya Beda (Indeks &amp; Tafsiran), dan Status Soal.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start shrink-0">
              <button
                type="button"
                onClick={() => onChange({ ...normalized, analisisKuantitatifMode: 'manual' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  normalized.analisisKuantitatifMode === 'manual'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Isi Tabel
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...normalized, analisisKuantitatifMode: 'upload' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  normalized.analisisKuantitatifMode === 'upload'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Upload Berkas
              </button>
            </div>
          </div>

          {normalized.analisisKuantitatifMode === 'upload' ? (
            <FileUploadBox
              attachment={normalized.analisisKuantitatifAttachment}
              onChange={(analisisKuantitatifAttachment) =>
                onChange({ ...normalized, analisisKuantitatifAttachment })
              }
              accept=".pdf,.xlsx,.xls,.csv,image/*"
              hint="Unggah file hasil analisis kuantitatif butir soal (Excel/PDF/Gambar)."
            />
          ) : (
            <div className="space-y-3">
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th rowSpan={2} className="border-b border-r border-slate-200 py-2 px-2.5 text-center w-16">
                        No Soal
                      </th>
                      <th colSpan={2} className="border-b border-r border-slate-200 py-1.5 px-2.5 text-center">
                        Tingkat Kesukaran
                      </th>
                      <th colSpan={2} className="border-b border-r border-slate-200 py-1.5 px-2.5 text-center">
                        Daya Beda
                      </th>
                      <th rowSpan={2} className="border-b border-r border-slate-200 py-2 px-2.5 text-center">
                        Status Soal
                      </th>
                      <th rowSpan={2} className="border-b border-slate-200 py-2 px-2 w-10"></th>
                    </tr>
                    <tr>
                      <th className="border-b border-r border-slate-200 py-1.5 px-2.5 font-semibold w-24">
                        Indeks
                      </th>
                      <th className="border-b border-r border-slate-200 py-1.5 px-2.5 font-semibold">
                        Tafsiran
                      </th>
                      <th className="border-b border-r border-slate-200 py-1.5 px-2.5 font-semibold w-24">
                        Indeks
                      </th>
                      <th className="border-b border-r border-slate-200 py-1.5 px-2.5 font-semibold">
                        Tafsiran
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {normalized.analisisKuantitatifRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-slate-500">
                          Belum ada data analisis kuantitatif butir soal.
                        </td>
                      </tr>
                    ) : (
                      normalized.analisisKuantitatifRows.map((row) => {
                        const tkIndeks = row.tingkatKesukaranIndeks ?? row.indeksKesukaran ?? '';
                        const tkTafsiran = row.tingkatKesukaranTafsiran ?? 'Soal Sedang';
                        const dbIndeks = row.dayaBedaIndeks ?? row.dayaPembeda ?? '';
                        const dbTafsiran = row.dayaBedaTafsiran ?? 'Daya Beda Baik';
                        const status =
                          row.statusSoal ??
                          (row.keputusan === 'Dipakai'
                            ? 'Soal Baik'
                            : row.keputusan === 'Dibuang'
                              ? 'Soal Ditolak'
                              : 'Soal Diperbaiki');

                        return (
                          <tr key={row.id}>
                            <td className="p-2">
                              <input
                                type="text"
                                value={row.nomorSoal}
                                onChange={(e) =>
                                  onChange({
                                    ...normalized,
                                    analisisKuantitatifRows: normalized.analisisKuantitatifRows.map(
                                      (r) =>
                                        r.id === row.id ? { ...r, nomorSoal: e.target.value } : r
                                    ),
                                  })
                                }
                                className="w-12 mx-auto block px-1.5 py-1 border border-slate-300 rounded font-mono-tabular text-center"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={tkIndeks}
                                onChange={(e) =>
                                  onChange({
                                    ...normalized,
                                    analisisKuantitatifRows: normalized.analisisKuantitatifRows.map(
                                      (r) =>
                                        r.id === row.id
                                          ? {
                                              ...r,
                                              tingkatKesukaranIndeks: e.target.value,
                                              indeksKesukaran: e.target.value,
                                            }
                                          : r
                                    ),
                                  })
                                }
                                placeholder="0.75"
                                className="w-20 px-2 py-1 border border-slate-300 rounded font-mono-tabular text-center"
                              />
                            </td>
                            <td className="p-2">
                              <select
                                value={tkTafsiran}
                                onChange={(e) =>
                                  onChange({
                                    ...normalized,
                                    analisisKuantitatifRows: normalized.analisisKuantitatifRows.map(
                                      (r) =>
                                        r.id === row.id
                                          ? { ...r, tingkatKesukaranTafsiran: e.target.value }
                                          : r
                                    ),
                                  })
                                }
                                className="w-full min-w-[115px] px-2 py-1 border border-slate-300 rounded bg-white"
                              >
                                <option value="Soal Mudah">Soal Mudah</option>
                                <option value="Soal Sedang">Soal Sedang</option>
                                <option value="Soal Sukar">Soal Sukar</option>
                              </select>
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={dbIndeks}
                                onChange={(e) =>
                                  onChange({
                                    ...normalized,
                                    analisisKuantitatifRows: normalized.analisisKuantitatifRows.map(
                                      (r) =>
                                        r.id === row.id
                                          ? {
                                              ...r,
                                              dayaBedaIndeks: e.target.value,
                                              dayaPembeda: e.target.value,
                                            }
                                          : r
                                    ),
                                  })
                                }
                                placeholder="0.41"
                                className="w-20 px-2 py-1 border border-slate-300 rounded font-mono-tabular text-center"
                              />
                            </td>
                            <td className="p-2">
                              <select
                                value={dbTafsiran}
                                onChange={(e) =>
                                  onChange({
                                    ...normalized,
                                    analisisKuantitatifRows: normalized.analisisKuantitatifRows.map(
                                      (r) =>
                                        r.id === row.id
                                          ? { ...r, dayaBedaTafsiran: e.target.value }
                                          : r
                                    ),
                                  })
                                }
                                className="w-full min-w-[165px] px-2 py-1 border border-slate-300 rounded bg-white"
                              >
                                <option value="Daya Beda Baik">Daya Beda Baik</option>
                                <option value="Daya Beda Sedang">Daya Beda Sedang</option>
                                <option value="Tidak Dapat Membedakan">
                                  Tidak Dapat Membedakan
                                </option>
                              </select>
                            </td>
                            <td className="p-2">
                              <select
                                value={status}
                                onChange={(e) => {
                                  const nextStatus = e.target.value;
                                  const keputusan: AnalisisButirRow['keputusan'] =
                                    nextStatus === 'Soal Baik'
                                      ? 'Dipakai'
                                      : nextStatus === 'Soal Ditolak'
                                        ? 'Dibuang'
                                        : 'Revisi';
                                  onChange({
                                    ...normalized,
                                    analisisKuantitatifRows: normalized.analisisKuantitatifRows.map(
                                      (r) =>
                                        r.id === row.id
                                          ? { ...r, statusSoal: nextStatus, keputusan }
                                          : r
                                    ),
                                  });
                                }}
                                className="w-full min-w-[160px] px-2 py-1 border border-slate-300 rounded bg-white font-medium"
                              >
                                <option value="Soal Baik">Soal Baik</option>
                                <option value="Soal Diterima & Perbaiki">
                                  Soal Diterima &amp; Perbaiki
                                </option>
                                <option value="Soal Diperbaiki">Soal Diperbaiki</option>
                                <option value="Soal Ditolak">Soal Ditolak</option>
                              </select>
                            </td>
                            <td className="p-2 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  onChange({
                                    ...normalized,
                                    analisisKuantitatifRows: normalized.analisisKuantitatifRows.filter(
                                      (r) => r.id !== row.id
                                    ),
                                  })
                                }
                                className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={addAnalisis}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Analisis Butir</span>
                </button>
                {normalized.analisisKuantitatifRows.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAutoComputeAnalisis}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>Hitung Tafsiran &amp; Status dari Indeks</span>
                  </button>
                )}
              </div>

              <textarea
                rows={2}
                value={normalized.analisisKuantitatifSummary}
                onChange={(e) =>
                  onChange({ ...normalized, analisisKuantitatifSummary: e.target.value })
                }
                placeholder="Ringkasan kesimpulan hasil analisis kuantitatif butir soal (jumlah Soal Baik, Perlu Perbaikan, dan Ditolak)..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
          )}
        </div>
      )}

      {/* BAGIAN 5: DAFTAR NILAI PESERTA DIDIK (TP. 1 - TP. 5, PRTK & FOR, STS, SAS, NILAI AKHIR) */}
      {show('nilai') && (
        <div className="border border-slate-200 rounded-xl bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                5. Daftar Nilai Peserta Didik (Per Kelas — TP. 1 s.d. TP. 5)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Rekap nilai Praktik (Prtk) dan Formatif (For) per TP, Rata-rata Nilai, STS, SAS, serta Nilai Akhir. Saat dicetak, setiap kelas ditampilkan pada lembar tabel terpisah seperti contoh PDF.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start shrink-0">
              <button
                type="button"
                onClick={() => onChange({ ...normalized, daftarNilaiMode: 'manual' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  normalized.daftarNilaiMode === 'manual'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Isi Tabel
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...normalized, daftarNilaiMode: 'upload' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  normalized.daftarNilaiMode === 'upload'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Upload Berkas
              </button>
            </div>
          </div>

          {normalized.daftarNilaiMode === 'upload' ? (
            <FileUploadBox
              attachment={normalized.daftarNilaiAttachment}
              onChange={(daftarNilaiAttachment) =>
                onChange({ ...normalized, daftarNilaiAttachment })
              }
              accept=".pdf,.xlsx,.xls,.csv,image/*"
              hint="Unggah file Excel atau PDF Daftar Nilai siswa."
            />
          ) : (
            <div className="space-y-3">
              {/* Filter Kelas & Input Kelas Baru */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">Tampilkan Kelas:</span>
                  <select
                    value={filterKelasNilai}
                    onChange={(e) => setFilterKelasNilai(e.target.value)}
                    className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white font-medium"
                  >
                    <option value="SEMUA">
                      Semua Kelas ({normalized.daftarNilaiRows.length})
                    </option>
                    {distinctKelas.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newSiswaKelas}
                    onChange={(e) => setNewSiswaKelas(e.target.value)}
                    placeholder="Kelas (mis. XI 1)"
                    className="w-24 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                  />
                  <button
                    type="button"
                    onClick={addNilai}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Siswa</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th rowSpan={2} className="border-b border-r border-slate-200 py-2 px-2">
                        Kelas
                      </th>
                      <th
                        rowSpan={2}
                        className="border-b border-r border-slate-200 py-2 px-2.5 min-w-[170px]"
                      >
                        Nama Siswa
                      </th>
                      {ident.tpLabels.map((lbl, idx) => (
                        <th
                          key={idx}
                          colSpan={2}
                          className="border-b border-r border-slate-200 py-1 px-1 text-center font-semibold"
                        >
                          {lbl}
                        </th>
                      ))}
                      <th rowSpan={2} className="border-b border-r border-slate-200 py-2 px-1.5 text-center">
                        Rata2
                      </th>
                      <th rowSpan={2} className="border-b border-r border-slate-200 py-2 px-1.5 text-center">
                        STS
                      </th>
                      <th rowSpan={2} className="border-b border-r border-slate-200 py-2 px-1.5 text-center">
                        SAS
                      </th>
                      <th rowSpan={2} className="border-b border-r border-slate-200 py-2 px-1.5 text-center">
                        Nilai Akhir
                      </th>
                      <th rowSpan={2} className="border-b border-slate-200 py-2 px-1.5 w-9"></th>
                    </tr>
                    <tr>
                      {[1, 2, 3, 4, 5].map((num) => (
                        <React.Fragment key={num}>
                          <th className="border-b border-r border-slate-200 py-1 px-1 text-center font-medium w-12">
                            Prtk {num}
                          </th>
                          <th className="border-b border-r border-slate-200 py-1 px-1 text-center font-medium w-12">
                            For {num}
                          </th>
                        </React.Fragment>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleNilaiRows.length === 0 ? (
                      <tr>
                        <td colSpan={17} className="py-6 text-center text-slate-500">
                          Belum ada daftar nilai siswa.
                        </td>
                      </tr>
                    ) : (
                      visibleNilaiRows.map((row) => {
                        const scorePairs: Array<[keyof DaftarNilaiRow, keyof DaftarNilaiRow]> = [
                          ['prtk1', 'for1'],
                          ['prtk2', 'for2'],
                          ['prtk3', 'for3'],
                          ['prtk4', 'for4'],
                          ['prtk5', 'for5'],
                        ];
                        return (
                          <tr key={row.id}>
                            <td className="p-1.5">
                              <input
                                type="text"
                                value={row.kelas}
                                onChange={(e) => updateNilaiRow(row.id, { kelas: e.target.value })}
                                className="w-16 px-1.5 py-1 border border-slate-300 rounded text-center"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                value={row.namaSiswa}
                                onChange={(e) =>
                                  updateNilaiRow(row.id, { namaSiswa: e.target.value })
                                }
                                placeholder="Nama lengkap siswa"
                                className="w-full min-w-[160px] px-2 py-1 border border-slate-300 rounded"
                              />
                            </td>
                            {scorePairs.map(([pKey, fKey]) => (
                              <React.Fragment key={String(pKey)}>
                                <td className="p-1">
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={row[pKey] ?? ''}
                                    onChange={(e) =>
                                      updateNilaiRow(row.id, {
                                        [pKey]: parseNullableNum(e.target.value),
                                      })
                                    }
                                    className="w-11 px-1 py-1 border border-slate-300 rounded text-center font-mono-tabular"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={row[fKey] ?? ''}
                                    onChange={(e) =>
                                      updateNilaiRow(row.id, {
                                        [fKey]: parseNullableNum(e.target.value),
                                      })
                                    }
                                    className="w-11 px-1 py-1 border border-slate-300 rounded text-center font-mono-tabular"
                                  />
                                </td>
                              </React.Fragment>
                            ))}
                            <td className="p-1">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={row.rataRataNilai ?? row.nilai ?? ''}
                                onChange={(e) =>
                                  updateNilaiRow(row.id, {
                                    rataRataNilai: parseNullableNum(e.target.value),
                                  })
                                }
                                className="w-12 px-1 py-1 border border-slate-300 rounded text-center font-mono-tabular bg-slate-50"
                              />
                            </td>
                            <td className="p-1">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={row.sts ?? ''}
                                onChange={(e) =>
                                  updateNilaiRow(row.id, {
                                    sts: parseNullableNum(e.target.value),
                                  })
                                }
                                className="w-12 px-1 py-1 border border-slate-300 rounded text-center font-mono-tabular"
                              />
                            </td>
                            <td className="p-1">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={row.sas ?? ''}
                                onChange={(e) =>
                                  updateNilaiRow(row.id, {
                                    sas: parseNullableNum(e.target.value),
                                  })
                                }
                                className="w-12 px-1 py-1 border border-slate-300 rounded text-center font-mono-tabular"
                              />
                            </td>
                            <td className="p-1">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={row.nilai}
                                onChange={(e) =>
                                  updateNilaiRow(row.id, {
                                    nilai: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-12 px-1 py-1 border border-slate-300 rounded text-center font-mono-tabular font-semibold"
                              />
                            </td>
                            <td className="p-1 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  onChange({
                                    ...normalized,
                                    daftarNilaiRows: normalized.daftarNilaiRows.filter(
                                      (r) => r.id !== row.id
                                    ),
                                  })
                                }
                                className="p-1 text-slate-400 hover:text-red-600 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleRecalculateAllNilai}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Hitung Ulang Rata2 &amp; Nilai Akhir</span>
                </button>
                <div className="text-xs text-slate-600 flex items-center gap-3">
                  <span>
                    Rata-rata: <strong className="font-mono-tabular text-slate-900">{avgNilai}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Tuntas (≥ 75):{' '}
                    <strong className="font-mono-tabular text-slate-900">
                      {tuntasCount}/{visibleNilaiRows.length}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BAGIAN 6: RENCANA TINDAK LANJUT (MODEL 4F) */}
      {show('rtl') && (
        <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                6. Rencana Tindak Lanjut (Model Refleksi 4F)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Format 4F sesuai dokumen acuan: A. Fact (Fakta), B. Feeling (Perasaan), C. Finding (Temuan), dan D. Future (Rencana Ke Depan).
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start shrink-0">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...normalized,
                    rencanaTindakLanjut: { ...normalized.rencanaTindakLanjut, mode: 'manual' },
                  })
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  normalized.rencanaTindakLanjut.mode === 'manual'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Isi Model 4F
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...normalized,
                    rencanaTindakLanjut: { ...normalized.rencanaTindakLanjut, mode: 'upload' },
                  })
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  normalized.rencanaTindakLanjut.mode === 'upload'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Upload Berkas
              </button>
            </div>
          </div>

          {normalized.rencanaTindakLanjut.mode === 'upload' ? (
            <FileUploadBox
              attachment={normalized.rencanaTindakLanjut.attachment}
              onChange={(attachment) =>
                onChange({
                  ...normalized,
                  rencanaTindakLanjut: { ...normalized.rencanaTindakLanjut, attachment },
                })
              }
              accept=".pdf,.doc,.docx,image/*"
              hint="Unggah dokumen Rencana Tindak Lanjut (PDF/Word/Gambar)."
            />
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sub-Judul Rencana Tindak Lanjut
                </label>
                <input
                  type="text"
                  value={rtl4f.judulRtl}
                  onChange={(e) => updateRtl4f({ judulRtl: e.target.value })}
                  placeholder="HASIL ANALISIS FORMATIF MATERI PERMAINAN BULUTANGKIS"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  A. Fact (Fakta)
                </label>
                <textarea
                  rows={4}
                  value={rtl4f.fact}
                  onChange={(e) => updateRtl4f({ fact: e.target.value })}
                  placeholder="Uraikan fakta pelaksanaan pembelajaran, jumlah peserta tes, serta persentase hasil analisis butir soal (Soal Baik, Perlu Perbaikan, dan Ditolak)..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  B. Feeling (Perasaan)
                </label>
                <textarea
                  rows={4}
                  value={rtl4f.feeling}
                  onChange={(e) => updateRtl4f({ feeling: e.target.value })}
                  placeholder="Refleksikan perasaan dan kesadaran profesional guru setelah mencermati hasil penilaian dan kualitas instrumen tes..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  C. Finding (Temuan)
                </label>
                <textarea
                  rows={4}
                  value={rtl4f.finding}
                  onChange={(e) => updateRtl4f({ finding: e.target.value })}
                  placeholder="Temuan utama terkait efektivitas pembelajaran teori-praktik serta kelemahan/kelebihan butir soal..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    D. Future — Memperbaiki Soal &amp; Pengelolaan Bank Soal
                  </label>
                  <textarea
                    rows={5}
                    value={rtl4f.futureBankSoal}
                    onChange={(e) => updateRtl4f({ futureBankSoal: e.target.value })}
                    placeholder="1. Mengarsipkan soal berkualitas...&#10;2. Memperbaiki pilihan jawaban pengecoh...&#10;3. Mengganti soal yang ditolak..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    D. Future — Perbaikan Strategi Pembelajaran di Lapangan
                  </label>
                  <textarea
                    rows={5}
                    value={rtl4f.futureStrategiLapangan}
                    onChange={(e) => updateRtl4f({ futureStrategiLapangan: e.target.value })}
                    placeholder="1. Pengayaan yang bervariasi untuk murid yang tuntas...&#10;2. Review dan penguatan konsep dasar di awal pertemuan..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BAGIAN 7: DOKUMENTASI PELAKSANAAN FORMATIF */}
      {show('foto') && (
        <PhotoGalleryField
          label="7. Dokumentasi Pelaksanaan Formatif"
          description="Foto kegiatan pelaksanaan penilaian formatif, pembahasan, atau tindak lanjut bersama peserta didik."
          items={normalized.dokumentasiFoto}
          onChange={(dokumentasiFoto) => onChange({ ...normalized, dokumentasiFoto })}
        />
      )}
    </div>
  );
};
