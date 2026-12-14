import React, { useRef, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { exportElementToPdf } from '../lib/pdfExport';
import type {
  AnyPerangkatData,
  AtpPerangkatData,
  CpPerangkatData,
  LkmData,
  ModulAjarData,
  PenilaianPerangkatData,
  PerangkatKind,
  TeacherProfile,
  TpPerangkatData,
} from '../types/sikepo';
import { FormattedUraian, formatNip } from './FormattedUraian';

interface Props {
  kind: PerangkatKind;
  data: AnyPerangkatData;
  profile: TeacherProfile;
  onBackToEdit: () => void;
}

export const PerangkatPrintPreview: React.FC<Props> = ({
  kind,
  data,
  profile,
  onBackToEdit,
}) => {
  const printRef = useRef<HTMLDivElement | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const resolveFileName = () => {
    if (kind === 'cp') return `cp-${(data as CpPerangkatData).mataPelajaran || 'dokumen'}`;
    if (kind === 'tp') return `tp-${(data as TpPerangkatData).mataPelajaran || 'dokumen'}`;
    if (kind === 'atp') return `atp-${(data as AtpPerangkatData).mataPelajaran || 'dokumen'}`;
    if (kind === 'modul_ajar')
      return `modul-ajar-${(data as ModulAjarData).judulTopik || 'dokumen'}`;
    if (kind === 'lkm') return `lkm-${(data as LkmData).judulLkm || 'dokumen'}`;
    return `penilaian-${(data as PenilaianPerangkatData).judulAsesmen || 'dokumen'}`;
  };

  const handleDownloadPdf = async () => {
    if (!printRef.current || exportingPdf) return;
    setExportingPdf(true);
    setPdfError('');
    try {
      await exportElementToPdf(printRef.current, resolveFileName());
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? `Gagal membuat file PDF: ${err.message}`
          : 'Gagal membuat file PDF. Silakan coba lagi.'
      );
    } finally {
      setExportingPdf(false);
    }
  };

  // Kop Sekolah disamakan persis dengan dokumen contoh resmi dan dikunci agar tidak berubah
  const renderKop = () => (
    <div className="mb-4">
      <img
        src="/assets/kop-sekolah-resmi.png"
        alt="Kop Resmi SMA Negeri 1 Tejakula"
        className="w-full h-auto block select-none"
      />
    </div>
  );

  const renderSignatures = (tempatTanggal: string, penyusunNama: string) => (
    <div className="print-section mt-8 pt-4 grid grid-cols-2 gap-16 text-xs">
      <div className="leading-relaxed">
        <div className="text-slate-800">Mengetahui,</div>
        <div className="font-semibold text-slate-900 mb-16">Kepala Sekolah</div>
        <div className="font-bold text-slate-900">
          {profile.namaKepalaSekolah || '________________________'}
        </div>
        <div className="font-mono-tabular text-slate-800">
          {formatNip(profile.nipKepalaSekolah)}
        </div>
      </div>

      <div className="leading-relaxed pl-10">
        <div className="text-slate-800">
          {tempatTanggal || `${profile.kota || 'Tejakula'}, 2026`}
        </div>
        <div className="font-semibold text-slate-900 mb-16">Guru Mata Pelajaran</div>
        <div className="font-bold text-slate-900">
          {penyusunNama || profile.namaGuru || '________________________'}
        </div>
        <div className="font-mono-tabular text-slate-800">{formatNip(profile.nip)}</div>
      </div>
    </div>
  );

  const renderCp = (c: CpPerangkatData) => (
    <>
      <div className="text-center mb-5">
        <h1 className="text-sm font-bold uppercase text-slate-900 tracking-wide">
          {c.judulDokumen || 'CAPAIAN PEMBELAJARAN (CP)'}
        </h1>
        {c.mataPelajaran && (
          <h2 className="text-xs font-bold uppercase text-slate-800 mt-0.5">
            {c.mataPelajaran} {c.fase ? `· ${c.fase}` : ''}
          </h2>
        )}
      </div>

      <table className="w-full text-xs mb-5">
        <tbody>
          {[
            ['Satuan Pendidikan', c.satuanPendidikan || profile.namaSekolah || 'SMA Negeri 1 Tejakula'],
            ['Mata Pelajaran', c.mataPelajaran || profile.mataPelajaran],
            ['Fase', c.fase || profile.faseKelas],
            ['Tahun Ajaran', c.tahunAjaran],
            ['Dasar Keputusan', c.dasarHukum],
            ['Nama Penyusun', c.namaPenyusun || profile.namaGuru],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="py-0.5 font-semibold w-44 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="w-full text-xs border-collapse border border-slate-900 mb-5">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-900 px-3 py-2 text-left w-44 font-bold">
              Komponen
            </th>
            <th className="border border-slate-900 px-3 py-2 text-center font-bold">Uraian</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              I. Rasional Mata Pelajaran
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top">
              <FormattedUraian text={c.rasionalMapel} />
            </td>
          </tr>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              II. Tujuan Mata Pelajaran
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top">
              <FormattedUraian text={c.tujuanMapel} />
            </td>
          </tr>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              III. Karakteristik Mata Pelajaran
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top">
              <FormattedUraian text={c.karakteristikMapel} />
            </td>
          </tr>
          {c.catatanImplementasi && (
            <tr>
              <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
                IV. Catatan Implementasi
              </td>
              <td className="border border-slate-900 px-3 py-2.5 align-top">
                <FormattedUraian text={c.catatanImplementasi} />
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="print-section mb-5">
        <div className="text-xs font-bold mb-2">
          V. Capaian Pembelajaran (CP) per Elemen
        </div>
        <table className="w-full text-xs border-collapse border border-slate-900">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-900 px-2 py-2 text-center w-10 font-bold">
                No.
              </th>
              <th className="border border-slate-900 px-3 py-2 text-left w-44 font-bold">
                Elemen
              </th>
              <th className="border border-slate-900 px-3 py-2 text-center font-bold">
                Capaian Pembelajaran
              </th>
            </tr>
          </thead>
          <tbody>
            {c.elemenRows.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="border border-slate-900 px-3 py-3 text-center text-slate-500"
                >
                  Belum ada daftar elemen CP.
                </td>
              </tr>
            ) : (
              c.elemenRows.map((row, idx) => (
                <tr key={row.id}>
                  <td className="border border-slate-900 px-2 py-2.5 text-center align-top tabular-nums">
                    {idx + 1}.
                  </td>
                  <td className="border border-slate-900 px-3 py-2.5 font-semibold align-top text-left">
                    {row.elemen || '-'}
                  </td>
                  <td className="border border-slate-900 px-3 py-2.5 align-top">
                    <FormattedUraian text={row.deskripsiCp} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {renderSignatures(c.tempatTanggal, c.namaPenyusun)}
    </>
  );

  const renderTp = (t: TpPerangkatData) => (
    <>
      <div className="text-center mb-5">
        <h1 className="text-sm font-bold uppercase text-slate-900 tracking-wide">
          {t.judulDokumen || 'TUJUAN PEMBELAJARAN (TP)'}
        </h1>
        {t.mataPelajaran && (
          <h2 className="text-xs font-bold uppercase text-slate-800 mt-0.5">
            {t.mataPelajaran} {t.faseKelas ? `· ${t.faseKelas}` : ''}
          </h2>
        )}
      </div>

      <table className="w-full text-xs mb-5">
        <tbody>
          {[
            ['Satuan Pendidikan', t.satuanPendidikan || profile.namaSekolah || 'SMA Negeri 1 Tejakula'],
            ['Mata Pelajaran', t.mataPelajaran || profile.mataPelajaran],
            ['Fase / Kelas', t.faseKelas || profile.faseKelas],
            ['Semester', t.semester],
            ['Nama Penyusun', t.namaPenyusun || profile.namaGuru],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="py-0.5 font-semibold w-44 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-section mb-5">
        <div className="text-xs font-bold mb-1.5">I. Capaian Pembelajaran (CP) Rujukan</div>
        <div className="border border-slate-900 p-3 text-xs">
          <FormattedUraian text={t.cpRujukan} />
        </div>
      </div>

      <div className="print-section mb-5">
        <div className="text-xs font-bold mb-1.5">II. Rumusan Tujuan Pembelajaran (TP)</div>
        <table className="w-full text-[11px] border-collapse border border-slate-900">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-900 px-2 py-2 text-center w-9 font-bold">No.</th>
              <th className="border border-slate-900 px-2 py-2 text-left w-20 font-bold">
                Kode TP
              </th>
              <th className="border border-slate-900 px-2 py-2 text-left w-28 font-bold">
                Elemen
              </th>
              <th className="border border-slate-900 px-2 py-2 text-left w-32 font-bold">
                Kompetensi &amp; Materi
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Rumusan Tujuan Pembelajaran
              </th>
              <th className="border border-slate-900 px-2 py-2 text-center w-14 font-bold">
                JP
              </th>
            </tr>
          </thead>
          <tbody>
            {t.tpRows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="border border-slate-900 px-3 py-3 text-center text-slate-500"
                >
                  Belum ada rumusan Tujuan Pembelajaran.
                </td>
              </tr>
            ) : (
              t.tpRows.map((row, idx) => (
                <tr key={row.id}>
                  <td className="border border-slate-900 px-2 py-2 text-center align-top tabular-nums">
                    {idx + 1}.
                  </td>
                  <td className="border border-slate-900 px-2 py-2 font-mono-tabular font-semibold align-top">
                    {row.kodeTp || '-'}
                  </td>
                  <td className="border border-slate-900 px-2 py-2 align-top text-left">
                    {row.elemen || '-'}
                  </td>
                  <td className="border border-slate-900 px-2 py-2 align-top text-left leading-relaxed">
                    <div className="font-semibold">{row.kompetensi || '-'}</div>
                    {row.lingkupMateri && (
                      <div className="text-slate-700 mt-0.5">{row.lingkupMateri}</div>
                    )}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top">
                    <FormattedUraian text={row.rumusanTp} />
                  </td>
                  <td className="border border-slate-900 px-2 py-2 text-center align-top font-mono-tabular">
                    {row.alokasiJp || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {t.catatanStrategi && (
        <div className="print-section mb-5">
          <div className="text-xs font-bold mb-1.5">III. Catatan Strategi Pembelajaran</div>
          <div className="border border-slate-900 p-3 text-xs">
            <FormattedUraian text={t.catatanStrategi} />
          </div>
        </div>
      )}

      {renderSignatures(t.tempatTanggal, t.namaPenyusun)}
    </>
  );

  const renderAtp = (a: AtpPerangkatData) => (
    <>
      <div className="text-center mb-5">
        <h1 className="text-sm font-bold uppercase text-slate-900 tracking-wide">
          {a.judulDokumen || 'ALUR TUJUAN PEMBELAJARAN (ATP)'}
        </h1>
        {a.mataPelajaran && (
          <h2 className="text-xs font-bold uppercase text-slate-800 mt-0.5">
            {a.mataPelajaran} {a.faseKelas ? `· ${a.faseKelas}` : ''}
          </h2>
        )}
      </div>

      <table className="w-full text-xs mb-5">
        <tbody>
          {[
            ['Satuan Pendidikan', a.satuanPendidikan || profile.namaSekolah || 'SMA Negeri 1 Tejakula'],
            ['Mata Pelajaran', a.mataPelajaran || profile.mataPelajaran],
            ['Fase / Kelas', a.faseKelas || profile.faseKelas],
            ['Tahun Ajaran', a.tahunAjaran],
            ['Total Alokasi Waktu', a.totalAlokasiJp],
            ['Nama Penyusun', a.namaPenyusun || profile.namaGuru],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="py-0.5 font-semibold w-44 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-section mb-5">
        <div className="text-xs font-bold mb-1.5">I. Capaian Pembelajaran (CP) Fase</div>
        <div className="border border-slate-900 p-3 text-xs">
          <FormattedUraian text={a.cpFase} />
        </div>
      </div>

      <div className="print-section mb-5">
        <div className="text-xs font-bold mb-1.5">II. Alur &amp; Urutan Tujuan Pembelajaran</div>
        <table className="w-full text-[11px] border-collapse border border-slate-900">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-900 px-2 py-2 text-center w-10 font-bold">
                Alur
              </th>
              <th className="border border-slate-900 px-2 py-2 text-left w-18 font-bold">
                Kode TP
              </th>
              <th className="border border-slate-900 px-2 py-2 text-center w-16 font-bold">
                Semester
              </th>
              <th className="border border-slate-900 px-2 py-2 text-left w-28 font-bold">
                Lingkup Materi
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Tujuan Pembelajaran
              </th>
              <th className="border border-slate-900 px-2 py-2 text-center w-14 font-bold">
                JP
              </th>
              <th className="border border-slate-900 px-2 py-2 text-left w-28 font-bold">
                Asesmen Kunci
              </th>
            </tr>
          </thead>
          <tbody>
            {a.atpRows.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="border border-slate-900 px-3 py-3 text-center text-slate-500"
                >
                  Belum ada alur tujuan pembelajaran.
                </td>
              </tr>
            ) : (
              a.atpRows.map((row, idx) => (
                <tr key={row.id}>
                  <td className="border border-slate-900 px-2 py-2 text-center align-top tabular-nums font-semibold">
                    {row.urutan ? `${row.urutan.replace(/\.$/, '')}.` : `${idx + 1}.`}
                  </td>
                  <td className="border border-slate-900 px-2 py-2 font-mono-tabular font-semibold align-top">
                    {row.kodeTp || '-'}
                  </td>
                  <td className="border border-slate-900 px-2 py-2 text-center align-top">
                    {row.semester || '-'}
                  </td>
                  <td className="border border-slate-900 px-2 py-2 align-top text-left font-medium leading-relaxed">
                    {row.lingkupMateri || '-'}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top">
                    <FormattedUraian text={row.tujuanPembelajaran} />
                  </td>
                  <td className="border border-slate-900 px-2 py-2 text-center align-top font-mono-tabular">
                    {row.alokasiJp || '-'}
                  </td>
                  <td className="border border-slate-900 px-2 py-2 align-top text-justify leading-relaxed">
                    {row.asesmenKunci || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {a.keteranganAlur && (
        <div className="print-section mb-5">
          <div className="text-xs font-bold mb-1.5">III. Keterangan Alur &amp; Pengorganisasian</div>
          <div className="border border-slate-900 p-3 text-xs">
            <FormattedUraian text={a.keteranganAlur} />
          </div>
        </div>
      )}

      {renderSignatures(a.tempatTanggal, a.namaPenyusun)}
    </>
  );

  const renderModulAjar = (m: ModulAjarData) => (
    <>
      <div className="text-center mb-5">
        <h1 className="text-sm font-bold uppercase text-slate-900 tracking-wide">MODUL AJAR</h1>
        <h2 className="text-sm font-bold uppercase text-slate-900 mt-0.5">
          {m.judulTopik || 'TOPIK PEMBELAJARAN'}
        </h2>
      </div>

      <table className="w-full text-xs mb-5">
        <tbody>
          {[
            ['Satuan Pendidikan', m.satuanPendidikan || profile.namaSekolah || 'SMA Negeri 1 Tejakula'],
            ['Mata Pelajaran', m.mataPelajaran || profile.mataPelajaran],
            ['Fase / Kelas', m.faseKelas || profile.faseKelas],
            ['Semester', m.semester],
            ['Alokasi Waktu', m.alokasiWaktu],
            ['Nama Penyusun', m.namaPenyusun || profile.namaGuru],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="py-0.5 font-semibold w-44 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="w-full text-xs border-collapse border border-slate-900">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-900 px-3 py-2 text-left w-44 font-bold">
              Komponen
            </th>
            <th className="border border-slate-900 px-3 py-2 text-center font-bold">Uraian</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              I. Capaian Pembelajaran (CP)
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top space-y-1.5">
              {m.dasarCp && (
                <div className="font-bold text-justify leading-relaxed">{m.dasarCp}</div>
              )}
              <FormattedUraian text={m.capaianPembelajaran} />
            </td>
          </tr>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              II. Lingkup Materi
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top">
              <FormattedUraian text={m.lingkupMateri} />
            </td>
          </tr>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              III. Tujuan Pembelajaran
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top">
              <FormattedUraian text={m.tujuanPembelajaran} />
            </td>
          </tr>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              IV. Langkah-Langkah Pembelajaran
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top space-y-3">
              <div>
                <div className="font-bold mb-1">
                  Kegiatan Pendahuluan ({m.durasiPendahuluan || '15 menit'})
                </div>
                <FormattedUraian text={m.kegiatanPendahuluan} />
              </div>
              <div>
                <div className="font-bold mb-1">
                  Kegiatan Inti ({m.durasiInti || '60 menit'})
                </div>
                <FormattedUraian text={m.kegiatanInti} />
              </div>
              <div>
                <div className="font-bold mb-1">
                  Kegiatan Penutup dan Refleksi ({m.durasiPenutup || '15 menit'})
                </div>
                <FormattedUraian text={m.kegiatanPenutup} />
              </div>
            </td>
          </tr>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              V. Rencana Asesmen
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top space-y-3">
              <div>
                <div className="font-bold mb-1">Asesmen di awal pembelajaran</div>
                <FormattedUraian text={m.asesmenAwal} />
              </div>
              <div>
                <div className="font-bold mb-1.5">
                  Asesmen Formatif (Selama Proses Pembelajaran)
                </div>
                <div className="space-y-2.5">
                  <div>
                    <div className="font-semibold mb-0.5">1. Aspek Sikap</div>
                    <FormattedUraian text={m.asesmenSikap} />
                  </div>
                  <div>
                    <div className="font-semibold mb-0.5">2. Aspek Pengetahuan</div>
                    <FormattedUraian text={m.asesmenPengetahuan} />
                  </div>
                  <div>
                    <div className="font-semibold mb-0.5">3. Aspek Keterampilan</div>
                    <FormattedUraian text={m.asesmenKeterampilan} />
                  </div>
                </div>
              </div>
            </td>
          </tr>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              VI. Lampiran
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top">
              <FormattedUraian text={m.lampiran} />
            </td>
          </tr>
          <tr>
            <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
              VII. Daftar Pustaka
            </td>
            <td className="border border-slate-900 px-3 py-2.5 align-top">
              <FormattedUraian text={m.daftarPustaka} />
            </td>
          </tr>
        </tbody>
      </table>

      {renderSignatures(m.tempatTanggal, m.namaPenyusun)}
    </>
  );

  const renderLkm = (l: LkmData) => {
    const cols = l.tabelPengamatanHeader
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);

    return (
      <>
        <div className="text-center mb-5">
          <h1 className="text-sm font-bold uppercase text-slate-900 tracking-wide">
            {l.judulLkm || 'LEMBAR KERJA MURID (LKM)'}
          </h1>
          {l.topikMateri && (
            <h2 className="text-xs font-bold uppercase text-slate-800 mt-0.5">{l.topikMateri}</h2>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-5 text-xs items-start">
          <table className="w-full">
            <tbody>
              <tr>
                <td className="py-0.5 font-semibold w-32 align-top">Satuan Pendidikan</td>
                <td className="py-0.5 w-3 align-top">:</td>
                <td className="py-0.5 align-top">{l.satuanPendidikan || 'SMA Negeri 1 Tejakula'}</td>
              </tr>
              <tr>
                <td className="py-0.5 font-semibold align-top">Mata Pelajaran</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 align-top">{l.mataPelajaran || '-'}</td>
              </tr>
              <tr>
                <td className="py-0.5 font-semibold align-top">Fase / Kelas</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 align-top">{l.faseKelas || '-'}</td>
              </tr>
              <tr>
                <td className="py-0.5 font-semibold align-top">Semester</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 align-top">{l.semester || '-'}</td>
              </tr>
              <tr>
                <td className="py-0.5 font-semibold align-top">Alokasi Waktu</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 align-top">
                  {l.alokasiWaktu || '-'} ({l.jenisPengerjaan})
                </td>
              </tr>
            </tbody>
          </table>

          <div className="border border-slate-900 p-3">
            <div className="font-bold border-b border-slate-400 pb-1 mb-2">
              Identitas Murid / Kelompok
            </div>
            <table className="w-full text-xs">
              <tbody>
                <tr>
                  <td className="py-1 w-28 font-medium">Nama / Anggota</td>
                  <td className="py-1 w-3">:</td>
                  <td className="py-1 border-b border-dotted border-slate-500" />
                </tr>
                <tr>
                  <td className="py-1 font-medium">Kelas / Kelompok</td>
                  <td className="py-1">:</td>
                  <td className="py-1 border-b border-dotted border-slate-500" />
                </tr>
                <tr>
                  <td className="py-1 font-medium">Tanggal</td>
                  <td className="py-1">:</td>
                  <td className="py-1 border-b border-dotted border-slate-500" />
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <table className="w-full text-xs border-collapse border border-slate-900 mb-5">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-900 px-3 py-2 text-left w-44 font-bold">
                Komponen LKM
              </th>
              <th className="border border-slate-900 px-3 py-2 text-center font-bold">
                Uraian &amp; Aktivitas
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
                I. Tujuan Aktivitas
              </td>
              <td className="border border-slate-900 px-3 py-2.5 align-top">
                <FormattedUraian text={l.tujuanAktivitas} />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
                II. Alat, Bahan &amp; Media
              </td>
              <td className="border border-slate-900 px-3 py-2.5 align-top">
                <FormattedUraian text={l.alatBahan} />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
                III. Petunjuk Pengerjaan
              </td>
              <td className="border border-slate-900 px-3 py-2.5 align-top">
                <FormattedUraian text={l.petunjukKerja} />
              </td>
            </tr>
            <tr>
              <td className="border border-slate-900 px-3 py-2.5 font-bold align-top">
                IV. Langkah Aktivitas
              </td>
              <td className="border border-slate-900 px-3 py-2.5 align-top">
                <FormattedUraian text={l.langkahAktivitas} />
              </td>
            </tr>
          </tbody>
        </table>

        {cols.length > 0 && (
          <div className="print-section mb-5">
            <div className="text-xs font-bold mb-1.5">V. Tabel Hasil Pengamatan / Praktik</div>
            <table className="w-full text-xs border-collapse border border-slate-900">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-900 px-2 py-2 text-center w-10 font-bold">
                    No.
                  </th>
                  {cols.map((col, idx) => (
                    <th key={idx} className="border border-slate-900 px-2.5 py-2 text-left font-bold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4].map((rowIdx) => (
                  <tr key={rowIdx}>
                    <td className="border border-slate-900 px-2 py-3.5 text-center tabular-nums">
                      {rowIdx}.
                    </td>
                    {cols.map((_, cIdx) => (
                      <td key={cIdx} className="border border-slate-900 px-2.5 py-3.5" />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="print-section mb-5">
          <div className="text-xs font-bold mb-2">VI. Pertanyaan Diskusi &amp; Analisis</div>
          <div className="space-y-3 text-xs">
            {l.pertanyaanDiskusi.length === 0 ? (
              <div className="text-slate-500 italic">Belum ada pertanyaan diskusi.</div>
            ) : (
              l.pertanyaanDiskusi.map((q, idx) => {
                const cleanQuestion = q.pertanyaan.replace(/^\d+[\.\)]\s*/, '');
                return (
                  <div key={q.id} className="pdf-break-item border border-slate-900 p-3">
                    <div className="flex items-start gap-2 font-semibold text-slate-900">
                      <span className="min-w-[1.35rem] shrink-0 tabular-nums leading-relaxed">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 text-justify leading-relaxed">
                        {cleanQuestion || '-'}
                      </div>
                    </div>
                    <div className="mt-2.5 ml-6 border-b border-dotted border-slate-400 h-5" />
                    <div className="mt-2 ml-6 border-b border-dotted border-slate-400 h-5" />
                    {q.petunjukJawaban && (
                      <div className="mt-2 ml-6 text-[10px] text-slate-600 text-justify leading-relaxed">
                        <strong>Acuan Guru:</strong> {q.petunjukJawaban}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="print-section border border-slate-900 p-3.5 text-xs space-y-4">
          <div>
            <div className="font-bold mb-1">VII. Refleksi Murid</div>
            <FormattedUraian text={l.refleksiMurid} />
          </div>
          <div className="h-8 border-b border-dotted border-slate-400" />
          <div className="flex justify-between pt-2">
            <span>Nilai / Skor: ___________</span>
            <span>Umpan Balik &amp; Paraf Guru: _______________________</span>
          </div>
        </div>
      </>
    );
  };

  const renderPenilaian = (p: PenilaianPerangkatData) => (
    <>
      <div className="text-center mb-5">
        <h1 className="text-sm font-bold uppercase text-slate-900 tracking-wide">
          {p.judulAsesmen || 'INSTRUMEN & RUBRIK PENILAIAN'}
        </h1>
        <h2 className="text-xs font-semibold uppercase text-slate-700 mt-0.5">
          {p.jenisAsesmen} {p.topikMateri ? `· ${p.topikMateri}` : ''}
        </h2>
      </div>

      <table className="w-full text-xs mb-5">
        <tbody>
          {[
            ['Satuan Pendidikan', p.satuanPendidikan || profile.namaSekolah || 'SMA Negeri 1 Tejakula'],
            ['Mata Pelajaran', p.mataPelajaran || profile.mataPelajaran],
            ['Fase / Kelas', p.faseKelas || profile.faseKelas],
            ['Semester', p.semester],
            ['Nama Penyusun', p.namaPenyusun || profile.namaGuru],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="py-0.5 font-semibold w-44 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-section mb-5">
        <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2.5">
          A. Asesmen Awal / Diagnostik
        </h3>
        <div className="text-xs">
          <FormattedUraian text={p.pertanyaanAsesmenAwal} />
        </div>
      </div>

      <div className="print-section mb-5">
        <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2.5">
          B. Rubrik Observasi Sikap
        </h3>
        {p.indikatorSikap && (
          <FormattedUraian text={p.indikatorSikap} className="text-xs mb-2.5" />
        )}
        <table className="w-full text-[11px] border-collapse border border-slate-900">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-900 px-2 py-2 text-center w-9 font-bold">No.</th>
              <th className="border border-slate-900 px-2.5 py-2 text-left w-36 font-bold">
                Aspek Sikap
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Skor 4 (Sangat Baik)
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Skor 3 (Baik)
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Skor 2 (Cukup)
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Skor 1 (Perlu Bimbingan)
              </th>
            </tr>
          </thead>
          <tbody>
            {p.rubrikSikap.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="border border-slate-900 px-3 py-3 text-center text-slate-500"
                >
                  Belum ada kriteria rubrik sikap.
                </td>
              </tr>
            ) : (
              p.rubrikSikap.map((r, idx) => (
                <tr key={r.id}>
                  <td className="border border-slate-900 px-2 py-2 text-center align-top tabular-nums">
                    {idx + 1}.
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold align-top text-left">
                    {r.aspek || '-'}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor4 || '-'}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor3 || '-'}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor2 || '-'}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor1 || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="print-section mb-5">
        <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2.5">
          C. Instrumen Penilaian Pengetahuan
        </h3>
        <div className="space-y-3 text-xs">
          {p.soalPengetahuan.length === 0 ? (
            <div className="text-slate-500 italic">Belum ada butir soal pengetahuan.</div>
          ) : (
            p.soalPengetahuan.map((s, idx) => {
              const cleanSoal = s.pertanyaan.replace(/^\d+[\.\)]\s*/, '');
              return (
                <div key={s.id} className="pdf-break-item border border-slate-900 p-3">
                  <div className="flex items-start gap-2 font-semibold">
                    <span className="min-w-[1.35rem] shrink-0 tabular-nums leading-relaxed">
                      {idx + 1}.
                    </span>
                    <div className="flex-1 text-justify leading-relaxed">{cleanSoal || '-'}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-2 pl-6">
                    {(
                      [
                        ['A', s.pilihanA],
                        ['B', s.pilihanB],
                        ['C', s.pilihanC],
                        ['D', s.pilihanD],
                      ] as const
                    ).map(([opt, text]) => (
                      <div key={opt} className="flex items-start gap-1.5">
                        <span className="min-w-[1.1rem] shrink-0 font-medium">{opt}.</span>
                        <span className="flex-1 text-justify leading-snug">{text || '-'}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 pl-6 text-[11px] text-slate-600 font-mono-tabular">
                    Kunci: {s.kunciJawaban} · Level Kognitif: {s.levelBloom} · Bobot: {s.bobot}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="print-section mb-5">
        <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2.5">
          D. Rubrik Penilaian Keterampilan (Unjuk Kerja)
        </h3>
        <table className="w-full text-[11px] border-collapse border border-slate-900 mb-3">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-900 px-2 py-2 text-center w-9 font-bold">No.</th>
              <th className="border border-slate-900 px-2.5 py-2 text-left w-36 font-bold">
                Kriteria Unjuk Kerja
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Skor 4 (Sangat Terampil)
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Skor 3 (Terampil)
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Skor 2 (Cukup)
              </th>
              <th className="border border-slate-900 px-2.5 py-2 text-center font-bold">
                Skor 1 (Kurang)
              </th>
            </tr>
          </thead>
          <tbody>
            {p.rubrikKeterampilan.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="border border-slate-900 px-3 py-3 text-center text-slate-500"
                >
                  Belum ada kriteria rubrik keterampilan.
                </td>
              </tr>
            ) : (
              p.rubrikKeterampilan.map((r, idx) => (
                <tr key={r.id}>
                  <td className="border border-slate-900 px-2 py-2 text-center align-top tabular-nums">
                    {idx + 1}.
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 font-semibold align-top text-left">
                    {r.aspek || '-'}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor4 || '-'}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor3 || '-'}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor2 || '-'}
                  </td>
                  <td className="border border-slate-900 px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor1 || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {p.pedomanPenskoran && (
          <div className="text-xs bg-slate-50 border border-slate-900 p-3">
            <div className="font-bold mb-1">Pedoman Penskoran &amp; KKTP:</div>
            <FormattedUraian text={p.pedomanPenskoran} />
          </div>
        )}
      </div>

      {renderSignatures(p.tempatTanggal, p.namaPenyusun)}
    </>
  );

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div className="space-y-1">
          <div className="text-xs text-slate-600">
            Pratinjau Dokumen Resmi A4 — klik <strong>Simpan PDF</strong> untuk mengunduh file PDF langsung.
          </div>
          {pdfError && <div className="text-xs font-medium text-red-700">{pdfError}</div>}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBackToEdit}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Kembali ke Editor
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={exportingPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{exportingPdf ? 'Menyiapkan PDF...' : 'Simpan PDF'}</span>
          </button>
        </div>
      </div>

      <div
        ref={printRef}
        className="print-only-container max-w-[210mm] mx-auto bg-white border border-slate-200 rounded-xl p-10 text-slate-900 shadow-xs"
      >
        {renderKop()}
        {kind === 'cp' && renderCp(data as CpPerangkatData)}
        {kind === 'tp' && renderTp(data as TpPerangkatData)}
        {kind === 'atp' && renderAtp(data as AtpPerangkatData)}
        {kind === 'modul_ajar' && renderModulAjar(data as ModulAjarData)}
        {kind === 'lkm' && renderLkm(data as LkmData)}
        {kind === 'penilaian' && renderPenilaian(data as PenilaianPerangkatData)}
      </div>
    </div>
  );
};
