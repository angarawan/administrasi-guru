import React, { useEffect, useState } from 'react';
import { FilePlus2, Printer, Save, Sparkles, Trash2 } from 'lucide-react';
import {
  createAtpTemplate,
  createCpTemplate,
  createLkmTemplate,
  createModulAjarTemplate,
  createPenilaianTemplate,
  createTpTemplate,
  type AnyPerangkatData,
  type AtpPerangkatData,
  type AtpRowItem,
  type CpElemenRow,
  type CpPerangkatData,
  type LkmData,
  type LkmSoalRow,
  type ModulAjarData,
  type PenilaianPerangkatData,
  type PerangkatItem,
  type PerangkatKind,
  type ReportPeriod,
  type RubrikKriteriaRow,
  type SoalPengetahuanRow,
  type TeacherProfile,
  type TpPerangkatData,
  type TpRowItem,
} from '../types/sikepo';
import { PerangkatPrintPreview } from './PerangkatPrintPreview';

interface Props {
  kind: PerangkatKind;
  items: PerangkatItem[];
  profile: TeacherProfile;
  period: ReportPeriod;
  onSaveItem: (item: PerangkatItem) => Promise<PerangkatItem>;
  onDeleteItem: (id: string) => Promise<void>;
}

const newId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

const KIND_LABELS: Record<PerangkatKind, { title: string; subtitle: string; emptyBtn: string }> = {
  cp: {
    title: 'Penyusun Capaian Pembelajaran (CP)',
    subtitle: 'Susun dokumen Capaian Pembelajaran terpisah lengkap dengan rasional, tujuan, karakteristik, dan matriks CP per elemen.',
    emptyBtn: 'Buat Dokumen CP Baru',
  },
  tp: {
    title: 'Penyusun Tujuan Pembelajaran (TP)',
    subtitle: 'Jabarkan Capaian Pembelajaran menjadi butir-butir Tujuan Pembelajaran (TP) yang terukur per elemen dan alokasi JP.',
    emptyBtn: 'Buat Dokumen TP Baru',
  },
  atp: {
    title: 'Penyusun Alur Tujuan Pembelajaran (ATP)',
    subtitle: 'Urutkan Tujuan Pembelajaran secara sistematis lintas pertemuan dan semester lengkap dengan asesmen kunci.',
    emptyBtn: 'Buat Dokumen ATP Baru',
  },
  modul_ajar: {
    title: 'Penyusun Modul Ajar',
    subtitle: 'Format resmi Komponen I–VII lengkap dengan CP, Tujuan, Langkah Pembelajaran, Rencana Asesmen, Lampiran, dan Daftar Pustaka.',
    emptyBtn: 'Buat Modul Ajar Baru',
  },
  lkm: {
    title: 'Penyusun Lembar Kerja Murid (LKM)',
    subtitle: 'Susun LKM lengkap dengan tujuan aktivitas, alat/bahan, langkah kerja, tabel pengamatan, soal diskusi, dan refleksi murid.',
    emptyBtn: 'Buat LKM Baru',
  },
  penilaian: {
    title: 'Penyusun Instrumen & Rubrik Penilaian',
    subtitle: 'Susun Asesmen Awal, Rubrik Observasi Sikap, Soal Pengetahuan (PG & Bloom), serta Rubrik Unjuk Kerja Keterampilan.',
    emptyBtn: 'Buat Perangkat Penilaian Baru',
  },
};

export const PerangkatBuilderView: React.FC<Props> = ({
  kind,
  items,
  profile,
  period,
  onSaveItem,
  onDeleteItem,
}) => {
  const filteredItems = items.filter((i) => i.kind === kind);
  const [activeId, setActiveId] = useState<string | null>(filteredItems[0]?.id || null);
  const [draft, setDraft] = useState<PerangkatItem | null>(filteredItems[0] || null);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    if (!draft && filteredItems.length > 0) {
      setActiveId(filteredItems[0].id);
      setDraft(filteredItems[0]);
    }
  }, [draft, filteredItems]);

  const createNew = (withExample: boolean) => {
    const id = `pr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    let data: AnyPerangkatData;
    let title = '';

    if (kind === 'cp') {
      data = createCpTemplate(profile, withExample);
      title = withExample ? 'Capaian Pembelajaran (CP): PJOK Fase F (Contoh)' : 'Capaian Pembelajaran (CP) Baru';
    } else if (kind === 'tp') {
      data = createTpTemplate(profile, period.semester, withExample);
      title = withExample ? 'Tujuan Pembelajaran (TP): Kebugaran Jasmani (Contoh)' : 'Tujuan Pembelajaran (TP) Baru';
    } else if (kind === 'atp') {
      data = createAtpTemplate(profile, withExample);
      title = withExample ? 'Alur Tujuan Pembelajaran (ATP): Fase F / XI (Contoh)' : 'Alur Tujuan Pembelajaran (ATP) Baru';
    } else if (kind === 'modul_ajar') {
      data = createModulAjarTemplate(profile, period.semester, withExample);
      title = withExample ? 'Modul Ajar: Aktivitas Kebugaran Jasmani (Contoh)' : 'Modul Ajar Baru';
    } else if (kind === 'lkm') {
      data = createLkmTemplate(profile, period.semester, withExample);
      title = withExample ? 'LKM: Circuit Training Kebugaran Jasmani (Contoh)' : 'LKM Baru';
    } else {
      data = createPenilaianTemplate(profile, period.semester, withExample);
      title = withExample ? 'Penilaian: Aktivitas Kebugaran Jasmani (Contoh)' : 'Perangkat Penilaian Baru';
    }

    const fresh: PerangkatItem = {
      id,
      ownerId: profile.uid,
      kind,
      title,
      data,
    };
    setActiveId(id);
    setDraft(fresh);
    setPreviewMode(false);
    setSaveMsg('');
  };

  const selectItem = (item: PerangkatItem) => {
    setActiveId(item.id);
    setDraft(item);
    setPreviewMode(false);
    setSaveMsg('');
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setSaveMsg('');
    try {
      const saved = await onSaveItem(draft);
      setDraft(saved);
      setActiveId(saved.id);
      setSaveMsg('Perangkat tersimpan.');
    } finally {
      setSaving(false);
    }
  };

  if (previewMode && draft) {
    return (
      <PerangkatPrintPreview
        kind={kind}
        data={draft.data}
        profile={profile}
        onBackToEdit={() => setPreviewMode(false)}
      />
    );
  }

  const meta = KIND_LABELS[kind];

  return (
    <div className="space-y-6">
      {/* Header & Item Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">{meta.title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{meta.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => createNew(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Muat Contoh Format PDF</span>
          </button>
          <button
            type="button"
            onClick={() => createNew(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>{meta.emptyBtn}</span>
          </button>
        </div>
      </div>

      {/* Saved List Bar */}
      {filteredItems.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 px-2">Daftar Tersimpan:</span>
          {filteredItems.map((item) => (
            <div key={item.id} className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => selectItem(item)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  activeId === item.id
                    ? 'bg-blue-50 border-blue-200 text-blue-800 font-semibold'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.title}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDeleteItem(item.id);
                  if (activeId === item.id) {
                    const remaining = filteredItems.filter((x) => x.id !== item.id);
                    setActiveId(remaining[0]?.id || null);
                    setDraft(remaining[0] || null);
                  }
                }}
                className="p-1 text-slate-400 hover:text-red-600"
                title="Hapus perangkat"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {!draft ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <div className="text-sm font-semibold text-slate-900">
            Belum ada dokumen yang dipilih
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Klik &ldquo;{meta.emptyBtn}&rdquo; untuk mulai menyusun dari awal, atau klik &ldquo;Muat Contoh Format PDF&rdquo; untuk melihat contoh lengkap siap edit dan cetak.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Action Toolbar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Nama Dokumen Tersimpan
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full max-w-lg px-3 py-1.5 text-sm font-semibold border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {saveMsg && <span className="text-xs font-medium text-emerald-700">{saveMsg}</span>}
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Menyimpan...' : 'Simpan'}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await handleSave();
                  setPreviewMode(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Pratinjau &amp; PDF</span>
              </button>
            </div>
          </div>

          {kind === 'cp' && (
            <CpForm
              data={draft.data as CpPerangkatData}
              onChange={(data) => setDraft({ ...draft, data })}
            />
          )}

          {kind === 'tp' && (
            <TpForm
              data={draft.data as TpPerangkatData}
              onChange={(data) => setDraft({ ...draft, data })}
            />
          )}

          {kind === 'atp' && (
            <AtpForm
              data={draft.data as AtpPerangkatData}
              onChange={(data) => setDraft({ ...draft, data })}
            />
          )}

          {kind === 'modul_ajar' && (
            <ModulAjarForm
              data={draft.data as ModulAjarData}
              onChange={(data) => setDraft({ ...draft, data })}
            />
          )}

          {kind === 'lkm' && (
            <LkmForm
              data={draft.data as LkmData}
              onChange={(data) => setDraft({ ...draft, data })}
            />
          )}

          {kind === 'penilaian' && (
            <PenilaianForm
              data={draft.data as PenilaianPerangkatData}
              onChange={(data) => setDraft({ ...draft, data })}
            />
          )}
        </div>
      )}
    </div>
  );
};

// ===================================
// SUB-FORM: MODUL AJAR
// ===================================
const ModulAjarForm: React.FC<{
  data: ModulAjarData;
  onChange: (next: ModulAjarData) => void;
}> = ({ data, onChange }) => (
  <div className="space-y-5">
    <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="md:col-span-3">
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Judul / Topik Modul Ajar
        </label>
        <input
          type="text"
          value={data.judulTopik}
          onChange={(e) => onChange({ ...data, judulTopik: e.target.value })}
          placeholder="Contoh: AKTIVITAS KEBUGARAN JASMANI"
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Satuan Pendidikan</label>
        <input
          type="text"
          value={data.satuanPendidikan}
          onChange={(e) => onChange({ ...data, satuanPendidikan: e.target.value })}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Mata Pelajaran</label>
        <input
          type="text"
          value={data.mataPelajaran}
          onChange={(e) => onChange({ ...data, mataPelajaran: e.target.value })}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Fase / Kelas</label>
        <input
          type="text"
          value={data.faseKelas}
          onChange={(e) => onChange({ ...data, faseKelas: e.target.value })}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Semester</label>
        <input
          type="text"
          value={data.semester}
          onChange={(e) => onChange({ ...data, semester: e.target.value })}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Alokasi Waktu</label>
        <input
          type="text"
          value={data.alokasiWaktu}
          onChange={(e) => onChange({ ...data, alokasiWaktu: e.target.value })}
          placeholder="2 JP (1 Pertemuan)"
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Nama Penyusun</label>
        <input
          type="text"
          value={data.namaPenyusun}
          onChange={(e) => onChange({ ...data, namaPenyusun: e.target.value })}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
      </div>
    </div>

    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">
          I. Capaian Pembelajaran (CP), II. Lingkup Materi, &amp; III. Tujuan Pembelajaran
        </h3>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Gunakan awalan <span className="font-mono-tabular">1.</span>, <span className="font-mono-tabular">●</span> atau <span className="font-mono-tabular">-</span> (dan 2 spasi untuk sub-poin) agar otomatis tersusun rapi dan rata kiri-kanan di PDF.
        </p>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Dasar Keputusan CP</label>
        <input
          type="text"
          value={data.dasarCp}
          onChange={(e) => onChange({ ...data, dasarCp: e.target.value })}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          Uraian Capaian Pembelajaran
        </label>
        <textarea
          rows={4}
          value={data.capaianPembelajaran}
          onChange={(e) => onChange({ ...data, capaianPembelajaran: e.target.value })}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">II. Lingkup Materi</label>
          <textarea
            rows={4}
            value={data.lingkupMateri}
            onChange={(e) => onChange({ ...data, lingkupMateri: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            III. Tujuan Pembelajaran
          </label>
          <textarea
            rows={4}
            value={data.tujuanPembelajaran}
            onChange={(e) => onChange({ ...data, tujuanPembelajaran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
          />
        </div>
      </div>
    </div>

    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <h3 className="text-sm font-semibold text-slate-900">IV. Langkah-Langkah Pembelajaran</h3>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Durasi Pendahuluan
          </label>
          <input
            type="text"
            value={data.durasiPendahuluan}
            onChange={(e) => onChange({ ...data, durasiPendahuluan: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Kegiatan Pendahuluan
          </label>
          <textarea
            rows={4}
            value={data.kegiatanPendahuluan}
            onChange={(e) => onChange({ ...data, kegiatanPendahuluan: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Durasi Inti</label>
          <input
            type="text"
            value={data.durasiInti}
            onChange={(e) => onChange({ ...data, durasiInti: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-slate-700 mb-1">Kegiatan Inti</label>
          <textarea
            rows={5}
            value={data.kegiatanInti}
            onChange={(e) => onChange({ ...data, kegiatanInti: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Durasi Penutup</label>
          <input
            type="text"
            value={data.durasiPenutup}
            onChange={(e) => onChange({ ...data, durasiPenutup: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Kegiatan Penutup dan Refleksi
          </label>
          <textarea
            rows={3}
            value={data.kegiatanPenutup}
            onChange={(e) => onChange({ ...data, kegiatanPenutup: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
          />
        </div>
      </div>
    </div>

    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <h3 className="text-sm font-semibold text-slate-900">
        V. Rencana Asesmen, VI. Lampiran, &amp; VII. Daftar Pustaka
      </h3>
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          Asesmen di Awal Pembelajaran
        </label>
        <textarea
          rows={3}
          value={data.asesmenAwal}
          onChange={(e) => onChange({ ...data, asesmenAwal: e.target.value })}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">1. Aspek Sikap</label>
          <textarea
            rows={3}
            value={data.asesmenSikap}
            onChange={(e) => onChange({ ...data, asesmenSikap: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            2. Aspek Pengetahuan
          </label>
          <textarea
            rows={3}
            value={data.asesmenPengetahuan}
            onChange={(e) => onChange({ ...data, asesmenPengetahuan: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            3. Aspek Keterampilan
          </label>
          <textarea
            rows={3}
            value={data.asesmenKeterampilan}
            onChange={(e) => onChange({ ...data, asesmenKeterampilan: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            VI. Lampiran (Tautan / Daftar Rubrik)
          </label>
          <textarea
            rows={3}
            value={data.lampiran}
            onChange={(e) => onChange({ ...data, lampiran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            VII. Daftar Pustaka
          </label>
          <textarea
            rows={3}
            value={data.daftarPustaka}
            onChange={(e) => onChange({ ...data, daftarPustaka: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          Tempat &amp; Tanggal Pengesahan
        </label>
        <input
          type="text"
          value={data.tempatTanggal}
          onChange={(e) => onChange({ ...data, tempatTanggal: e.target.value })}
          className="w-full max-w-xs px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
      </div>
    </div>
  </div>
);

// ===================================
// SUB-FORM: LKM
// ===================================
const LkmForm: React.FC<{
  data: LkmData;
  onChange: (next: LkmData) => void;
}> = ({ data, onChange }) => {
  const addPertanyaan = () => {
    const q: LkmSoalRow = {
      id: newId('lq'),
      pertanyaan: '',
      petunjukJawaban: '',
    };
    onChange({ ...data, pertanyaanDiskusi: [...data.pertanyaanDiskusi, q] });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Judul LKM</label>
          <input
            type="text"
            value={data.judulLkm}
            onChange={(e) => onChange({ ...data, judulLkm: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Jenis Pengerjaan</label>
          <select
            value={data.jenisPengerjaan}
            onChange={(e) =>
              onChange({ ...data, jenisPengerjaan: e.target.value as 'Individu' | 'Kelompok' })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="Kelompok">Kelompok</option>
            <option value="Individu">Individu</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1">Topik / Materi</label>
          <input
            type="text"
            value={data.topikMateri}
            onChange={(e) => onChange({ ...data, topikMateri: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Alokasi Waktu</label>
          <input
            type="text"
            value={data.alokasiWaktu}
            onChange={(e) => onChange({ ...data, alokasiWaktu: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Mata Pelajaran</label>
          <input
            type="text"
            value={data.mataPelajaran}
            onChange={(e) => onChange({ ...data, mataPelajaran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Fase / Kelas</label>
          <input
            type="text"
            value={data.faseKelas}
            onChange={(e) => onChange({ ...data, faseKelas: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Semester</label>
          <input
            type="text"
            value={data.semester}
            onChange={(e) => onChange({ ...data, semester: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            I. Tujuan Aktivitas LKM
          </label>
          <textarea
            rows={2}
            value={data.tujuanAktivitas}
            onChange={(e) => onChange({ ...data, tujuanAktivitas: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            II. Alat, Bahan &amp; Media
          </label>
          <textarea
            rows={3}
            value={data.alatBahan}
            onChange={(e) => onChange({ ...data, alatBahan: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              III. Petunjuk Pengerjaan
            </label>
            <textarea
              rows={4}
              value={data.petunjukKerja}
              onChange={(e) => onChange({ ...data, petunjukKerja: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              IV. Langkah Aktivitas
            </label>
            <textarea
              rows={4}
              value={data.langkahAktivitas}
              onChange={(e) => onChange({ ...data, langkahAktivitas: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            V. Kolom Tabel Pengamatan (pisahkan dengan tanda &ldquo;|&rdquo;)
          </label>
          <input
            type="text"
            value={data.tabelPengamatanHeader}
            onChange={(e) => onChange({ ...data, tabelPengamatanHeader: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono-tabular"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            VI. Pertanyaan Diskusi &amp; Analisis
          </h3>
          <button
            type="button"
            onClick={addPertanyaan}
            className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg"
          >
            + Tambah Pertanyaan
          </button>
        </div>
        {data.pertanyaanDiskusi.map((q, idx) => (
          <div key={q.id} className="border border-slate-200 rounded-lg p-3 space-y-2 bg-slate-50">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono-tabular font-semibold text-slate-700 w-5 shrink-0">
                {idx + 1}.
              </span>
              <input
                type="text"
                value={q.pertanyaan.replace(/^\d+[\.\)]\s*/, '')}
                onChange={(e) =>
                  onChange({
                    ...data,
                    pertanyaanDiskusi: data.pertanyaanDiskusi.map((x) =>
                      x.id === q.id ? { ...x, pertanyaan: e.target.value } : x
                    ),
                  })
                }
                placeholder="Tulis pertanyaan diskusi..."
                className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    pertanyaanDiskusi: data.pertanyaanDiskusi.filter((x) => x.id !== q.id),
                  })
                }
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={q.petunjukJawaban}
              onChange={(e) =>
                onChange({
                  ...data,
                  pertanyaanDiskusi: data.pertanyaanDiskusi.map((x) =>
                    x.id === q.id ? { ...x, petunjukJawaban: e.target.value } : x
                  ),
                })
              }
              placeholder="Acuan jawaban guru (opsional)"
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
            />
          </div>
        ))}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            VII. Instruksi Refleksi Murid
          </label>
          <textarea
            rows={2}
            value={data.refleksiMurid}
            onChange={(e) => onChange({ ...data, refleksiMurid: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};

// ===================================
// SUB-FORM: PENILAIAN (SIKAP, PENGETAHUAN, KETERAMPILAN)
// ===================================
const PenilaianForm: React.FC<{
  data: PenilaianPerangkatData;
  onChange: (next: PenilaianPerangkatData) => void;
}> = ({ data, onChange }) => {
  const addRubrik = (target: 'rubrikSikap' | 'rubrikKeterampilan') => {
    const row: RubrikKriteriaRow = {
      id: newId('rb'),
      aspek: '',
      skor4: '',
      skor3: '',
      skor2: '',
      skor1: '',
    };
    onChange({ ...data, [target]: [...data[target], row] });
  };

  const addSoal = () => {
    const row: SoalPengetahuanRow = {
      id: newId('sp'),
      pertanyaan: '',
      pilihanA: '',
      pilihanB: '',
      pilihanC: '',
      pilihanD: '',
      kunciJawaban: 'A',
      levelBloom: 'C2',
      bobot: 20,
    };
    onChange({ ...data, soalPengetahuan: [...data.soalPengetahuan, row] });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Asesmen</label>
          <input
            type="text"
            value={data.judulAsesmen}
            onChange={(e) => onChange({ ...data, judulAsesmen: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Jenis Asesmen</label>
          <select
            value={data.jenisAsesmen}
            onChange={(e) =>
              onChange({
                ...data,
                jenisAsesmen: e.target.value as PenilaianPerangkatData['jenisAsesmen'],
              })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="Asesmen Awal & Formatif">Asesmen Awal &amp; Formatif</option>
            <option value="Asesmen Formatif">Asesmen Formatif</option>
            <option value="Asesmen Sumatif">Asesmen Sumatif</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Topik / Materi</label>
          <input
            type="text"
            value={data.topikMateri}
            onChange={(e) => onChange({ ...data, topikMateri: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Mata Pelajaran</label>
          <input
            type="text"
            value={data.mataPelajaran}
            onChange={(e) => onChange({ ...data, mataPelajaran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Fase / Kelas</label>
          <input
            type="text"
            value={data.faseKelas}
            onChange={(e) => onChange({ ...data, faseKelas: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">A. Asesmen Awal / Diagnostik</h3>
        <textarea
          rows={4}
          value={data.pertanyaanAsesmenAwal}
          onChange={(e) => onChange({ ...data, pertanyaanAsesmenAwal: e.target.value })}
          placeholder="Daftar pertanyaan lisan atau kuis diagnostik awal pembelajaran..."
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
        />
      </div>

      {/* Rubrik Sikap */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">B. Rubrik Observasi Sikap</h3>
          <button
            type="button"
            onClick={() => addRubrik('rubrikSikap')}
            className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg"
          >
            + Tambah Aspek Sikap
          </button>
        </div>
        <input
          type="text"
          value={data.indikatorSikap}
          onChange={(e) => onChange({ ...data, indikatorSikap: e.target.value })}
          placeholder="Deskripsi umum observasi sikap..."
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
        {data.rubrikSikap.map((r) => (
          <div key={r.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={r.aspek}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubrikSikap: data.rubrikSikap.map((x) =>
                      x.id === r.id ? { ...x, aspek: e.target.value } : x
                    ),
                  })
                }
                placeholder="Nama aspek sikap (mis. Disiplin & Tanggung Jawab)"
                className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded bg-white"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    rubrikSikap: data.rubrikSikap.filter((x) => x.id !== r.id),
                  })
                }
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              {(['skor4', 'skor3', 'skor2', 'skor1'] as const).map((field, idx) => (
                <textarea
                  key={field}
                  rows={2}
                  value={r[field]}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      rubrikSikap: data.rubrikSikap.map((x) =>
                        x.id === r.id ? { ...x, [field]: e.target.value } : x
                      ),
                    })
                  }
                  placeholder={`Deskriptor Skor ${4 - idx}`}
                  className="px-2 py-1.5 text-[11px] border border-slate-300 rounded bg-white"
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Soal Pengetahuan */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            C. Instrumen Penilaian Pengetahuan
          </h3>
          <button
            type="button"
            onClick={addSoal}
            className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg"
          >
            + Tambah Butir Soal
          </button>
        </div>
        {data.soalPengetahuan.map((s, idx) => (
          <div key={s.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2">
            <div className="flex items-start gap-2">
              <span className="text-xs font-mono-tabular font-semibold pt-1.5">{idx + 1}.</span>
              <textarea
                rows={2}
                value={s.pertanyaan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    soalPengetahuan: data.soalPengetahuan.map((x) =>
                      x.id === s.id ? { ...x, pertanyaan: e.target.value } : x
                    ),
                  })
                }
                placeholder="Pertanyaan soal..."
                className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    soalPengetahuan: data.soalPengetahuan.filter((x) => x.id !== s.id),
                  })
                }
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {(['pilihanA', 'pilihanB', 'pilihanC', 'pilihanD'] as const).map((opt, i) => (
                <input
                  key={opt}
                  type="text"
                  value={s[opt]}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      soalPengetahuan: data.soalPengetahuan.map((x) =>
                        x.id === s.id ? { ...x, [opt]: e.target.value } : x
                      ),
                    })
                  }
                  placeholder={`Pilihan ${['A', 'B', 'C', 'D'][i]}`}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 max-w-md">
              <select
                value={s.kunciJawaban}
                onChange={(e) =>
                  onChange({
                    ...data,
                    soalPengetahuan: data.soalPengetahuan.map((x) =>
                      x.id === s.id ? { ...x, kunciJawaban: e.target.value } : x
                    ),
                  })
                }
                className="px-2 py-1.5 text-xs border border-slate-300 rounded bg-white"
              >
                {['A', 'B', 'C', 'D'].map((k) => (
                  <option key={k} value={k}>Kunci: {k}</option>
                ))}
              </select>
              <select
                value={s.levelBloom}
                onChange={(e) =>
                  onChange({
                    ...data,
                    soalPengetahuan: data.soalPengetahuan.map((x) =>
                      x.id === s.id ? { ...x, levelBloom: e.target.value } : x
                    ),
                  })
                }
                className="px-2 py-1.5 text-xs border border-slate-300 rounded bg-white font-mono-tabular"
              >
                {['C1', 'C2', 'C3', 'C4', 'C5', 'C6'].map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
              <input
                type="number"
                value={s.bobot}
                onChange={(e) =>
                  onChange({
                    ...data,
                    soalPengetahuan: data.soalPengetahuan.map((x) =>
                      x.id === s.id ? { ...x, bobot: Number(e.target.value) } : x
                    ),
                  })
                }
                placeholder="Bobot"
                className="px-2 py-1.5 text-xs border border-slate-300 rounded bg-white font-mono-tabular"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Rubrik Keterampilan */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            D. Rubrik Penilaian Keterampilan (Unjuk Kerja)
          </h3>
          <button
            type="button"
            onClick={() => addRubrik('rubrikKeterampilan')}
            className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg"
          >
            + Tambah Kriteria Keterampilan
          </button>
        </div>
        {data.rubrikKeterampilan.map((r) => (
          <div key={r.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={r.aspek}
                onChange={(e) =>
                  onChange({
                    ...data,
                    rubrikKeterampilan: data.rubrikKeterampilan.map((x) =>
                      x.id === r.id ? { ...x, aspek: e.target.value } : x
                    ),
                  })
                }
                placeholder="Kriteria unjuk kerja"
                className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded bg-white"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    rubrikKeterampilan: data.rubrikKeterampilan.filter((x) => x.id !== r.id),
                  })
                }
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              {(['skor4', 'skor3', 'skor2', 'skor1'] as const).map((field, idx) => (
                <textarea
                  key={field}
                  rows={2}
                  value={r[field]}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      rubrikKeterampilan: data.rubrikKeterampilan.map((x) =>
                        x.id === r.id ? { ...x, [field]: e.target.value } : x
                      ),
                    })
                  }
                  placeholder={`Deskriptor Skor ${4 - idx}`}
                  className="px-2 py-1.5 text-[11px] border border-slate-300 rounded bg-white"
                />
              ))}
            </div>
          </div>
        ))}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Pedoman Penskoran &amp; KKTP
          </label>
          <textarea
            rows={2}
            value={data.pedomanPenskoran}
            onChange={(e) => onChange({ ...data, pedomanPenskoran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};

// ===================================
// SUB-FORM: CAPAIAN PEMBELAJARAN (CP)
// ===================================
const CpForm: React.FC<{
  data: CpPerangkatData;
  onChange: (next: CpPerangkatData) => void;
}> = ({ data, onChange }) => {
  const addElemen = () => {
    const row: CpElemenRow = {
      id: newId('cpel'),
      elemen: '',
      deskripsiCp: '',
    };
    onChange({ ...data, elemenRows: [...data.elemenRows, row] });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Dokumen</label>
          <input
            type="text"
            value={data.judulDokumen}
            onChange={(e) => onChange({ ...data, judulDokumen: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Tahun Ajaran</label>
          <input
            type="text"
            value={data.tahunAjaran}
            onChange={(e) => onChange({ ...data, tahunAjaran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Satuan Pendidikan</label>
          <input
            type="text"
            value={data.satuanPendidikan}
            onChange={(e) => onChange({ ...data, satuanPendidikan: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Mata Pelajaran</label>
          <input
            type="text"
            value={data.mataPelajaran}
            onChange={(e) => onChange({ ...data, mataPelajaran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Fase</label>
          <input
            type="text"
            value={data.fase}
            onChange={(e) => onChange({ ...data, fase: e.target.value })}
            placeholder="Fase F (Kelas XI & XII)"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1">Dasar Keputusan CP</label>
          <input
            type="text"
            value={data.dasarHukum}
            onChange={(e) => onChange({ ...data, dasarHukum: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Nama Penyusun</label>
          <input
            type="text"
            value={data.namaPenyusun}
            onChange={(e) => onChange({ ...data, namaPenyusun: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            I–IV. Rasional, Tujuan, &amp; Karakteristik Mata Pelajaran
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Awali baris dengan <span className="font-mono-tabular">1.</span>, <span className="font-mono-tabular">●</span>, atau <span className="font-mono-tabular">-</span> agar tersusun rapi dan rata kiri-kanan di PDF.
          </p>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">I. Rasional Mata Pelajaran</label>
          <textarea
            rows={3}
            value={data.rasionalMapel}
            onChange={(e) => onChange({ ...data, rasionalMapel: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">II. Tujuan Mata Pelajaran</label>
            <textarea
              rows={4}
              value={data.tujuanMapel}
              onChange={(e) => onChange({ ...data, tujuanMapel: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">III. Karakteristik Mata Pelajaran</label>
            <textarea
              rows={4}
              value={data.karakteristikMapel}
              onChange={(e) => onChange({ ...data, karakteristikMapel: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">IV. Catatan Implementasi</label>
          <textarea
            rows={2}
            value={data.catatanImplementasi}
            onChange={(e) => onChange({ ...data, catatanImplementasi: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            V. Capaian Pembelajaran (CP) per Elemen
          </h3>
          <button
            type="button"
            onClick={addElemen}
            className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg"
          >
            + Tambah Elemen CP
          </button>
        </div>

        {data.elemenRows.map((row, idx) => (
          <div key={row.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono-tabular font-semibold text-slate-700 w-5 shrink-0">
                {idx + 1}.
              </span>
              <input
                type="text"
                value={row.elemen}
                onChange={(e) =>
                  onChange({
                    ...data,
                    elemenRows: data.elemenRows.map((x) =>
                      x.id === row.id ? { ...x, elemen: e.target.value } : x
                    ),
                  })
                }
                placeholder="Nama Elemen (mis. Terampil Bergerak)"
                className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded bg-white"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    elemenRows: data.elemenRows.filter((x) => x.id !== row.id),
                  })
                }
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={3}
              value={row.deskripsiCp}
              onChange={(e) =>
                onChange({
                  ...data,
                  elemenRows: data.elemenRows.map((x) =>
                    x.id === row.id ? { ...x, deskripsiCp: e.target.value } : x
                  ),
                })
              }
              placeholder="Uraian Capaian Pembelajaran pada elemen ini..."
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white leading-relaxed"
            />
          </div>
        ))}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Tempat &amp; Tanggal Pengesahan
          </label>
          <input
            type="text"
            value={data.tempatTanggal}
            onChange={(e) => onChange({ ...data, tempatTanggal: e.target.value })}
            className="w-full max-w-xs px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};

// ===================================
// SUB-FORM: TUJUAN PEMBELAJARAN (TP)
// ===================================
const TpForm: React.FC<{
  data: TpPerangkatData;
  onChange: (next: TpPerangkatData) => void;
}> = ({ data, onChange }) => {
  const addTpRow = () => {
    const row: TpRowItem = {
      id: newId('tp'),
      kodeTp: `TP.${data.tpRows.length + 1}`,
      elemen: '',
      kompetensi: '',
      lingkupMateri: '',
      rumusanTp: '',
      alokasiJp: '2 JP',
    };
    onChange({ ...data, tpRows: [...data.tpRows, row] });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Dokumen</label>
          <input
            type="text"
            value={data.judulDokumen}
            onChange={(e) => onChange({ ...data, judulDokumen: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Semester</label>
          <input
            type="text"
            value={data.semester}
            onChange={(e) => onChange({ ...data, semester: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Satuan Pendidikan</label>
          <input
            type="text"
            value={data.satuanPendidikan}
            onChange={(e) => onChange({ ...data, satuanPendidikan: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Mata Pelajaran</label>
          <input
            type="text"
            value={data.mataPelajaran}
            onChange={(e) => onChange({ ...data, mataPelajaran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Fase / Kelas</label>
          <input
            type="text"
            value={data.faseKelas}
            onChange={(e) => onChange({ ...data, faseKelas: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Nama Penyusun</label>
          <input
            type="text"
            value={data.namaPenyusun}
            onChange={(e) => onChange({ ...data, namaPenyusun: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">I. Capaian Pembelajaran (CP) Rujukan</h3>
        <textarea
          rows={3}
          value={data.cpRujukan}
          onChange={(e) => onChange({ ...data, cpRujukan: e.target.value })}
          placeholder="Salin kutipan Capaian Pembelajaran yang menjadi dasar penyusunan TP..."
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            II. Daftar Rumusan Tujuan Pembelajaran (TP)
          </h3>
          <button
            type="button"
            onClick={addTpRow}
            className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg"
          >
            + Tambah Butir TP
          </button>
        </div>

        {data.tpRows.map((row, idx) => (
          <div key={row.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono-tabular font-semibold text-slate-700">
                Butir TP #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    tpRows: data.tpRows.filter((x) => x.id !== row.id),
                  })
                }
                className="p-1 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
              <input
                type="text"
                value={row.kodeTp}
                onChange={(e) =>
                  onChange({
                    ...data,
                    tpRows: data.tpRows.map((x) =>
                      x.id === row.id ? { ...x, kodeTp: e.target.value } : x
                    ),
                  })
                }
                placeholder="Kode (TP.11.1)"
                className="px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded bg-white"
              />
              <input
                type="text"
                value={row.elemen}
                onChange={(e) =>
                  onChange({
                    ...data,
                    tpRows: data.tpRows.map((x) =>
                      x.id === row.id ? { ...x, elemen: e.target.value } : x
                    ),
                  })
                }
                placeholder="Elemen CP"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
              <input
                type="text"
                value={row.kompetensi}
                onChange={(e) =>
                  onChange({
                    ...data,
                    tpRows: data.tpRows.map((x) =>
                      x.id === row.id ? { ...x, kompetensi: e.target.value } : x
                    ),
                  })
                }
                placeholder="Kompetensi (Menjelaskan/Mempraktikkan)"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
              <input
                type="text"
                value={row.lingkupMateri}
                onChange={(e) =>
                  onChange({
                    ...data,
                    tpRows: data.tpRows.map((x) =>
                      x.id === row.id ? { ...x, lingkupMateri: e.target.value } : x
                    ),
                  })
                }
                placeholder="Lingkup Materi"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
              <input
                type="text"
                value={row.alokasiJp}
                onChange={(e) =>
                  onChange({
                    ...data,
                    tpRows: data.tpRows.map((x) =>
                      x.id === row.id ? { ...x, alokasiJp: e.target.value } : x
                    ),
                  })
                }
                placeholder="Alokasi (2 JP)"
                className="px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded bg-white"
              />
            </div>
            <textarea
              rows={2}
              value={row.rumusanTp}
              onChange={(e) =>
                onChange({
                  ...data,
                  tpRows: data.tpRows.map((x) =>
                    x.id === row.id ? { ...x, rumusanTp: e.target.value } : x
                  ),
                })
              }
              placeholder="Rumusan kalimat Tujuan Pembelajaran (bisa bernomor 1., 2. atau paragraf)..."
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white leading-relaxed"
            />
          </div>
        ))}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            III. Catatan Strategi Pembelajaran
          </label>
          <textarea
            rows={2}
            value={data.catatanStrategi}
            onChange={(e) => onChange({ ...data, catatanStrategi: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Tempat &amp; Tanggal Pengesahan
          </label>
          <input
            type="text"
            value={data.tempatTanggal}
            onChange={(e) => onChange({ ...data, tempatTanggal: e.target.value })}
            className="w-full max-w-xs px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};

// ===================================
// SUB-FORM: ALUR TUJUAN PEMBELAJARAN (ATP)
// ===================================
const AtpForm: React.FC<{
  data: AtpPerangkatData;
  onChange: (next: AtpPerangkatData) => void;
}> = ({ data, onChange }) => {
  const addAtpRow = () => {
    const nextNo = String(data.atpRows.length + 1);
    const row: AtpRowItem = {
      id: newId('atp'),
      urutan: nextNo,
      kodeTp: `TP.${nextNo}`,
      semester: 'Ganjil',
      lingkupMateri: '',
      tujuanPembelajaran: '',
      alokasiJp: '2 JP',
      asesmenKunci: '',
    };
    onChange({ ...data, atpRows: [...data.atpRows, row] });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Dokumen</label>
          <input
            type="text"
            value={data.judulDokumen}
            onChange={(e) => onChange({ ...data, judulDokumen: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Tahun Ajaran</label>
          <input
            type="text"
            value={data.tahunAjaran}
            onChange={(e) => onChange({ ...data, tahunAjaran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Satuan Pendidikan</label>
          <input
            type="text"
            value={data.satuanPendidikan}
            onChange={(e) => onChange({ ...data, satuanPendidikan: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Mata Pelajaran</label>
          <input
            type="text"
            value={data.mataPelajaran}
            onChange={(e) => onChange({ ...data, mataPelajaran: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Fase / Kelas</label>
          <input
            type="text"
            value={data.faseKelas}
            onChange={(e) => onChange({ ...data, faseKelas: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Total Alokasi Waktu</label>
          <input
            type="text"
            value={data.totalAlokasiJp}
            onChange={(e) => onChange({ ...data, totalAlokasiJp: e.target.value })}
            placeholder="16 JP (Semester Ganjil)"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Nama Penyusun</label>
          <input
            type="text"
            value={data.namaPenyusun}
            onChange={(e) => onChange({ ...data, namaPenyusun: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">I. Capaian Pembelajaran (CP) Fase</h3>
        <textarea
          rows={3}
          value={data.cpFase}
          onChange={(e) => onChange({ ...data, cpFase: e.target.value })}
          placeholder="Ringkasan Capaian Pembelajaran pada fase terkait..."
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            II. Alur &amp; Urutan Tujuan Pembelajaran
          </h3>
          <button
            type="button"
            onClick={addAtpRow}
            className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg"
          >
            + Tambah Langkah Alur
          </button>
        </div>

        {data.atpRows.map((row, idx) => (
          <div key={row.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono-tabular font-semibold text-slate-700">
                Langkah Alur #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    atpRows: data.atpRows.filter((x) => x.id !== row.id),
                  })
                }
                className="p-1 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
              <input
                type="text"
                value={row.urutan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    atpRows: data.atpRows.map((x) =>
                      x.id === row.id ? { ...x, urutan: e.target.value } : x
                    ),
                  })
                }
                placeholder="Urutan (1)"
                className="px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded bg-white"
              />
              <input
                type="text"
                value={row.kodeTp}
                onChange={(e) =>
                  onChange({
                    ...data,
                    atpRows: data.atpRows.map((x) =>
                      x.id === row.id ? { ...x, kodeTp: e.target.value } : x
                    ),
                  })
                }
                placeholder="Kode TP"
                className="px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded bg-white"
              />
              <input
                type="text"
                value={row.semester}
                onChange={(e) =>
                  onChange({
                    ...data,
                    atpRows: data.atpRows.map((x) =>
                      x.id === row.id ? { ...x, semester: e.target.value } : x
                    ),
                  })
                }
                placeholder="Semester"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
              <input
                type="text"
                value={row.alokasiJp}
                onChange={(e) =>
                  onChange({
                    ...data,
                    atpRows: data.atpRows.map((x) =>
                      x.id === row.id ? { ...x, alokasiJp: e.target.value } : x
                    ),
                  })
                }
                placeholder="Alokasi (4 JP)"
                className="px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded bg-white"
              />
              <input
                type="text"
                value={row.lingkupMateri}
                onChange={(e) =>
                  onChange({
                    ...data,
                    atpRows: data.atpRows.map((x) =>
                      x.id === row.id ? { ...x, lingkupMateri: e.target.value } : x
                    ),
                  })
                }
                placeholder="Lingkup Materi"
                className="md:col-span-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <textarea
                rows={2}
                value={row.tujuanPembelajaran}
                onChange={(e) =>
                  onChange({
                    ...data,
                    atpRows: data.atpRows.map((x) =>
                      x.id === row.id ? { ...x, tujuanPembelajaran: e.target.value } : x
                    ),
                  })
                }
                placeholder="Tujuan Pembelajaran pada tahap alur ini..."
                className="md:col-span-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white leading-relaxed"
              />
              <textarea
                rows={2}
                value={row.asesmenKunci}
                onChange={(e) =>
                  onChange({
                    ...data,
                    atpRows: data.atpRows.map((x) =>
                      x.id === row.id ? { ...x, asesmenKunci: e.target.value } : x
                    ),
                  })
                }
                placeholder="Asesmen Kunci / Bukti Ketercapaian"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white leading-relaxed"
              />
            </div>
          </div>
        ))}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            III. Keterangan Alur &amp; Pengorganisasian
          </label>
          <textarea
            rows={2}
            value={data.keteranganAlur}
            onChange={(e) => onChange({ ...data, keteranganAlur: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Tempat &amp; Tanggal Pengesahan
          </label>
          <input
            type="text"
            value={data.tempatTanggal}
            onChange={(e) => onChange({ ...data, tempatTanggal: e.target.value })}
            className="w-full max-w-xs px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};
