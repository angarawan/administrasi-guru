import React from 'react';
import {
  bloomToLevelLabel,
  normalizePenilaianPayload,
  TELAAH_ASPECTS,
} from '../lib/penilaianPreset';
import type {
  AttachmentRef,
  CoverData,
  DaftarNilaiRow,
  HybridValue,
  PenilaianPayload,
  PhotoItem,
  ReportPeriod,
  TeacherProfile,
} from '../types/sikepo';
import { FormattedUraian, formatNip } from './FormattedUraian';

interface PenilaianPrintBodyProps {
  payload: PenilaianPayload;
  cover: CoverData;
  profile: TeacherProfile;
  period: ReportPeriod;
  AttachmentPrintBlock: React.FC<{ attachment?: AttachmentRef | null }>;
  HybridPrintSection: React.FC<{ title: string; value?: HybridValue }>;
  PhotoGridPrint: React.FC<{ title: string; items: PhotoItem[] }>;
}

const PORTRAIT_PAGE_WRAPPER_CLASS =
  'pdf-page-wrapper w-[210mm] mx-auto bg-white border border-slate-200 rounded-xl pt-[25mm] pr-[25mm] pb-[30mm] pl-[25mm] shadow-xs print:w-full print:border-none print:rounded-none print:shadow-none print:p-0';

const LANDSCAPE_PAGE_WRAPPER_CLASS =
  'pdf-page-wrapper pdf-page-landscape w-[297mm] mx-auto bg-white border border-slate-200 rounded-xl pt-[25mm] pr-[25mm] pb-[30mm] pl-[25mm] shadow-xs print:w-full print:border-none print:rounded-none print:shadow-none print:p-0';

const KopSekolahPrint: React.FC = () => (
  <div className="mb-3">
    <img
      src="/assets/kop-sekolah-resmi.png"
      alt="Kop Resmi SMA Negeri 1 Tejakula"
      className="w-full max-w-[175mm] mx-auto h-auto block select-none"
    />
  </div>
);

const PenilaianSignatureBlock: React.FC<{
  profile: TeacherProfile;
  period: ReportPeriod;
  leftTitle?: string;
  rightTitle?: string;
  rightName?: string;
}> = ({
  profile,
  period,
  leftTitle = 'Kepala Sekolah',
  rightTitle = 'Guru Mata Pelajaran',
  rightName,
}) => (
  <div className="print-section pdf-break-item mt-6 pt-3 grid grid-cols-2 gap-12 text-[12pt] text-black">
    <div className="leading-[1.5]">
      <div>Mengetahui,</div>
      <div className="underline">Ditandatangani secara elektronik oleh :</div>
      <div className="font-bold mb-14">{leftTitle}</div>
      <div className="font-bold underline">
        {profile.namaKepalaSekolah || '________________________'}
      </div>
      <div>
        {formatNip(profile.nipKepalaSekolah)}
      </div>
    </div>

    <div className="leading-[1.5] pl-8">
      <div>
        {profile.kota || 'Tejakula'}, {period.bulan || 'September 2026'}
      </div>
      <div className="font-bold mb-14 whitespace-pre-line">{rightTitle}</div>
      <div className="font-bold underline">
        {rightName || profile.namaGuru || '________________________'}
      </div>
      <div>{formatNip(profile.nip)}</div>
    </div>
  </div>
);

export const PenilaianPrintBody: React.FC<PenilaianPrintBodyProps> = ({
  payload,
  profile,
  period,
  AttachmentPrintBlock,
  HybridPrintSection,
  PhotoGridPrint,
}) => {
  const p = normalizePenilaianPayload(payload, profile, period);
  const ident = p.identitasPenilaian!;
  const telaah = p.telaahSoal!;
  const soalItems = p.soalFormatifItems || [];
  const rtl4f = p.rencanaTindakLanjut4F!;
  const schoolName = profile.namaSekolah || 'SMA Negeri 1 Tejakula';
  const mapelName = profile.mataPelajaran || 'Pendidikan Jasmani, Olahraga dan Kesehatan';

  const groupedKelas = React.useMemo(() => {
    const groups: Array<{ kelas: string; rows: DaftarNilaiRow[] }> = [];
    const indexMap = new Map<string, number>();
    p.daftarNilaiRows.forEach((row) => {
      const key = (row.kelas || profile.faseKelas || 'Umum').trim();
      const idx = indexMap.get(key);
      if (idx === undefined) {
        indexMap.set(key, groups.length);
        groups.push({ kelas: key, rows: [row] });
      } else {
        groups[idx].rows.push(row);
      }
    });
    return groups;
  }, [p.daftarNilaiRows, profile.faseKelas]);

  const telaahGroups = React.useMemo(
    () => [
      { section: 'A. MATERI', items: TELAAH_ASPECTS.filter((a) => a.section === 'A. MATERI') },
      {
        section: 'B. KONSTRUKSI',
        items: TELAAH_ASPECTS.filter((a) => a.section === 'B. KONSTRUKSI'),
      },
      { section: 'C. BAHASA', items: TELAAH_ASPECTS.filter((a) => a.section === 'C. BAHASA') },
    ],
    []
  );

  const hasRtl4f = Boolean(
    rtl4f.fact.trim() ||
      rtl4f.feeling.trim() ||
      rtl4f.finding.trim() ||
      rtl4f.futureBankSoal.trim() ||
      rtl4f.futureStrategiLapangan.trim()
  );

  return (
    <div className="space-y-6 text-black print:space-y-0">
      {/* HALAMAN DAFTAR ISI (A4 POTRET) */}
      <div className={PORTRAIT_PAGE_WRAPPER_CLASS}>
        <div className="pdf-page-block print-section min-h-[236mm] flex flex-col justify-start pt-6">
          <h2 className="text-center text-[14pt] font-bold uppercase tracking-wide text-black mb-6">
            DAFTAR ISI
          </h2>
          <div className="max-w-lg w-full mx-auto text-[12pt] space-y-2.5">
            <div className="flex justify-between font-bold text-black pb-2">
              <span>Komponen Laporan</span>
              <span>Bagian</span>
            </div>
            {[
              ['Kisi – kisi soal Formatif', '1'],
              ['Telaah Soal / Analisis Kualitatif', '2'],
              ['Soal Formatif', '3'],
              ['Analisis Kuantitatif Hasil', '4'],
              ['Daftar Nilai', '5'],
              ['Rencana Tindak Lanjut', '6'],
              ['Dokumentasi Pelaksanaan Formatif', '7'],
            ].map(([label, num]) => (
              <div key={num} className="flex items-baseline gap-2">
                <span className="text-black shrink-0">{label}</span>
                <span className="flex-1 border-b border-dotted border-black" />
                <span className="text-black shrink-0">{num}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BAGIAN 1: KISI-KISI FORMATIF (A4 LANSKAP) */}
      <div className={LANDSCAPE_PAGE_WRAPPER_CLASS}>
        <div className="pdf-page-block" data-pdf-orientation="landscape">
          <KopSekolahPrint />
        <div className="text-center mb-4">
          <h3 className="text-[12pt] font-bold uppercase tracking-wide text-black">
            KISI KISI FORMATIF
          </h3>
          <div className="text-[12pt] font-bold uppercase text-black">
            TAHUN AJARAN {period.tahunAjaran}
          </div>
        </div>

        <table className="text-[12pt] text-black mb-3">
          <tbody>
            {[
              ['Satuan Pendidikan', schoolName],
              ['Mata Pelajaran', mapelName],
              ['Kelas/Semester', ident.kelasSemester || `${profile.faseKelas || 'XI'}/${period.semester}`],
              ['Bentuk Soal', ident.bentukSoal || 'Pilihan Ganda'],
              ['Jumlah Soal', String(ident.jumlahSoal || p.kisiKisiRows.length || 25)],
              ['Materi', ident.materiPokok || '-'],
            ].map(([k, v]) => (
              <tr key={k}>
                <td className="font-bold pr-4 py-0.5 align-top w-40">{k}</td>
                <td className="pr-2 py-0.5 align-top">:</td>
                <td className="font-bold py-0.5 align-top">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {p.kisiKisiMode === 'upload' ? (
          <AttachmentPrintBlock attachment={p.kisiKisiAttachment} />
        ) : p.kisiKisiRows.length === 0 ? (
          <p className="text-[12pt] text-slate-600 italic">Belum ada butir kisi-kisi soal.</p>
        ) : (
          <table className="w-full text-[10.5pt] border-collapse border border-black">
            <thead>
              <tr className="text-black">
                <th className="border border-black px-1.5 py-1.5 text-center w-8">No</th>
                <th className="border border-black px-1.5 py-1.5 text-center w-[18%]">
                  Capaian Pembelajaran (CP)
                </th>
                <th className="border border-black px-1.5 py-1.5 text-center w-[20%]">
                  Tujuan Pembelajaran (TP)
                </th>
                <th className="border border-black px-1.5 py-1.5 text-center w-[14%]">
                  Materi Pokok
                </th>
                <th className="border border-black px-1.5 py-1.5 text-center w-16">
                  Level Kognitif
                </th>
                <th className="border border-black px-1.5 py-1.5 text-center w-16">
                  Kategori Soal
                </th>
                <th className="border border-black px-1.5 py-1.5 text-center">
                  Indikator Soal
                </th>
                <th className="border border-black px-1.5 py-1.5 text-center w-10">
                  No Soal
                </th>
              </tr>
            </thead>
            <tbody>
              {p.kisiKisiRows.map((r, idx) => {
                const cpVal = r.capaianPembelajaran || ident.capaianPembelajaran || '-';
                const prevCp =
                  idx > 0
                    ? p.kisiKisiRows[idx - 1].capaianPembelajaran ||
                      ident.capaianPembelajaran ||
                      '-'
                    : '';
                const showCp = idx === 0 || cpVal !== prevCp;
                return (
                  <tr key={r.id}>
                    <td className="border border-black px-1.5 py-1.5 text-center align-top">
                      {idx + 1}
                    </td>
                    <td className="border border-black px-1.5 py-1.5 align-top text-justify leading-snug">
                      {showCp ? cpVal : ''}
                    </td>
                    <td className="border border-black px-1.5 py-1.5 align-top">
                      <FormattedUraian text={r.tujuanPembelajaran} className="text-[10.5pt] leading-[1.4]" />
                    </td>
                    <td className="border border-black px-1.5 py-1.5 align-top">
                      {r.materiPokok || '-'}
                    </td>
                    <td className="border border-black px-1.5 py-1.5 text-center align-top">
                      {r.levelKognitifLabel || bloomToLevelLabel(r.levelBloom)}
                    </td>
                    <td className="border border-black px-1.5 py-1.5 text-center align-top">
                      {r.bentukSoal || 'Pilihan Ganda'}
                    </td>
                    <td className="border border-black px-1.5 py-1.5 align-top">
                      <FormattedUraian text={r.indikatorSoal} className="text-[10.5pt] leading-[1.4]" />
                    </td>
                    <td className="border border-black px-1.5 py-1.5 text-center align-top">
                      {r.nomorSoal}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        </div>
      </div>

      {/* BAGIAN 2: LEMBAR TELAAH SOAL PILIHAN GANDA / ANALISIS KUALITATIF (A4 LANSKAP) */}
      <div className={LANDSCAPE_PAGE_WRAPPER_CLASS}>
        <div className="pdf-page-block" data-pdf-orientation="landscape">
        <div className="text-center mb-4">
          <h3 className="text-[12pt] font-bold uppercase tracking-wide text-black">
            LEMBAR TELAAH SOAL PILIHAN GANDA
          </h3>
          <div className="text-[12pt] font-bold uppercase text-black">{schoolName}</div>
        </div>

        <div className="grid grid-cols-2 gap-6 text-[12pt] text-black mb-3">
          <table>
            <tbody>
              <tr>
                <td className="pr-3 py-0.5 w-36">Mata Pelajaran</td>
                <td className="pr-2">:</td>
                <td className="font-bold">{telaah.mataPelajaran || mapelName}</td>
              </tr>
              <tr>
                <td className="pr-3 py-0.5">Jumlah Soal</td>
                <td className="pr-2">:</td>
                <td className="font-bold">{telaah.jumlahSoal} Soal</td>
              </tr>
            </tbody>
          </table>
          <table>
            <tbody>
              <tr>
                <td className="pr-3 py-0.5 w-36">Penyusun Soal</td>
                <td className="pr-2">:</td>
                <td className="font-bold">{telaah.penyusunSoal || profile.namaGuru || '-'}</td>
              </tr>
              <tr>
                <td className="pr-3 py-0.5">Penelaah</td>
                <td className="pr-2">:</td>
                <td className="font-bold">{telaah.penelaah || '-'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {telaah.mode === 'upload' ? (
          <AttachmentPrintBlock attachment={telaah.attachment} />
        ) : (
          <>
            <table className="w-full text-[9pt] border-collapse border border-black">
              <thead>
                <tr>
                  <th
                    rowSpan={2}
                    className="border border-black px-1.5 py-1 text-center font-bold w-[36%]"
                  >
                    Aspek yang ditelaah
                  </th>
                  <th
                    colSpan={telaah.jumlahSoal}
                    className="border border-black px-1 py-0.5 text-center font-bold"
                  >
                    Nomor Soal *)
                  </th>
                </tr>
                <tr>
                  {Array.from({ length: telaah.jumlahSoal }, (_, i) => (
                    <th
                      key={i}
                      className="border border-black px-0.5 py-0.5 text-center"
                    >
                      {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {telaahGroups.map((grp) => (
                  <React.Fragment key={grp.section}>
                    <tr className="font-bold">
                      <td
                        colSpan={telaah.jumlahSoal + 1}
                        className="border border-black px-1.5 py-0.5"
                      >
                        {grp.section}
                      </td>
                    </tr>
                    {grp.items.map((asp) => {
                      const rowObj = telaah.rows.find((r) => r.aspectId === asp.id);
                      const vals = rowObj?.values || [];
                      return (
                        <tr key={asp.id}>
                          <td className="border border-black px-1.5 py-0.5 leading-tight">
                            {asp.label}
                          </td>
                          {Array.from({ length: telaah.jumlahSoal }, (_, qIdx) => (
                            <td
                              key={qIdx}
                              className="border border-black px-0.5 py-0.5 text-center"
                            >
                              {vals[qIdx] || ''}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>

            <div className="mt-2 text-[10.5pt] text-black leading-[1.4] space-y-0.5">
              <div>
                *) Diisi tanda cek (√) jika sesuai dengan aspek yang ditelaah, atau tanda silang (X)
                jika tidak sesuai dengan aspek yang ditelaah
              </div>
              <div>
                **) Diisi C1 untuk pengetahuan (knowledge), C2 untuk pemahaman (comprehension), C3
                untuk penerapan (application), C4 untuk analisis, C5 untuk sintesis, dan C6 untuk
                evaluasi.
              </div>
            </div>
          </>
        )}

        <PenilaianSignatureBlock
          profile={profile}
          period={period}
          rightTitle="Guru Mata Pelajaran"
          rightName={telaah.penyusunSoal || profile.namaGuru}
        />
        </div>
      </div>

      {/* BAGIAN 3: SOAL FORMATIF (A4 POTRET) */}
      <div className={PORTRAIT_PAGE_WRAPPER_CLASS}>
        <div className="pdf-page-block">
          <KopSekolahPrint />
        <div className="text-center mb-4">
          <h3 className="text-[12pt] font-bold uppercase tracking-wide text-black">
            SOAL FORMATIF {(ident.materiPokok || 'PEMBELAJARAN').toUpperCase()}
          </h3>
          <div className="text-[12pt] font-bold uppercase text-black">
            TAHUN AJARAN {period.tahunAjaran}
          </div>
        </div>

        <table className="text-[12pt] text-black mb-4">
          <tbody>
            <tr>
              <td className="pr-4 py-0.5 w-36">Mata Pelajaran</td>
              <td className="pr-2">:</td>
              <td>{mapelName}</td>
            </tr>
            <tr>
              <td className="pr-4 py-0.5">Kelas</td>
              <td className="pr-2">:</td>
              <td>{ident.kelasSemester || profile.faseKelas || 'XI'}</td>
            </tr>
          </tbody>
        </table>

        {soalItems.length > 0 && (
          <div className="space-y-4 text-[12pt] text-black">
            {soalItems.map((item) => (
              <div key={item.id} className="pdf-break-item space-y-1">
                <div className="flex items-start gap-2 leading-[1.5] text-justify">
                  <span className="font-bold shrink-0">{item.nomorSoal}.</span>
                  <div className="flex-1">{item.pertanyaan}</div>
                </div>
                <div className="pl-6 space-y-0.5">
                  {(['A', 'B', 'C', 'D', 'E'] as const).map((opt) => {
                    const key = `pilihan${opt}` as keyof typeof item;
                    const text = String(item[key] || '');
                    if (!text.trim()) return null;
                    return (
                      <div key={opt} className="flex items-start gap-2 leading-[1.5] text-justify">
                        <span className="font-bold w-5 shrink-0">{opt}.</span>
                        <span className="flex-1">{text}</span>
                      </div>
                    );
                  })}
                  <div className="pt-0.5 font-bold text-black">
                    Kunci Jawaban : {item.kunciJawaban}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {(p.instrumenSoal?.textContent?.trim() || p.instrumenSoal?.attachment) && (
          <div className={soalItems.length > 0 ? 'mt-4' : ''}>
            <HybridPrintSection title="Lampiran / Naskah Soal Tambahan" value={p.instrumenSoal} />
          </div>
        )}

        {soalItems.length === 0 &&
          !p.instrumenSoal?.textContent?.trim() &&
          !p.instrumenSoal?.attachment && (
            <p className="text-[12pt] text-slate-600 italic">Belum ada butir Soal Formatif.</p>
          )}
        </div>
      </div>

      {/* BAGIAN 4: ANALISIS BUTIR SOAL / ANALISIS KUANTITATIF (A4 LANSKAP) */}
      <div className={LANDSCAPE_PAGE_WRAPPER_CLASS}>
        <div className="pdf-page-block" data-pdf-orientation="landscape">
        <div className="text-center mb-3">
          <h3 className="text-[12pt] font-bold uppercase tracking-wide text-black">
            ANALISIS BUTIR SOAL
          </h3>
        </div>

        <table className="w-full text-[12pt] text-black mb-3">
          <tbody>
            {[
              ['NAMA SEKOLAH', schoolName],
              ['MATA PELAJARAN', mapelName],
              ['KELAS / SEMESTER', ident.kelasSemester || `${profile.faseKelas || 'XI'}/${period.semester}`],
              ['NAMA TES', ident.judulTes || 'Penilaian Formatif'],
              ['BENTUK TES', ident.bentukSoal || 'Pilihan Ganda'],
              ['TP / MATERI', ident.materiPokok || '-'],
              ['NAMA PENGAJAR', profile.namaGuru || '-'],
            ].map(([k, v]) => (
              <tr key={k}>
                <td className="pr-2 py-0.5 font-bold w-48">{k}</td>
                <td className="px-1 py-0.5 w-3">:</td>
                <td className="px-2 py-0.5 font-bold">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {p.analisisKuantitatifMode === 'upload' ? (
          <div className="mt-3">
            <AttachmentPrintBlock attachment={p.analisisKuantitatifAttachment} />
          </div>
        ) : p.analisisKuantitatifRows.length === 0 ? (
          <p className="text-[12pt] text-slate-600 italic mt-3">
            Belum ada data analisis kuantitatif butir soal.
          </p>
        ) : (
          <>
            <table className="w-full text-[11pt] border-collapse border border-black">
              <thead>
                <tr>
                  <th rowSpan={2} className="border border-black px-2 py-1 text-center w-16">
                    Nomor Soal
                  </th>
                  <th colSpan={2} className="border border-black px-2 py-1 text-center">
                    Tingkat Kesukaran
                  </th>
                  <th colSpan={2} className="border border-black px-2 py-1 text-center">
                    Daya Beda
                  </th>
                  <th rowSpan={2} className="border border-black px-2 py-1 text-center">
                    Status Soal
                  </th>
                </tr>
                <tr>
                  <th className="border border-black px-2 py-0.5 text-center w-16">Indeks</th>
                  <th className="border border-black px-2 py-0.5 text-center">Tafsiran</th>
                  <th className="border border-black px-2 py-0.5 text-center w-16">Indeks</th>
                  <th className="border border-black px-2 py-0.5 text-center">Tafsiran</th>
                </tr>
              </thead>
              <tbody>
                {p.analisisKuantitatifRows.map((r) => (
                  <tr key={r.id}>
                    <td className="border border-black px-2 py-1 text-center">
                      {r.nomorSoal}
                    </td>
                    <td className="border border-black px-2 py-1 text-center">
                      {r.tingkatKesukaranIndeks || r.indeksKesukaran || '-'}
                    </td>
                    <td className="border border-black px-2 py-1 text-center">
                      {r.tingkatKesukaranTafsiran || '-'}
                    </td>
                    <td className="border border-black px-2 py-1 text-center">
                      {r.dayaBedaIndeks || r.dayaPembeda || '-'}
                    </td>
                    <td className="border border-black px-2 py-1 text-center">
                      {r.dayaBedaTafsiran || '-'}
                    </td>
                    <td className="border border-black px-2 py-1 text-center font-bold">
                      {r.statusSoal || r.keputusan}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {p.analisisKuantitatifSummary && (
              <div className="mt-3">
                <FormattedUraian
                  text={p.analisisKuantitatifSummary}
                  className="text-[12pt] text-black"
                />
              </div>
            )}
          </>
        )}

        <PenilaianSignatureBlock profile={profile} period={period} />
        </div>
      </div>

      {/* BAGIAN 5: DAFTAR NILAI PER KELAS (A4 LANSKAP) */}
      <>
        {p.daftarNilaiMode === 'upload' ? (
          <div className={LANDSCAPE_PAGE_WRAPPER_CLASS}>
            <div className="pdf-page-block" data-pdf-orientation="landscape">
              <KopSekolahPrint />
              <h3 className="text-center text-[13pt] font-bold uppercase underline mb-4">DAFTAR NILAI</h3>
              <AttachmentPrintBlock attachment={p.daftarNilaiAttachment} />
            </div>
          </div>
        ) : groupedKelas.length === 0 ? (
          <div className={LANDSCAPE_PAGE_WRAPPER_CLASS}>
            <div className="pdf-page-block" data-pdf-orientation="landscape">
              <KopSekolahPrint />
              <h3 className="text-center text-[13pt] font-bold uppercase underline mb-2">DAFTAR NILAI</h3>
              <p className="text-[12pt] text-slate-600 italic text-center">
                Belum ada daftar nilai peserta didik.
              </p>
            </div>
          </div>
        ) : (
          groupedKelas.map((grp) => (
            <div key={grp.kelas} className={LANDSCAPE_PAGE_WRAPPER_CLASS}>
              <div className="pdf-page-block" data-pdf-orientation="landscape">
                <KopSekolahPrint />
              <h3 className="text-center text-[13pt] font-bold uppercase underline mb-3">
                DAFTAR NILAI
              </h3>

              <div className="grid grid-cols-2 gap-6 text-[12pt] text-black mb-3">
                <table>
                  <tbody>
                    <tr>
                      <td className="pr-3 py-0.5 w-36">Nama Sekolah</td>
                      <td className="pr-2">:</td>
                      <td>{schoolName}</td>
                    </tr>
                    <tr>
                      <td className="pr-3 py-0.5">Mata Pelajaran</td>
                      <td className="pr-2">:</td>
                      <td>{mapelName}</td>
                    </tr>
                    <tr>
                      <td className="pr-3 py-0.5">Tahun Pelajaran</td>
                      <td className="pr-2">:</td>
                      <td>{period.tahunAjaran}</td>
                    </tr>
                  </tbody>
                </table>
                <table>
                  <tbody>
                    <tr>
                      <td className="pr-3 py-0.5 w-28">Kelas</td>
                      <td className="pr-2">:</td>
                      <td className="font-bold">{grp.kelas}</td>
                    </tr>
                    <tr>
                      <td className="pr-3 py-0.5">Semester</td>
                      <td className="pr-2">:</td>
                      <td>{period.semester}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <table className="w-full text-[9.5pt] border-collapse border border-black">
                <thead>
                  <tr>
                    <th rowSpan={3} className="border border-black px-1 py-1 text-center w-7">
                      No
                    </th>
                    <th rowSpan={3} className="border border-black px-1.5 py-1 text-center">
                      Nama
                    </th>
                    <th colSpan={10} className="border border-black px-1 py-0.5 text-center">
                      NILAI
                    </th>
                    <th
                      rowSpan={3}
                      className="border border-black px-1 py-1 text-center w-11"
                    >
                      Rata2 Nilai
                    </th>
                    <th rowSpan={3} className="border border-black px-1 py-1 text-center w-9">
                      STS
                    </th>
                    <th rowSpan={3} className="border border-black px-1 py-1 text-center w-9">
                      SAS
                    </th>
                    <th
                      rowSpan={3}
                      className="border border-black px-1 py-1 text-center w-12"
                    >
                      NILAI AKHIR
                    </th>
                  </tr>
                  <tr>
                    {ident.tpLabels.map((lbl, i) => (
                      <th key={i} colSpan={2} className="border border-black px-0.5 py-0.5 text-center">
                        {lbl}
                      </th>
                    ))}
                  </tr>
                  <tr className="text-[8.5pt]">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <React.Fragment key={num}>
                        <th className="border border-black px-0.5 py-0.5 text-center">
                          Prtk {num}
                        </th>
                        <th className="border border-black px-0.5 py-0.5 text-center">
                          For {num}
                        </th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {grp.rows.map((r, idx) => (
                    <tr key={r.id}>
                      <td className="border border-black px-1 py-0.5 text-center">
                        {idx + 1}
                      </td>
                      <td className="border border-black px-1.5 py-0.5">{r.namaSiswa}</td>
                      {[
                        r.prtk1,
                        r.for1,
                        r.prtk2,
                        r.for2,
                        r.prtk3,
                        r.for3,
                        r.prtk4,
                        r.for4,
                        r.prtk5,
                        r.for5,
                      ].map((val, cIdx) => (
                        <td
                          key={cIdx}
                          className="border border-black px-0.5 py-0.5 text-center"
                        >
                          {val !== null && val !== undefined ? val : ''}
                        </td>
                      ))}
                      <td className="border border-black px-1 py-0.5 text-center">
                        {r.rataRataNilai ?? r.nilai ?? ''}
                      </td>
                      <td className="border border-black px-1 py-0.5 text-center">
                        {r.sts !== null && r.sts !== undefined ? r.sts : ''}
                      </td>
                      <td className="border border-black px-1 py-0.5 text-center">
                        {r.sas !== null && r.sas !== undefined ? r.sas : ''}
                      </td>
                      <td className="border border-black px-1 py-0.5 text-center font-bold">
                        {r.sts || r.sas ? r.nilai : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <PenilaianSignatureBlock
                profile={profile}
                period={period}
                rightTitle={`Guru Mata Pelajaran\n${mapelName}`}
              />
              </div>
            </div>
          ))
        )}
      </>

      {/* BAGIAN 6: RENCANA TINDAK LANJUT MODEL 4F (A4 POTRET) */}
      <div className={PORTRAIT_PAGE_WRAPPER_CLASS}>
        <div className="pdf-page-block">
          <KopSekolahPrint />
        <div className="text-center mb-5 space-y-0.5">
          <h3 className="text-[12pt] font-bold uppercase tracking-wide text-black">
            RENCANA TINDAK LANJUT
          </h3>
          <div className="text-[12pt] font-bold uppercase text-black">
            {rtl4f.judulRtl ||
              `HASIL ANALISIS FORMATIF MATERI ${(ident.materiPokok || '').toUpperCase()}`}
          </div>
          <div className="text-[12pt] font-bold uppercase text-black">
            TAHUN AJARAN {period.tahunAjaran}
          </div>
        </div>

        {p.rencanaTindakLanjut.mode === 'upload' ? (
          <AttachmentPrintBlock attachment={p.rencanaTindakLanjut.attachment} />
        ) : hasRtl4f ? (
          <div className="space-y-4 text-[12pt] text-black">
            <div>
              <h4 className="font-bold text-black mb-1">A. Fact (Fakta)</h4>
              <div className="pl-4">
                <FormattedUraian text={rtl4f.fact} className="text-[12pt] text-black" />
              </div>
            </div>

            <div>
              <h4 className="font-bold text-black mb-1">B. Feeling (Perasaan)</h4>
              <div className="pl-4">
                <FormattedUraian text={rtl4f.feeling} className="text-[12pt] text-black" />
              </div>
            </div>

            <div>
              <h4 className="font-bold text-black mb-1">C. Finding (Temuan)</h4>
              <div className="pl-4">
                <FormattedUraian text={rtl4f.finding} className="text-[12pt] text-black" />
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-black">D. Future (Rencana Ke Depan)</h4>
              {rtl4f.futureBankSoal.trim() && (
                <div className="pl-4">
                  <div className="font-bold text-black mb-1">
                    Memperbaiki Soal dan Pengelolaan Bank Soal
                  </div>
                  <FormattedUraian text={rtl4f.futureBankSoal} className="text-[12pt] text-black" />
                </div>
              )}
              {rtl4f.futureStrategiLapangan.trim() && (
                <div className="pl-4">
                  <div className="font-bold text-black mb-1">
                    Perbaikan Strategi Pembelajaran di Lapangan
                  </div>
                  <FormattedUraian
                    text={rtl4f.futureStrategiLapangan}
                    className="text-[12pt] text-black"
                  />
                </div>
              )}
            </div>
          </div>
        ) : (
          <HybridPrintSection title="Rencana Tindak Lanjut" value={p.rencanaTindakLanjut} />
        )}

        <PenilaianSignatureBlock profile={profile} period={period} />
        </div>
      </div>

      {/* BAGIAN 7: DOKUMENTASI PELAKSANAAN FORMATIF (A4 POTRET) */}
      <div className={PORTRAIT_PAGE_WRAPPER_CLASS}>
        <div className="pdf-page-block print-section">
          <h3 className="text-center text-[12pt] font-bold uppercase tracking-wide text-black mb-4">
            DOKUMENTASI PELAKSANAAN FORMATIF
          </h3>
          <PhotoGridPrint title="Dokumentasi Pelaksanaan Penilaian Formatif" items={p.dokumentasiFoto} />
          <PenilaianSignatureBlock profile={profile} period={period} />
        </div>
      </div>
    </div>
  );
};
