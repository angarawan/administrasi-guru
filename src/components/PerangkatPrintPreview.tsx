import React, { useRef, useState } from 'react';
import { CloudUpload, Download, ExternalLink, Printer } from 'lucide-react';
import {
  findDriveFileByName,
  getAccessToken,
  signInWithGoogleDrive,
  uploadPdfToDrive,
  type DriveFileItem,
} from '../lib/googleDrive';
import { exportElementToPdf, generatePdfDocument } from '../lib/pdfExport';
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
import { DriveConfirmModal } from './DriveConfirmModal';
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
  const [uploadingDrive, setUploadingDrive] = useState(false);
  const [driveSuccess, setDriveSuccess] = useState<DriveFileItem | null>(null);
  const [pendingOverwrite, setPendingOverwrite] = useState<{
    token: string;
    folderId: string;
    existingFile: DriveFileItem;
    pdfBlob: Blob;
    fileName: string;
  } | null>(null);

  const resolveFileName = () => {
    if (kind === 'cp') return `cp-${(data as CpPerangkatData).mataPelajaran || 'dokumen'}`;
    if (kind === 'tp') return `tp-${(data as TpPerangkatData).mataPelajaran || 'dokumen'}`;
    if (kind === 'atp') return `atp-${(data as AtpPerangkatData).mataPelajaran || 'dokumen'}`;
    if (kind === 'modul_ajar')
      return `modul-ajar-${(data as ModulAjarData).judulTopik || 'dokumen'}`;
    if (kind === 'lkm') return `lkm-${(data as LkmData).judulLkm || 'dokumen'}`;
    return `penilaian-${(data as PenilaianPerangkatData).judulAsesmen || 'dokumen'}`;
  };

  const buildSafePdfName = () => {
    const cleaned = resolveFileName()
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\-_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    return `${cleaned || 'dokumen-sikepo'}.pdf`;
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

  const handleUploadPdfToDrive = async () => {
    if (!printRef.current || uploadingDrive) return;
    setUploadingDrive(true);
    setPdfError('');
    setDriveSuccess(null);
    try {
      let token = getAccessToken();
      if (!token) {
        const res = await signInWithGoogleDrive();
        token = res.accessToken;
      }
      const pdf = await generatePdfDocument(printRef.current);
      const pdfBlob = pdf.output('blob');
      const fileName = buildSafePdfName();
      const { folderId, existingFile } = await findDriveFileByName(token, fileName);
      if (existingFile) {
        setUploadingDrive(false);
        setPendingOverwrite({ token, folderId, existingFile, pdfBlob, fileName });
        return;
      }
      const uploaded = await uploadPdfToDrive(token, pdfBlob, fileName, folderId);
      setDriveSuccess(uploaded);
    } catch (err) {
      setPdfError(
        err instanceof Error ? err.message : 'Gagal mengunggah PDF ke Google Drive.'
      );
    } finally {
      setUploadingDrive(false);
    }
  };

  const handleConfirmOverwritePdf = async () => {
    if (!pendingOverwrite) return;
    setUploadingDrive(true);
    setPdfError('');
    try {
      const uploaded = await uploadPdfToDrive(
        pendingOverwrite.token,
        pendingOverwrite.pdfBlob,
        pendingOverwrite.fileName,
        pendingOverwrite.folderId,
        pendingOverwrite.existingFile.id
      );
      setDriveSuccess(uploaded);
      setPendingOverwrite(null);
    } catch (err) {
      setPdfError(
        err instanceof Error ? err.message : 'Gagal memperbarui PDF di Google Drive.'
      );
      setPendingOverwrite(null);
    } finally {
      setUploadingDrive(false);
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
    <div className="print-section pdf-break-item mt-8 pt-4 grid grid-cols-2 gap-16 text-[12pt] text-black">
      <div className="leading-[1.5]">
        <div>Mengetahui,</div>
        <div className="font-bold mb-16">Kepala Sekolah</div>
        <div className="font-bold underline">
          {profile.namaKepalaSekolah || '________________________'}
        </div>
        <div>
          {formatNip(profile.nipKepalaSekolah)}
        </div>
      </div>

      <div className="leading-[1.5] pl-10">
        <div>
          {tempatTanggal || `${profile.kota || 'Tejakula'}, 2026`}
        </div>
        <div className="font-bold mb-16">Guru Mata Pelajaran</div>
        <div className="font-bold underline">
          {penyusunNama || profile.namaGuru || '________________________'}
        </div>
        <div>{formatNip(profile.nip)}</div>
      </div>
    </div>
  );

  const renderCp = (c: CpPerangkatData) => (
    <>
      <div className="text-center mb-5">
        <h1 className="text-[14pt] font-bold uppercase text-black tracking-wide">
          {c.judulDokumen || 'CAPAIAN PEMBELAJARAN (CP)'}
        </h1>
        {c.mataPelajaran && (
          <h2 className="text-[12pt] font-bold uppercase text-black mt-0.5">
            {c.mataPelajaran} {c.fase ? `· ${c.fase}` : ''}
          </h2>
        )}
      </div>

      <table className="w-full text-[12pt] text-black mb-5">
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
              <td className="py-0.5 font-bold w-48 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="w-full text-[12pt] border-collapse border border-black mb-5">
        <thead>
          <tr>
            <th className="border border-black px-3 py-2 text-left w-48 font-bold">
              Komponen
            </th>
            <th className="border border-black px-3 py-2 text-center font-bold">Uraian</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              I. Rasional Mata Pelajaran
            </td>
            <td className="border border-black px-3 py-2.5 align-top">
              <FormattedUraian text={c.rasionalMapel} />
            </td>
          </tr>
          <tr>
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              II. Tujuan Mata Pelajaran
            </td>
            <td className="border border-black px-3 py-2.5 align-top">
              <FormattedUraian text={c.tujuanMapel} />
            </td>
          </tr>
          <tr>
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              III. Karakteristik Mata Pelajaran
            </td>
            <td className="border border-black px-3 py-2.5 align-top">
              <FormattedUraian text={c.karakteristikMapel} />
            </td>
          </tr>
          {c.catatanImplementasi && (
            <tr>
              <td className="border border-black px-3 py-2.5 font-bold align-top">
                IV. Catatan Implementasi
              </td>
              <td className="border border-black px-3 py-2.5 align-top">
                <FormattedUraian text={c.catatanImplementasi} />
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="print-section mb-5">
        <div className="text-[12pt] font-bold text-black mb-2">
          V. Capaian Pembelajaran (CP) per Elemen
        </div>
        <table className="w-full text-[11pt] border-collapse border border-black">
          <thead>
            <tr>
              <th className="border border-black px-2 py-2 text-center w-10 font-bold">
                No.
              </th>
              <th className="border border-black px-3 py-2 text-left w-44 font-bold">
                Elemen
              </th>
              <th className="border border-black px-3 py-2 text-center font-bold">
                Capaian Pembelajaran
              </th>
            </tr>
          </thead>
          <tbody>
            {c.elemenRows.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="border border-black px-3 py-3 text-center text-slate-600"
                >
                  Belum ada daftar elemen CP.
                </td>
              </tr>
            ) : (
              c.elemenRows.map((row, idx) => (
                <tr key={row.id}>
                  <td className="border border-black px-2 py-2.5 text-center align-top">
                    {idx + 1}.
                  </td>
                  <td className="border border-black px-3 py-2.5 font-bold align-top text-left">
                    {row.elemen || '-'}
                  </td>
                  <td className="border border-black px-3 py-2.5 align-top">
                    <FormattedUraian text={row.deskripsiCp} className="text-[11pt] leading-[1.45]" />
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
        <h1 className="text-[14pt] font-bold uppercase text-black tracking-wide">
          {t.judulDokumen || 'TUJUAN PEMBELAJARAN (TP)'}
        </h1>
        {t.mataPelajaran && (
          <h2 className="text-[12pt] font-bold uppercase text-black mt-0.5">
            {t.mataPelajaran} {t.faseKelas ? `· ${t.faseKelas}` : ''}
          </h2>
        )}
      </div>

      <table className="w-full text-[12pt] text-black mb-5">
        <tbody>
          {[
            ['Satuan Pendidikan', t.satuanPendidikan || profile.namaSekolah || 'SMA Negeri 1 Tejakula'],
            ['Mata Pelajaran', t.mataPelajaran || profile.mataPelajaran],
            ['Fase / Kelas', t.faseKelas || profile.faseKelas],
            ['Semester', t.semester],
            ['Nama Penyusun', t.namaPenyusun || profile.namaGuru],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="py-0.5 font-bold w-48 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-section mb-5">
        <div className="text-[12pt] font-bold text-black mb-1.5">I. Capaian Pembelajaran (CP) Rujukan</div>
        <FormattedUraian text={t.cpRujukan} className="text-[12pt] text-black" />
      </div>

      <div className="print-section mb-5">
        <div className="text-[12pt] font-bold text-black mb-1.5">II. Rumusan Tujuan Pembelajaran (TP)</div>
        <table className="w-full text-[10.5pt] border-collapse border border-black">
          <thead>
            <tr>
              <th className="border border-black px-2 py-2 text-center w-9 font-bold">No.</th>
              <th className="border border-black px-2 py-2 text-left w-20 font-bold">
                Kode TP
              </th>
              <th className="border border-black px-2 py-2 text-left w-28 font-bold">
                Elemen
              </th>
              <th className="border border-black px-2 py-2 text-left w-32 font-bold">
                Kompetensi &amp; Materi
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Rumusan Tujuan Pembelajaran
              </th>
              <th className="border border-black px-2 py-2 text-center w-14 font-bold">
                JP
              </th>
            </tr>
          </thead>
          <tbody>
            {t.tpRows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="border border-black px-3 py-3 text-center text-slate-600"
                >
                  Belum ada rumusan Tujuan Pembelajaran.
                </td>
              </tr>
            ) : (
              t.tpRows.map((row, idx) => (
                <tr key={row.id}>
                  <td className="border border-black px-2 py-2 text-center align-top">
                    {idx + 1}.
                  </td>
                  <td className="border border-black px-2 py-2 font-bold align-top">
                    {row.kodeTp || '-'}
                  </td>
                  <td className="border border-black px-2 py-2 align-top text-left">
                    {row.elemen || '-'}
                  </td>
                  <td className="border border-black px-2 py-2 align-top text-left leading-relaxed">
                    <div className="font-bold">{row.kompetensi || '-'}</div>
                    {row.lingkupMateri && (
                      <div className="mt-0.5">{row.lingkupMateri}</div>
                    )}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top">
                    <FormattedUraian text={row.rumusanTp} className="text-[10.5pt] leading-[1.4]" />
                  </td>
                  <td className="border border-black px-2 py-2 text-center align-top">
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
          <div className="text-[12pt] font-bold text-black mb-1.5">III. Catatan Strategi Pembelajaran</div>
          <FormattedUraian text={t.catatanStrategi} className="text-[12pt] text-black" />
        </div>
      )}

      {renderSignatures(t.tempatTanggal, t.namaPenyusun)}
    </>
  );

  const renderAtp = (a: AtpPerangkatData) => (
    <>
      <div className="text-center mb-5">
        <h1 className="text-[14pt] font-bold uppercase text-black tracking-wide">
          {a.judulDokumen || 'ALUR TUJUAN PEMBELAJARAN (ATP)'}
        </h1>
        {a.mataPelajaran && (
          <h2 className="text-[12pt] font-bold uppercase text-black mt-0.5">
            {a.mataPelajaran} {a.faseKelas ? `· ${a.faseKelas}` : ''}
          </h2>
        )}
      </div>

      <table className="w-full text-[12pt] text-black mb-5">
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
              <td className="py-0.5 font-bold w-48 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-section mb-5">
        <div className="text-[12pt] font-bold text-black mb-1.5">I. Capaian Pembelajaran (CP) Fase</div>
        <FormattedUraian text={a.cpFase} className="text-[12pt] text-black" />
      </div>

      <div className="print-section mb-5">
        <div className="text-[12pt] font-bold text-black mb-1.5">II. Alur &amp; Urutan Tujuan Pembelajaran</div>
        <table className="w-full text-[10.5pt] border-collapse border border-black">
          <thead>
            <tr>
              <th className="border border-black px-2 py-2 text-center w-10 font-bold">
                Alur
              </th>
              <th className="border border-black px-2 py-2 text-left w-18 font-bold">
                Kode TP
              </th>
              <th className="border border-black px-2 py-2 text-center w-16 font-bold">
                Semester
              </th>
              <th className="border border-black px-2 py-2 text-left w-28 font-bold">
                Lingkup Materi
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Tujuan Pembelajaran
              </th>
              <th className="border border-black px-2 py-2 text-center w-14 font-bold">
                JP
              </th>
              <th className="border border-black px-2 py-2 text-left w-28 font-bold">
                Asesmen Kunci
              </th>
            </tr>
          </thead>
          <tbody>
            {a.atpRows.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="border border-black px-3 py-3 text-center text-slate-600"
                >
                  Belum ada alur tujuan pembelajaran.
                </td>
              </tr>
            ) : (
              a.atpRows.map((row, idx) => (
                <tr key={row.id}>
                  <td className="border border-black px-2 py-2 text-center align-top font-bold">
                    {row.urutan ? `${row.urutan.replace(/\.$/, '')}.` : `${idx + 1}.`}
                  </td>
                  <td className="border border-black px-2 py-2 font-bold align-top">
                    {row.kodeTp || '-'}
                  </td>
                  <td className="border border-black px-2 py-2 text-center align-top">
                    {row.semester || '-'}
                  </td>
                  <td className="border border-black px-2 py-2 align-top text-left leading-relaxed">
                    {row.lingkupMateri || '-'}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top">
                    <FormattedUraian text={row.tujuanPembelajaran} className="text-[10.5pt] leading-[1.4]" />
                  </td>
                  <td className="border border-black px-2 py-2 text-center align-top">
                    {row.alokasiJp || '-'}
                  </td>
                  <td className="border border-black px-2 py-2 align-top text-justify leading-relaxed">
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
          <div className="text-[12pt] font-bold text-black mb-1.5">III. Keterangan Alur &amp; Pengorganisasian</div>
          <FormattedUraian text={a.keteranganAlur} className="text-[12pt] text-black" />
        </div>
      )}

      {renderSignatures(a.tempatTanggal, a.namaPenyusun)}
    </>
  );

  const renderModulAjar = (m: ModulAjarData) => (
    <>
      <div className="text-center mb-5">
        <h1 className="text-[14pt] font-bold uppercase text-black tracking-wide">MODUL AJAR</h1>
        <h2 className="text-[13pt] font-bold uppercase text-black mt-0.5">
          {m.judulTopik || 'TOPIK PEMBELAJARAN'}
        </h2>
      </div>

      <table className="w-full text-[12pt] text-black mb-5">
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
              <td className="py-0.5 font-bold w-48 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="w-full text-[12pt] border-collapse border border-black">
        <thead>
          <tr>
            <th className="border border-black px-3 py-2 text-left w-48 font-bold">
              Komponen
            </th>
            <th className="border border-black px-3 py-2 text-center font-bold">Uraian</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              I. Capaian Pembelajaran (CP)
            </td>
            <td className="border border-black px-3 py-2.5 align-top space-y-1.5">
              {m.dasarCp && (
                <div className="font-bold text-justify leading-[1.5]">{m.dasarCp}</div>
              )}
              <FormattedUraian text={m.capaianPembelajaran} />
            </td>
          </tr>
          <tr>
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              II. Lingkup Materi
            </td>
            <td className="border border-black px-3 py-2.5 align-top">
              <FormattedUraian text={m.lingkupMateri} />
            </td>
          </tr>
          <tr>
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              III. Tujuan Pembelajaran
            </td>
            <td className="border border-black px-3 py-2.5 align-top">
              <FormattedUraian text={m.tujuanPembelajaran} />
            </td>
          </tr>
          <tr>
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              IV. Langkah-Langkah Pembelajaran
            </td>
            <td className="border border-black px-3 py-2.5 align-top space-y-3">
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
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              V. Rencana Asesmen
            </td>
            <td className="border border-black px-3 py-2.5 align-top space-y-3">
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
                    <div className="font-bold mb-0.5">1. Aspek Sikap</div>
                    <FormattedUraian text={m.asesmenSikap} />
                  </div>
                  <div>
                    <div className="font-bold mb-0.5">2. Aspek Pengetahuan</div>
                    <FormattedUraian text={m.asesmenPengetahuan} />
                  </div>
                  <div>
                    <div className="font-bold mb-0.5">3. Aspek Keterampilan</div>
                    <FormattedUraian text={m.asesmenKeterampilan} />
                  </div>
                </div>
              </div>
            </td>
          </tr>
          <tr>
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              VI. Lampiran
            </td>
            <td className="border border-black px-3 py-2.5 align-top">
              <FormattedUraian text={m.lampiran} />
            </td>
          </tr>
          <tr>
            <td className="border border-black px-3 py-2.5 font-bold align-top">
              VII. Daftar Pustaka
            </td>
            <td className="border border-black px-3 py-2.5 align-top">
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
          <h1 className="text-[14pt] font-bold uppercase text-black tracking-wide">
            {l.judulLkm || 'LEMBAR KERJA MURID (LKM)'}
          </h1>
          {l.topikMateri && (
            <h2 className="text-[12pt] font-bold uppercase text-black mt-0.5">{l.topikMateri}</h2>
          )}
        </div>

        <div className="grid grid-cols-2 gap-6 mb-5 text-[12pt] text-black items-start">
          <table className="w-full">
            <tbody>
              <tr>
                <td className="py-0.5 font-bold w-36 align-top">Satuan Pendidikan</td>
                <td className="py-0.5 w-3 align-top">:</td>
                <td className="py-0.5 align-top">{l.satuanPendidikan || 'SMA Negeri 1 Tejakula'}</td>
              </tr>
              <tr>
                <td className="py-0.5 font-bold align-top">Mata Pelajaran</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 align-top">{l.mataPelajaran || '-'}</td>
              </tr>
              <tr>
                <td className="py-0.5 font-bold align-top">Fase / Kelas</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 align-top">{l.faseKelas || '-'}</td>
              </tr>
              <tr>
                <td className="py-0.5 font-bold align-top">Semester</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 align-top">{l.semester || '-'}</td>
              </tr>
              <tr>
                <td className="py-0.5 font-bold align-top">Alokasi Waktu</td>
                <td className="py-0.5 align-top">:</td>
                <td className="py-0.5 align-top">
                  {l.alokasiWaktu || '-'} ({l.jenisPengerjaan})
                </td>
              </tr>
            </tbody>
          </table>

          <div>
            <div className="font-bold pb-1 mb-1">
              Identitas Murid / Kelompok
            </div>
            <table className="w-full text-[12pt]">
              <tbody>
                <tr>
                  <td className="py-1 w-32 font-bold">Nama / Anggota</td>
                  <td className="py-1 w-3">:</td>
                  <td className="py-1 border-b border-dotted border-black" />
                </tr>
                <tr>
                  <td className="py-1 font-bold">Kelas / Kelompok</td>
                  <td className="py-1">:</td>
                  <td className="py-1 border-b border-dotted border-black" />
                </tr>
                <tr>
                  <td className="py-1 font-bold">Tanggal</td>
                  <td className="py-1">:</td>
                  <td className="py-1 border-b border-dotted border-black" />
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <table className="w-full text-[12pt] border-collapse border border-black mb-5">
          <thead>
            <tr>
              <th className="border border-black px-3 py-2 text-left w-48 font-bold">
                Komponen LKM
              </th>
              <th className="border border-black px-3 py-2 text-center font-bold">
                Uraian &amp; Aktivitas
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black px-3 py-2.5 font-bold align-top">
                I. Tujuan Aktivitas
              </td>
              <td className="border border-black px-3 py-2.5 align-top">
                <FormattedUraian text={l.tujuanAktivitas} />
              </td>
            </tr>
            <tr>
              <td className="border border-black px-3 py-2.5 font-bold align-top">
                II. Alat, Bahan &amp; Media
              </td>
              <td className="border border-black px-3 py-2.5 align-top">
                <FormattedUraian text={l.alatBahan} />
              </td>
            </tr>
            <tr>
              <td className="border border-black px-3 py-2.5 font-bold align-top">
                III. Petunjuk Pengerjaan
              </td>
              <td className="border border-black px-3 py-2.5 align-top">
                <FormattedUraian text={l.petunjukKerja} />
              </td>
            </tr>
            <tr>
              <td className="border border-black px-3 py-2.5 font-bold align-top">
                IV. Langkah Aktivitas
              </td>
              <td className="border border-black px-3 py-2.5 align-top">
                <FormattedUraian text={l.langkahAktivitas} />
              </td>
            </tr>
          </tbody>
        </table>

        {cols.length > 0 && (
          <div className="print-section mb-5">
            <div className="text-[12pt] font-bold text-black mb-1.5">V. Tabel Hasil Pengamatan / Praktik</div>
            <table className="w-full text-[11pt] border-collapse border border-black">
              <thead>
                <tr>
                  <th className="border border-black px-2 py-2 text-center w-10 font-bold">
                    No.
                  </th>
                  {cols.map((col, idx) => (
                    <th key={idx} className="border border-black px-2.5 py-2 text-left font-bold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4].map((rowIdx) => (
                  <tr key={rowIdx}>
                    <td className="border border-black px-2 py-3.5 text-center">
                      {rowIdx}.
                    </td>
                    {cols.map((_, cIdx) => (
                      <td key={cIdx} className="border border-black px-2.5 py-3.5" />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="print-section mb-5">
          <div className="text-[12pt] font-bold text-black mb-2">VI. Pertanyaan Diskusi &amp; Analisis</div>
          <div className="space-y-4 text-[12pt] text-black">
            {l.pertanyaanDiskusi.length === 0 ? (
              <div className="text-slate-600 italic">Belum ada pertanyaan diskusi.</div>
            ) : (
              l.pertanyaanDiskusi.map((q, idx) => {
                const cleanQuestion = q.pertanyaan.replace(/^\d+[\.\)]\s*/, '');
                return (
                  <div key={q.id} className="pdf-break-item">
                    <div className="flex items-start gap-2 font-bold text-black">
                      <span className="min-w-[1.5rem] shrink-0 leading-[1.5]">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 text-justify leading-[1.5]">
                        {cleanQuestion || '-'}
                      </div>
                    </div>
                    <div className="mt-2.5 ml-7 border-b border-dotted border-black h-5" />
                    <div className="mt-2 ml-7 border-b border-dotted border-black h-5" />
                    {q.petunjukJawaban && (
                      <div className="mt-2 ml-7 text-[11pt] text-black text-justify leading-[1.45]">
                        <strong>Acuan Guru:</strong> {q.petunjukJawaban}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="print-section text-[12pt] text-black space-y-4">
          <div>
            <div className="font-bold mb-1">VII. Refleksi Murid</div>
            <FormattedUraian text={l.refleksiMurid} />
          </div>
          <div className="h-8 border-b border-dotted border-black" />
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
        <h1 className="text-[14pt] font-bold uppercase text-black tracking-wide">
          {p.judulAsesmen || 'INSTRUMEN & RUBRIK PENILAIAN'}
        </h1>
        <h2 className="text-[12pt] font-bold uppercase text-black mt-0.5">
          {p.jenisAsesmen} {p.topikMateri ? `· ${p.topikMateri}` : ''}
        </h2>
      </div>

      <table className="w-full text-[12pt] text-black mb-5">
        <tbody>
          {[
            ['Satuan Pendidikan', p.satuanPendidikan || profile.namaSekolah || 'SMA Negeri 1 Tejakula'],
            ['Mata Pelajaran', p.mataPelajaran || profile.mataPelajaran],
            ['Fase / Kelas', p.faseKelas || profile.faseKelas],
            ['Semester', p.semester],
            ['Nama Penyusun', p.namaPenyusun || profile.namaGuru],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="py-0.5 font-bold w-48 align-top">{k}</td>
              <td className="py-0.5 w-4 align-top">:</td>
              <td className="py-0.5 align-top text-left">{v || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-section mb-5">
        <h3 className="text-[12pt] font-bold uppercase text-black mb-2">
          A. Asesmen Awal / Diagnostik
        </h3>
        <FormattedUraian text={p.pertanyaanAsesmenAwal} className="text-[12pt] text-black" />
      </div>

      <div className="print-section mb-5">
        <h3 className="text-[12pt] font-bold uppercase text-black mb-2">
          B. Rubrik Observasi Sikap
        </h3>
        {p.indikatorSikap && (
          <FormattedUraian text={p.indikatorSikap} className="text-[12pt] text-black mb-2.5" />
        )}
        <table className="w-full text-[10.5pt] border-collapse border border-black">
          <thead>
            <tr>
              <th className="border border-black px-2 py-2 text-center w-9 font-bold">No.</th>
              <th className="border border-black px-2.5 py-2 text-left w-36 font-bold">
                Aspek Sikap
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Skor 4 (Sangat Baik)
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Skor 3 (Baik)
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Skor 2 (Cukup)
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Skor 1 (Perlu Bimbingan)
              </th>
            </tr>
          </thead>
          <tbody>
            {p.rubrikSikap.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="border border-black px-3 py-3 text-center text-slate-600"
                >
                  Belum ada kriteria rubrik sikap.
                </td>
              </tr>
            ) : (
              p.rubrikSikap.map((r, idx) => (
                <tr key={r.id}>
                  <td className="border border-black px-2 py-2 text-center align-top">
                    {idx + 1}.
                  </td>
                  <td className="border border-black px-2.5 py-2 font-bold align-top text-left">
                    {r.aspek || '-'}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor4 || '-'}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor3 || '-'}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor2 || '-'}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor1 || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="print-section mb-5">
        <h3 className="text-[12pt] font-bold uppercase text-black mb-2">
          C. Instrumen Penilaian Pengetahuan
        </h3>
        <div className="space-y-4 text-[12pt] text-black">
          {p.soalPengetahuan.length === 0 ? (
            <div className="text-slate-600 italic">Belum ada butir soal pengetahuan.</div>
          ) : (
            p.soalPengetahuan.map((s, idx) => {
              const cleanSoal = s.pertanyaan.replace(/^\d+[\.\)]\s*/, '');
              return (
                <div key={s.id} className="pdf-break-item">
                  <div className="flex items-start gap-2 font-bold">
                    <span className="min-w-[1.5rem] shrink-0 leading-[1.5]">
                      {idx + 1}.
                    </span>
                    <div className="flex-1 text-justify leading-[1.5]">{cleanSoal || '-'}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-1.5 pl-7">
                    {(
                      [
                        ['A', s.pilihanA],
                        ['B', s.pilihanB],
                        ['C', s.pilihanC],
                        ['D', s.pilihanD],
                      ] as const
                    ).map(([opt, text]) => (
                      <div key={opt} className="flex items-start gap-1.5">
                        <span className="min-w-[1.2rem] shrink-0 font-bold">{opt}.</span>
                        <span className="flex-1 text-justify leading-[1.45]">{text || '-'}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-1.5 pl-7 text-[11pt] text-black">
                    Kunci: {s.kunciJawaban} · Level Kognitif: {s.levelBloom} · Bobot: {s.bobot}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="print-section mb-5">
        <h3 className="text-[12pt] font-bold uppercase text-black mb-2">
          D. Rubrik Penilaian Keterampilan (Unjuk Kerja)
        </h3>
        <table className="w-full text-[10.5pt] border-collapse border border-black mb-3">
          <thead>
            <tr>
              <th className="border border-black px-2 py-2 text-center w-9 font-bold">No.</th>
              <th className="border border-black px-2.5 py-2 text-left w-36 font-bold">
                Kriteria Unjuk Kerja
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Skor 4 (Sangat Terampil)
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Skor 3 (Terampil)
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Skor 2 (Cukup)
              </th>
              <th className="border border-black px-2.5 py-2 text-center font-bold">
                Skor 1 (Kurang)
              </th>
            </tr>
          </thead>
          <tbody>
            {p.rubrikKeterampilan.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="border border-black px-3 py-3 text-center text-slate-600"
                >
                  Belum ada kriteria rubrik keterampilan.
                </td>
              </tr>
            ) : (
              p.rubrikKeterampilan.map((r, idx) => (
                <tr key={r.id}>
                  <td className="border border-black px-2 py-2 text-center align-top">
                    {idx + 1}.
                  </td>
                  <td className="border border-black px-2.5 py-2 font-bold align-top text-left">
                    {r.aspek || '-'}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor4 || '-'}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor3 || '-'}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor2 || '-'}
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top text-justify leading-relaxed">
                    {r.skor1 || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {p.pedomanPenskoran && (
          <div className="text-[12pt] text-black mt-3">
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
            Pratinjau Dokumen Resmi A4 Potret (margin atas/kiri/kanan 2,5 cm, bawah 3 cm) — klik <strong>Simpan PDF</strong> atau <strong>Simpan ke Drive</strong>.
          </div>
          {pdfError && <div className="text-xs font-medium text-red-700">{pdfError}</div>}
          {driveSuccess && (
            <div className="text-xs font-medium text-emerald-700 flex flex-wrap items-center gap-2">
              <span>PDF &ldquo;{driveSuccess.name}&rdquo; tersimpan di Google Drive.</span>
              {driveSuccess.webViewLink && (
                <a
                  href={driveSuccess.webViewLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-blue-700 underline"
                >
                  <span>Buka di Drive</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}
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
            onClick={handleUploadPdfToDrive}
            disabled={uploadingDrive || exportingPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            <CloudUpload className="w-4 h-4" />
            <span>{uploadingDrive ? 'Mengunggah...' : 'Simpan ke Drive'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={exportingPdf || uploadingDrive}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{exportingPdf ? 'Menyiapkan PDF...' : 'Simpan PDF'}</span>
          </button>
        </div>
      </div>

      <DriveConfirmModal
        open={Boolean(pendingOverwrite)}
        busy={uploadingDrive}
        title="Perbarui File PDF di Google Drive?"
        description={
          pendingOverwrite
            ? `File "${pendingOverwrite.fileName}" sudah ada di folder SIKEPO Google Drive Anda. Menyimpan ulang akan menggantikan file PDF yang lama.`
            : ''
        }
        confirmLabel="Ya, Perbarui PDF"
        onCancel={() => setPendingOverwrite(null)}
        onConfirm={handleConfirmOverwritePdf}
      />

      <div className="w-full overflow-x-auto pb-2 print:overflow-visible print:pb-0">
        <div
          ref={printRef}
          className="print-only-container pdf-formal-doc w-[210mm] mx-auto bg-white border border-slate-200 rounded-xl pt-[25mm] pr-[25mm] pb-[30mm] pl-[25mm] text-black shadow-xs print:w-full print:max-w-none print:border-none print:rounded-none print:shadow-none print:p-0"
        >
          <div className="pdf-page-block">
            {renderKop()}
            {kind === 'cp' && renderCp(data as CpPerangkatData)}
            {kind === 'tp' && renderTp(data as TpPerangkatData)}
            {kind === 'atp' && renderAtp(data as AtpPerangkatData)}
            {kind === 'modul_ajar' && renderModulAjar(data as ModulAjarData)}
            {kind === 'lkm' && renderLkm(data as LkmData)}
            {kind === 'penilaian' && renderPenilaian(data as PenilaianPerangkatData)}
          </div>
        </div>
      </div>
    </div>
  );
};
