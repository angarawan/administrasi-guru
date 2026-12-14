import React, { useEffect, useRef, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { getAttachmentPreviewUrl } from '../lib/attachmentStore';
import { exportElementToPdf } from '../lib/pdfExport';
import type {
  AnyReportPayload,
  AttachmentRef,
  CoverData,
  EkstrakurikulerPayload,
  GuruWaliPayload,
  HybridValue,
  PelaksanaanPayload,
  PengembanganDiriPayload,
  PenilaianPayload,
  PerencanaanPayload,
  PhotoItem,
  ReportKey,
  ReportPeriod,
  TeacherProfile,
  WaliKelasPayload,
} from '../types/sikepo';
import { AttachmentViewer } from './AttachmentViewer';
import { FormattedUraian, formatNip } from './FormattedUraian';
import { PenilaianPrintBody } from './PenilaianPrintBody';

interface Props {
  reportKey: ReportKey;
  cover: CoverData;
  payload: AnyReportPayload;
  profile: TeacherProfile;
  period: ReportPeriod;
  onBackToEdit: () => void;
}

const AttachmentPrintBlock: React.FC<{ attachment?: AttachmentRef | null }> = ({ attachment }) => {
  if (!attachment) return null;

  return (
    <div className="mt-2 border border-slate-300 rounded p-3 bg-slate-50">
      <div className="text-xs font-semibold text-slate-800 mb-2">
        Lampiran Berkas: {attachment.fileName}
      </div>
      {attachment.externalUrl && (
        <div className="text-xs text-blue-700 break-all mb-2">{attachment.externalUrl}</div>
      )}
      {attachment.attachmentId && <AttachmentViewer attachment={attachment} />}
    </div>
  );
};

const HybridPrintSection: React.FC<{ title: string; value?: HybridValue }> = ({
  title,
  value,
}) => {
  const hasText = Boolean(value?.textContent?.trim());
  const hasAtt = Boolean(value?.attachment);

  return (
    <div className="print-section mb-5">
      <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
        {title}
      </h3>
      {!hasText && !hasAtt ? (
        <p className="text-xs text-slate-500 italic">Belum diisi.</p>
      ) : (
        <>
          {hasText && (
            <FormattedUraian
              text={value?.textContent}
              className="text-xs text-slate-800"
              emptyText="Belum diisi."
            />
          )}
          <AttachmentPrintBlock attachment={value?.attachment} />
        </>
      )}
    </div>
  );
};

const PhotoGridPrint: React.FC<{ title: string; items: PhotoItem[] }> = ({ title, items }) => {
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const created: string[] = [];
    Promise.all(
      items.map(async (item) => {
        if (!item.attachment?.attachmentId) return null;
        const u = await getAttachmentPreviewUrl(item.attachment.attachmentId);
        if (u) created.push(u);
        return u ? ([item.id, u] as const) : null;
      })
    ).then((pairs) => {
      if (!active) return;
      const map: Record<string, string> = {};
      pairs.forEach((p) => {
        if (p) map[p[0]] = p[1];
      });
      setUrls(map);
    });
    return () => {
      active = false;
      created.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [items]);

  return (
    <div className="print-section mb-6">
      <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-3">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="text-xs text-slate-500 italic">Belum ada dokumentasi foto.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {items.map((item, idx) => (
            <div key={item.id} className="pdf-break-item border border-slate-300 rounded p-2.5 bg-white">
              {urls[item.id] ? (
                <img
                  src={urls[item.id]}
                  alt={item.caption || `Foto ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-44 object-cover rounded border border-slate-200 mb-2"
                />
              ) : (
                <div className="w-full h-24 bg-slate-100 rounded flex items-center justify-center text-[11px] text-slate-500 mb-2">
                  Catatan Dokumentasi Manual
                </div>
              )}
              <div className="text-xs font-medium text-slate-900 text-justify leading-relaxed">
                {item.caption || `Dokumentasi ${idx + 1}`}
              </div>
              {item.tanggal && (
                <div className="text-[11px] text-slate-500 font-mono-tabular mt-0.5">
                  Tanggal: {item.tanggal}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ReportPrintPreview: React.FC<Props> = ({
  reportKey,
  cover,
  payload,
  profile,
  period,
  onBackToEdit,
}) => {
  const printRef = useRef<HTMLDivElement | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const handleDownloadPdf = async () => {
    if (!printRef.current || exportingPdf) return;
    setExportingPdf(true);
    setPdfError('');
    try {
      const baseName = `${cover.judulLaporan || reportKey}-${period.bulan || 'sikepo'}`;
      await exportElementToPdf(printRef.current, baseName);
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

  const renderBody = () => {
    switch (reportKey) {
      case 'perencanaan': {
        const p = payload as PerencanaanPayload;
        return (
          <>
            <HybridPrintSection title="1. Kalender Pendidikan" value={p.kalenderPendidikan} />

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                2. Jadwal Pelajaran &amp; Alokasi Waktu
              </h3>
              {p.jadwalMode === 'upload' ? (
                <AttachmentPrintBlock attachment={p.jadwalAttachment} />
              ) : (
                <table className="w-full text-xs border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Hari</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Jam Ke-</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Kelas</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Mata Pelajaran</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">JP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.jadwalRows.map((r) => (
                      <tr key={r.id}>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">{r.hari}</td>
                        <td className="border border-slate-300 px-2 py-1.5 font-mono-tabular align-top">{r.jamKe}</td>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">{r.kelas}</td>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">{r.mataPelajaran}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular align-top">{r.alokasiJp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                3. Rincian Minggu Efektif ({p.jpPerMinggu} JP/Minggu)
              </h3>
              {p.mingguEfektifMode === 'upload' ? (
                <AttachmentPrintBlock attachment={p.mingguEfektifAttachment} />
              ) : (
                <table className="w-full text-xs border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Bulan</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">Minggu</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">Tdk Efektif</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">Efektif</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.mingguEfektifRows.map((r) => (
                      <tr key={r.id}>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">{r.bulan}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular align-top">{r.jumlahMinggu}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular align-top">{r.mingguTidakEfektif}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular font-semibold align-top">
                          {Math.max(0, r.jumlahMinggu - r.mingguTidakEfektif)}
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">
                          {r.keteranganTidakEfektif || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                4. Program Tahunan (Prota)
              </h3>
              {p.protaMode === 'upload' ? (
                <AttachmentPrintBlock attachment={p.protaAttachment} />
              ) : (
                <table className="w-full text-xs border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Semester</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Materi Pokok</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">Alokasi JP</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.protaRows.map((r) => (
                      <tr key={r.id}>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">{r.semester}</td>
                        <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">
                          {r.materiPokok}
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular align-top">{r.alokasiJp}</td>
                        <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">
                          {r.keterangan || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                5. Program Semester (Promes)
              </h3>
              {p.promesMode === 'upload' ? (
                <AttachmentPrintBlock attachment={p.promesAttachment} />
              ) : (
                <table className="w-full text-xs border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Bulan</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Tujuan Pembelajaran</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Minggu Ke-</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">Alokasi JP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.promesRows.map((r) => (
                      <tr key={r.id}>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">{r.bulan}</td>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">
                          <FormattedUraian text={r.tujuanPembelajaran} />
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">{r.mingguKe}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular align-top">{r.alokasiJp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <HybridPrintSection title="6. Capaian Pembelajaran & Alur Tujuan Pembelajaran (CP-ATP)" value={p.cpAtp} />
            <HybridPrintSection title="7. Modul Ajar" value={p.modulAjar} />
            <HybridPrintSection title="8. Lembar Kerja Murid (LKM)" value={p.lkm} />
            <HybridPrintSection title="9. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)" value={p.kktp} />
          </>
        );
      }

      case 'pelaksanaan': {
        const p = payload as PelaksanaanPayload;
        return (
          <>
            <HybridPrintSection title="1. Modul Ajar & LKPD" value={p.modulDanLkpd} />

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                2. Jurnal Mengajar
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Tanggal</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Kelas</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Materi</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Aktivitas</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Ketercapaian</th>
                  </tr>
                </thead>
                <tbody>
                  {p.jurnalMengajar.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5 font-mono-tabular align-top">{r.tanggal}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.kelas} ({r.jamKe})</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.materi}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">
                        <FormattedUraian text={r.aktivitas} />
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.ketercapaian}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                3. Daftar Hadir Siswa
              </h3>
              {p.daftarHadirMode === 'upload' ? (
                <AttachmentPrintBlock attachment={p.daftarHadirAttachment} />
              ) : (
                <table className="w-full text-xs border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Nama Siswa</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Kelas</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">H</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">S</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">I</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">A</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.daftarHadirRows.map((r) => (
                      <tr key={r.id}>
                        <td className="border border-slate-300 px-2 py-1.5">{r.namaSiswa}</td>
                        <td className="border border-slate-300 px-2 py-1.5">{r.kelas}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular">{r.hadir}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular">{r.sakit}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular">{r.izin}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular">{r.alpha}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                4. Catatan Tindak Lanjut Siswa Perhatian Khusus
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Tanggal</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Nama Siswa</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Kategori</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Tindak Lanjut</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Hasil</th>
                  </tr>
                </thead>
                <tbody>
                  {p.catatanTindakLanjut.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5 font-mono-tabular align-top">{r.tanggal}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.namaSiswa} ({r.kelas})</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.kategoriMasalah}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">
                        <FormattedUraian text={r.tindakLanjut} />
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.hasil}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <HybridPrintSection title="5. Umpan Balik Guru pada Hasil Kerja Siswa (LKM)" value={p.umpanBalikGuruLkm} />
            <HybridPrintSection title="6. Refleksi dan Umpan Balik Siswa" value={p.refleksiUmpanBalikSiswa} />

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                7. Refleksi Guru (1 Bulan)
              </h3>
              <FormattedUraian
                text={p.refleksiGuruBulanan}
                className="text-xs text-slate-800"
                emptyText="Belum diisi."
              />
            </div>

            <PhotoGridPrint title="8. Dokumentasi Foto Pelaksanaan Pembelajaran" items={p.dokumentasiFoto} />
          </>
        );
      }

      case 'penilaian': {
        return (
          <PenilaianPrintBody
            payload={payload as PenilaianPayload}
            cover={cover}
            profile={profile}
            period={period}
            AttachmentPrintBlock={AttachmentPrintBlock}
            HybridPrintSection={HybridPrintSection}
            PhotoGridPrint={PhotoGridPrint}
          />
        );
      }

      case 'pengembangan_diri': {
        const p = payload as PengembanganDiriPayload;
        return (
          <>
            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                1. Identitas Kegiatan Pengembangan Diri
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <tbody>
                  <tr>
                    <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50 w-48">Jenis Kegiatan</td>
                    <td className="border border-slate-300 px-3 py-1.5">{p.jenisKegiatan}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">Nama / Topik Kegiatan</td>
                    <td className="border border-slate-300 px-3 py-1.5 text-justify leading-relaxed">{p.namaKegiatan || '-'}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">Penyelenggara</td>
                    <td className="border border-slate-300 px-3 py-1.5">{p.penyelenggara || '-'}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">Waktu &amp; Durasi</td>
                    <td className="border border-slate-300 px-3 py-1.5 font-mono-tabular">
                      {p.tanggalMulai || '-'} s.d. {p.tanggalSelesai || '-'} ({p.durasiJp || '-'})
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="print-section mb-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                2. Rangkuman Materi
              </h3>
              <FormattedUraian
                text={p.rangkumanMateri}
                className="text-xs text-slate-800"
                emptyText="Belum diisi."
              />
            </div>

            <div className="print-section mb-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                3. Manfaat terhadap Kompetensi Guru &amp; Mutu Pembelajaran
              </h3>
              <FormattedUraian
                text={p.manfaatKompetensi}
                className="text-xs text-slate-800"
                emptyText="Belum diisi."
              />
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                4. Tindak Lanjut
              </h3>
              <FormattedUraian
                text={p.tindakLanjut}
                className="text-xs text-slate-800"
                emptyText="Belum diisi."
              />
            </div>

            {p.buktiDukungCatatan && (
              <div className="print-section mb-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                  Catatan Bukti Dukung
                </h3>
                <FormattedUraian text={p.buktiDukungCatatan} className="text-xs text-slate-800" />
              </div>
            )}

            <PhotoGridPrint title="5. Bukti Dukung (Sertifikat, Undangan, Dokumentasi)" items={p.buktiDukungFiles} />
          </>
        );
      }

      case 'ekstrakurikuler': {
        const p = payload as EkstrakurikulerPayload;
        return (
          <>
            <div className="print-section mb-5">
              <h2 className="text-base font-bold text-slate-900 mb-3">
                A. PERENCANAAN EKSTRAKURIKULER {p.namaEkstrakurikuler.toUpperCase()}
              </h2>
              <div className="space-y-3 text-xs">
                <div>
                  <strong className="block mb-1">1. Pendahuluan — a. Harapan:</strong>
                  <FormattedUraian text={p.harapan} className="text-xs text-slate-800 pl-2" />
                </div>
                <div>
                  <strong className="block mb-1">b. Fakta:</strong>
                  <FormattedUraian text={p.fakta} className="text-xs text-slate-800 pl-2" />
                </div>
                <div>
                  <strong className="block mb-1">c. Target:</strong>
                  <FormattedUraian text={p.target} className="text-xs text-slate-800 pl-2" />
                </div>
              </div>
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                2. Program Kegiatan / Jadwal
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Pertemuan</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Tanggal</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Materi</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Tempat</th>
                  </tr>
                </thead>
                <tbody>
                  {p.jadwalKegiatan.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.pertemuan}</td>
                      <td className="border border-slate-300 px-2 py-1.5 font-mono-tabular align-top">{r.tanggal}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.materi}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.tempat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                3. Daftar Peserta ({p.daftarPeserta.length} Siswa)
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Nama</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Kelas</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Peran</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Keaktifan</th>
                  </tr>
                </thead>
                <tbody>
                  {p.daftarPeserta.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5">{r.namaSiswa}</td>
                      <td className="border border-slate-300 px-2 py-1.5">{r.kelas}</td>
                      <td className="border border-slate-300 px-2 py-1.5">{r.peran}</td>
                      <td className="border border-slate-300 px-2 py-1.5">{r.statusAktif}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                4. Lampiran Alat / Sarana &amp; Prasarana
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Alat / Sarpras</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-right">Jml</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Kondisi</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Pemanfaatan</th>
                  </tr>
                </thead>
                <tbody>
                  {p.sarprasAlat.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.namaAlat}</td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular align-top">{r.jumlah}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.kondisi}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.pemanfaatan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="print-section mb-5">
              <h2 className="text-base font-bold text-slate-900 mb-3">
                B. PELAKSANAAN EKSTRAKURIKULER
              </h2>
              <div className="space-y-3 text-xs">
                <div>
                  <strong className="block mb-1">1. Materi Kegiatan:</strong>
                  <FormattedUraian text={p.materiPelaksanaan} className="text-xs text-slate-800 pl-2" />
                </div>
                <div>
                  <strong className="block mb-1">2. Tujuan Kegiatan:</strong>
                  <FormattedUraian text={p.tujuanKegiatan} className="text-xs text-slate-800 pl-2" />
                </div>
                <div>
                  <strong className="block mb-1">3. Target Peserta / Capaian:</strong>
                  <FormattedUraian text={p.targetCapaianKegiatan} className="text-xs text-slate-800 pl-2" />
                </div>
                <div>
                  <strong className="block mb-1">4. Harapan Jangka Pendek:</strong>
                  <FormattedUraian text={p.harapanJangkaPendek} className="text-xs text-slate-800 pl-2" />
                </div>
                <div>
                  <strong className="block mb-1">5. Harapan Jangka Panjang:</strong>
                  <FormattedUraian text={p.harapanJangkaPanjang} className="text-xs text-slate-800 pl-2" />
                </div>
                <div>
                  <strong className="block mb-1">6. Uraian Pelaksanaan Nyata di Lapangan:</strong>
                  <FormattedUraian text={p.uraianPelaksanaanNyata} className="text-xs text-slate-800 pl-2" />
                </div>
                <div>
                  <strong className="block mb-1">7. Kondisi Sarpras &amp; Pemanfaatannya:</strong>
                  <FormattedUraian text={p.kondisiSarprasPemanfaatan} className="text-xs text-slate-800 pl-2" />
                </div>
              </div>
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                Daftar Hadir Peserta dan Pendamping
              </h3>
              {p.daftarHadirMode === 'upload' ? (
                <AttachmentPrintBlock attachment={p.daftarHadirAttachment} />
              ) : (
                <table className="w-full text-xs border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Nama</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Peran</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Kelas/Jabatan</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">Kehadiran</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.daftarHadirRows.map((r) => (
                      <tr key={r.id}>
                        <td className="border border-slate-300 px-2 py-1.5">{r.nama}</td>
                        <td className="border border-slate-300 px-2 py-1.5">{r.peran}</td>
                        <td className="border border-slate-300 px-2 py-1.5">{r.kelasJabatan}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular">
                          {r.hadirCount}/{r.totalPertemuan}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <PhotoGridPrint title="Dokumentasi Foto Kegiatan Ekstrakurikuler" items={p.dokumentasiFoto} />
          </>
        );
      }

      case 'wali_kelas': {
        const p = payload as WaliKelasPayload;
        return (
          <>
            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                1. Daftar Kehadiran Murid &amp; Pemantauan Lanjutan (Kelas {p.namaKelasPerwalian || '-'})
              </h3>
              {p.kehadiranMode === 'upload' ? (
                <AttachmentPrintBlock attachment={p.kehadiranAttachment} />
              ) : (
                <table className="w-full text-xs border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Nama Murid</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-right">H/S/I/A</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Catatan Tindakan</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-left">Pemantauan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.kehadiranRows.map((r) => (
                      <tr key={r.id}>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">{r.namaSiswa}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular align-top">
                          {r.hadir}/{r.sakit}/{r.izin}/{r.alpha}
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5 align-top">
                          <FormattedUraian text={r.catatanTindakan} />
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">
                          {r.pemantauanLanjutan || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                2. Tindak Lanjut Siswa Alpha &gt; 1x, Terlambat, Bolos, atau Bermasalah
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Nama</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Kategori</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Masalah</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Tindak Lanjut</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Hasil</th>
                  </tr>
                </thead>
                <tbody>
                  {p.kasusTindakLanjut.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.namaSiswa}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.kategori}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.uraianMasalah}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">
                        <FormattedUraian text={r.tindakLanjut} />
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.hasilPendampingan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PhotoGridPrint title="Dokumentasi Pendampingan Kasus Siswa" items={p.fotoPendampinganKasus} />

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                3. Kondisi Kelas &amp; Inventaris
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300 mb-2">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Barang</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-right">Jml</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Kondisi</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Tindak Lanjut</th>
                  </tr>
                </thead>
                <tbody>
                  {p.inventarisKelas.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.namaBarang}</td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-tabular align-top">{r.jumlah}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.kondisi}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.tindakLanjutPerbaikan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {p.catatanKondisiKelas && (
                <FormattedUraian text={p.catatanKondisiKelas} className="text-xs text-slate-800 mt-2" />
              )}
            </div>
            <PhotoGridPrint title="Foto Kondisi Kelas & Inventaris" items={p.fotoKondisiKelas} />

            <div className="print-section mb-5 space-y-2.5 text-xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
                4. Struktur Organisasi Kelas &amp; Program 7K
              </h3>
              <div>
                <strong className="block mb-1">Struktur Organisasi:</strong>
                <FormattedUraian text={p.strukturOrganisasiKelas} className="text-xs text-slate-800 pl-2" />
              </div>
              <div>
                <strong className="block mb-1">Pelaksanaan 7K:</strong>
                <FormattedUraian text={p.evaluasiProgram7K} className="text-xs text-slate-800 pl-2" />
              </div>
            </div>

            <div className="print-section mb-4 text-xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-1.5">
                5. Kebersihan Bagian Spesifik (Kaca Jendela, Gantungan Jendela, Plafon)
              </h3>
              <FormattedUraian text={p.catatanKebersihanSpesifik} className="text-xs text-slate-800" />
            </div>
            <PhotoGridPrint title="Foto Kolaborasi Wali Kelas & Siswa Membersihkan Kelas" items={p.fotoKebersihanKolaborasi} />

            <div className="print-section mb-4 text-xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-1.5">
                6. Kegiatan Jumat Sehat &amp; Lainnya
              </h3>
              <FormattedUraian text={p.catatanJumatSehat} className="text-xs text-slate-800" />
            </div>
            <PhotoGridPrint title="Foto Wali Kelas & Siswa Melaksanakan Jumat Sehat" items={p.fotoJumatSehat} />
          </>
        );
      }

      case 'guru_wali': {
        const p = payload as GuruWaliPayload;
        return (
          <>
            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                1. Daftar &amp; Profil Siswa Binaan ({p.siswaBinaan.length} Murid)
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Nama Murid</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Kelas</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Profil Akademik</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Minat &amp; Bakat</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Kebutuhan Pendampingan</th>
                  </tr>
                </thead>
                <tbody>
                  {p.siswaBinaan.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.namaSiswa}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.kelas}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.profilAkademik}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.minatBakat}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top text-justify leading-relaxed">{r.kebutuhanPendampingan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                2. Jurnal Pendampingan &amp; Bimbingan Berkala
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Tanggal</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Nama</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Aspek</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Uraian</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Respon &amp; Tindak Lanjut</th>
                  </tr>
                </thead>
                <tbody>
                  {p.jurnalPendampingan.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5 font-mono-tabular align-top">{r.tanggal}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.namaSiswa}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.aspekBimbingan}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">
                        <FormattedUraian text={r.uraianPendampingan} />
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">
                        <FormattedUraian text={r.responDanTindakLanjut} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="print-section mb-4 text-xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-1.5">
                3. Rekap Pemantauan Perkembangan Siswa Binaan
              </h3>
              <FormattedUraian text={p.rekapPemantauanPerkembangan} className="text-xs text-slate-800" />
            </div>

            <div className="print-section mb-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-2">
                4. Catatan Kolaborasi &amp; Konsultasi
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Tanggal</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Pihak Terkait</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Nama Murid</th>
                    <th className="border border-slate-300 px-2 py-1.5 text-left">Hasil Koordinasi</th>
                  </tr>
                </thead>
                <tbody>
                  {p.catatanKolaborasi.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1.5 font-mono-tabular align-top">{r.tanggal}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.pihakTerkait}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">{r.namaSiswa}</td>
                      <td className="border border-slate-300 px-2 py-1.5 align-top">
                        <FormattedUraian text={r.hasilKoordinasi} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="print-section mb-4 text-xs">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1 mb-1.5">
                5. Evaluasi &amp; Rencana Tindak Lanjut
              </h3>
              <FormattedUraian text={p.evaluasiDanRencanaTindakLanjut} className="text-xs text-slate-800" />
            </div>

            <PhotoGridPrint title="6. Dokumentasi Foto Pendampingan Guru Wali" items={p.dokumentasiFoto} />
          </>
        );
      }
    }
  };

  const hasUploadedCover =
    cover.coverMode === 'upload' && Boolean(cover.coverAttachment?.attachmentId);

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div className="space-y-1">
          <div className="text-xs text-slate-600">
            Mode Pratinjau Dokumen A4 — seluruh lampiran PDF, Excel, dan foto siap disimpan langsung sebagai file PDF.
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
        {/* Halaman 1: Cover (Uploaded per laporan atau Otomatis) */}
        {hasUploadedCover && cover.coverAttachment ? (
          <div className="print-cover-page flex items-center justify-center min-h-[245mm]">
            <AttachmentViewer attachment={cover.coverAttachment} isCover />
          </div>
        ) : (
          <div className="print-cover-page flex flex-col justify-between border-2 border-slate-800 p-10 min-h-[240mm]">
            <div className="text-center space-y-2 border-b-2 border-slate-800 pb-6">
              <div className="text-xs font-semibold tracking-widest uppercase text-slate-600">
                Dokumen Administrasi Kinerja Pendidik (SIKEPO)
              </div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
                {profile.namaSekolah || 'SMA NEGERI 1 TEJAKULA'}
              </h1>
              {profile.npsn && (
                <div className="text-xs text-slate-600 font-mono-tabular">NPSN: {profile.npsn}</div>
              )}
              {profile.alamatSekolah && (
                <div className="text-xs text-slate-600">{profile.alamatSekolah}</div>
              )}
            </div>

            <div className="my-auto text-center py-12 space-y-5">
              <div className="flex justify-center">
                <svg
                  width="76"
                  height="76"
                  viewBox="0 0 80 80"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect x="6" y="6" width="68" height="68" rx="14" stroke="#1E3A8A" strokeWidth="2.5" />
                  <path d="M24 28H56M24 40H56M24 52H44" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="54" cy="52" r="6" stroke="#1D4ED8" strokeWidth="2.5" />
                </svg>
              </div>

              <h2 className="text-2xl font-bold text-slate-900 leading-snug uppercase text-balance">
                {cover.judulLaporan}
              </h2>
              {cover.subJudul && (
                <p className="text-base font-medium text-slate-700">{cover.subJudul}</p>
              )}
              <div className="text-sm font-medium text-slate-600 font-mono-tabular">
                Semester {period.semester} · Tahun Ajaran {period.tahunAjaran} · {period.bulan}
              </div>
            </div>

            <div className="space-y-8">
              <div className="max-w-md mx-auto border border-slate-300 rounded-lg p-5 text-xs space-y-2 bg-slate-50">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Nama Penyusun</span>
                  <span className="font-semibold text-slate-900">{profile.namaGuru || '-'}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">NIP / NIPPPK</span>
                  <span className="font-mono-tabular text-slate-900">{profile.nip || '-'}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Mata Pelajaran</span>
                  <span className="text-slate-900">{profile.mataPelajaran || '-'}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Kelas / Fase</span>
                  <span className="text-slate-900">{cover.kelasRombel || profile.faseKelas || '-'}</span>
                </div>
              </div>

              <div className="text-center border-t border-slate-300 pt-4 text-xs font-semibold text-slate-800 uppercase">
                {profile.kota || 'Tejakula'} · {period.tahunAjaran}
              </div>
            </div>
          </div>
        )}

        {/* Halaman 2+: Isi Laporan */}
        <div className="pt-4">
          {reportKey !== 'penilaian' && (
            <div className="border-b-2 border-slate-800 pb-3 mb-6 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-sm uppercase">{cover.judulLaporan}</div>
                <div className="text-slate-600">
                  {profile.namaSekolah} · Semester {period.semester} {period.tahunAjaran}
                </div>
              </div>
              <div className="text-right font-mono-tabular text-slate-600">
                <div>{profile.namaGuru}</div>
                <div>{period.bulan}</div>
              </div>
            </div>
          )}

          {renderBody()}

          {/* Blok Pengesahan (untuk penilaian sudah disertakan pada tiap lembar resmi & bagian akhir) */}
          {reportKey !== 'penilaian' && (
            <div className="print-section mt-10 pt-6 border-t border-slate-300 grid grid-cols-2 gap-12 text-xs">
              <div>
                <div className="text-slate-600">Mengetahui,</div>
                <div className="font-semibold text-slate-900 mb-16">Kepala Sekolah</div>
                <div className="font-bold text-slate-900 underline">
                  {profile.namaKepalaSekolah || '________________________'}
                </div>
                <div className="font-mono-tabular text-slate-600">
                  {formatNip(profile.nipKepalaSekolah)}
                </div>
              </div>

              <div>
                <div className="text-slate-600">
                  {profile.kota || 'Tejakula'}, {cover.tanggalPengesahan || '-'}
                </div>
                <div className="font-semibold text-slate-900 mb-16">Guru Penyusun</div>
                <div className="font-bold text-slate-900 underline">
                  {profile.namaGuru || '________________________'}
                </div>
                <div className="font-mono-tabular text-slate-600">
                  {formatNip(profile.nip)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
