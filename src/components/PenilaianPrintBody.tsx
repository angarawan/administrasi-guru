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

const KopSekolahPrint: React.FC = () => (
  <div className="mb-3">
    <img
      src="/assets/kop-sekolah-resmi.png"
      alt="Kop Resmi SMA Negeri 1 Tejakula"
      className="w-full h-auto block select-none"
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
  <div className="print-section mt-6 pt-3 grid grid-cols-2 gap-12 text-xs">
    <div className="leading-relaxed">
      <div className="text-slate-700">Mengetahui,</div>
      <div className="text-slate-700 underline">Ditandatangani secara elektronik oleh :</div>
      <div className="font-semibold text-slate-900 mb-14">{leftTitle}</div>
      <div className="font-bold text-slate-900 underline">
        {profile.namaKepalaSekolah || '________________________'}
      </div>
      <div className="font-mono-tabular text-slate-700">
        {formatNip(profile.nipKepalaSekolah)}
      </div>
    </div>

    <div className="leading-relaxed pl-8">
      <div className="text-slate-700">
        {profile.kota || 'Tejakula'}, {period.bulan || 'September 2026'}
      </div>
      <div className="font-semibold text-slate-900 mb-14">{rightTitle}</div>
      <div className="font-bold text-slate-900 underline">
        {rightName || profile.namaGuru || '________________________'}
      </div>
      <div className="font-mono-tabular text-slate-700">{formatNip(profile.nip)}</div>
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
    <div className="space-y-8 text-slate-900">
      {/* HALAMAN DAFTAR ISI */}
      <div className="print-section border-b border-slate-200 pb-6">
        <h2 className="text-center text-sm font-bold uppercase tracking-wide text-slate-900 mb-5">
          DAFTAR ISI
        </h2>
        <div className="max-w-lg mx-auto text-xs space-y-2">
          <div className="flex justify-between font-semibold text-slate-700 pb-1 border-b border-slate-200">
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
              <span className="text-slate-900 shrink-0">{label}</span>
              <span className="flex-1 border-b border-dotted border-slate-400" />
              <span className="font-mono-tabular text-slate-800 shrink-0">{num}</span>
            </div>
          ))}
        </div>
      </div>

      {/* BAGIAN 1: KISI-KISI FORMATIF */}
      <div className="print-section border-b border-slate-200 pb-6">
        <KopSekolahPrint />
        <div className="text-center mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
            KISI KISI FORMATIF
          </h3>
          <div className="text-xs font-bold uppercase text-slate-900">
            TAHUN AJARAN {period.tahunAjaran}
          </div>
        </div>

        <table className="text-xs mb-3">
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
                <td className="font-semibold pr-4 py-0.5 align-top w-36">{k}</td>
                <td className="pr-2 py-0.5 align-top">:</td>
                <td className="font-semibold py-0.5 align-top">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {p.kisiKisiMode === 'upload' ? (
          <AttachmentPrintBlock attachment={p.kisiKisiAttachment} />
        ) : p.kisiKisiRows.length === 0 ? (
          <p className="text-xs text-slate-500 italic">Belum ada butir kisi-kisi soal.</p>
        ) : (
          <table className="w-full text-[11px] border-collapse border border-slate-900">
            <thead>
              <tr className="bg-slate-100 text-slate-900">
                <th className="border border-slate-900 px-1.5 py-1.5 text-center w-8">No</th>
                <th className="border border-slate-900 px-1.5 py-1.5 text-center w-[18%]">
                  Capaian Pembelajaran (CP)
                </th>
                <th className="border border-slate-900 px-1.5 py-1.5 text-center w-[20%]">
                  Tujuan Pembelajaran (TP)
                </th>
                <th className="border border-slate-900 px-1.5 py-1.5 text-center w-[14%]">
                  Materi Pokok
                </th>
                <th className="border border-slate-900 px-1.5 py-1.5 text-center w-16">
                  Level Kognitif
                </th>
                <th className="border border-slate-900 px-1.5 py-1.5 text-center w-16">
                  Kategori Soal
                </th>
                <th className="border border-slate-900 px-1.5 py-1.5 text-center">
                  Indikator Soal
                </th>
                <th className="border border-slate-900 px-1.5 py-1.5 text-center w-10">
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
                    <td className="border border-slate-900 px-1.5 py-1.5 text-center font-mono-tabular align-top">
                      {idx + 1}
                    </td>
                    <td className="border border-slate-900 px-1.5 py-1.5 align-top text-justify leading-snug">
                      {showCp ? cpVal : ''}
                    </td>
                    <td className="border border-slate-900 px-1.5 py-1.5 align-top">
                      <FormattedUraian text={r.tujuanPembelajaran} />
                    </td>
                    <td className="border border-slate-900 px-1.5 py-1.5 align-top">
                      {r.materiPokok || '-'}
                    </td>
                    <td className="border border-slate-900 px-1.5 py-1.5 text-center font-mono-tabular align-top">
                      {r.levelKognitifLabel || bloomToLevelLabel(r.levelBloom)}
                    </td>
                    <td className="border border-slate-900 px-1.5 py-1.5 text-center align-top">
                      {r.bentukSoal || 'Pilihan Ganda'}
                    </td>
                    <td className="border border-slate-900 px-1.5 py-1.5 align-top">
                      <FormattedUraian text={r.indikatorSoal} />
                    </td>
                    <td className="border border-slate-900 px-1.5 py-1.5 text-center font-mono-tabular align-top">
                      {r.nomorSoal}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* BAGIAN 2: LEMBAR TELAAH SOAL PILIHAN GANDA (ANALISIS KUALITATIF) */}
      <div className="print-section border-b border-slate-200 pb-6">
        <div className="text-center mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
            LEMBAR TELAAH SOAL PILIHAN GANDA
          </h3>
          <div className="text-xs font-bold uppercase text-slate-900">{schoolName}</div>
        </div>

        <div className="grid grid-cols-2 gap-6 text-xs mb-3">
          <table>
            <tbody>
              <tr>
                <td className="pr-3 py-0.5 w-28">Mata Pelajaran</td>
                <td className="pr-2">:</td>
                <td className="font-medium">{telaah.mataPelajaran || mapelName}</td>
              </tr>
              <tr>
                <td className="pr-3 py-0.5">Jumlah Soal</td>
                <td className="pr-2">:</td>
                <td className="font-medium">{telaah.jumlahSoal} Soal</td>
              </tr>
            </tbody>
          </table>
          <table>
            <tbody>
              <tr>
                <td className="pr-3 py-0.5 w-28">Penyusun Soal</td>
                <td className="pr-2">:</td>
                <td className="font-medium">{telaah.penyusunSoal || profile.namaGuru || '-'}</td>
              </tr>
              <tr>
                <td className="pr-3 py-0.5">Penelaah</td>
                <td className="pr-2">:</td>
                <td className="font-medium">{telaah.penelaah || '-'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {telaah.mode === 'upload' ? (
          <AttachmentPrintBlock attachment={telaah.attachment} />
        ) : (
          <>
            <table className="w-full text-[9.5px] border-collapse border border-slate-900">
              <thead>
                <tr className="bg-slate-100">
                  <th
                    rowSpan={2}
                    className="border border-slate-900 px-1.5 py-1 text-center font-semibold w-[36%]"
                  >
                    Aspek yang ditelaah
                  </th>
                  <th
                    colSpan={telaah.jumlahSoal}
                    className="border border-slate-900 px-1 py-0.5 text-center font-semibold"
                  >
                    Nomor Soal *)
                  </th>
                </tr>
                <tr className="bg-slate-50">
                  {Array.from({ length: telaah.jumlahSoal }, (_, i) => (
                    <th
                      key={i}
                      className="border border-slate-900 px-0.5 py-0.5 text-center font-mono-tabular"
                    >
                      {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {telaahGroups.map((grp) => (
                  <React.Fragment key={grp.section}>
                    <tr className="bg-slate-50 font-bold">
                      <td
                        colSpan={telaah.jumlahSoal + 1}
                        className="border border-slate-900 px-1.5 py-0.5"
                      >
                        {grp.section}
                      </td>
                    </tr>
                    {grp.items.map((asp) => {
                      const rowObj = telaah.rows.find((r) => r.aspectId === asp.id);
                      const vals = rowObj?.values || [];
                      return (
                        <tr key={asp.id}>
                          <td className="border border-slate-900 px-1.5 py-0.5 leading-tight">
                            {asp.label}
                          </td>
                          {Array.from({ length: telaah.jumlahSoal }, (_, qIdx) => (
                            <td
                              key={qIdx}
                              className="border border-slate-900 px-0.5 py-0.5 text-center font-mono-tabular"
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

            <div className="mt-2 text-[10px] text-slate-700 leading-snug space-y-0.5">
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

      {/* BAGIAN 3: SOAL FORMATIF */}
      <div className="print-section border-b border-slate-200 pb-6">
        <KopSekolahPrint />
        <div className="text-center mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
            SOAL FORMATIF {(ident.materiPokok || 'PEMBELAJARAN').toUpperCase()}
          </h3>
          <div className="text-xs font-bold uppercase text-slate-900">
            TAHUN AJARAN {period.tahunAjaran}
          </div>
        </div>

        <table className="text-xs mb-4">
          <tbody>
            <tr>
              <td className="pr-4 py-0.5 w-28">Mata Pelajaran</td>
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
          <div className="space-y-3.5 text-xs">
            {soalItems.map((item) => (
              <div key={item.id} className="pdf-break-item space-y-1">
                <div className="flex items-start gap-2 leading-relaxed text-justify">
                  <span className="font-bold shrink-0 font-mono-tabular">{item.nomorSoal}.</span>
                  <div className="flex-1">{item.pertanyaan}</div>
                </div>
                <div className="pl-5 space-y-0.5">
                  {(['A', 'B', 'C', 'D', 'E'] as const).map((opt) => {
                    const key = `pilihan${opt}` as keyof typeof item;
                    const text = String(item[key] || '');
                    if (!text.trim()) return null;
                    return (
                      <div key={opt} className="flex items-start gap-2 leading-relaxed text-justify">
                        <span className="font-semibold w-4 shrink-0">{opt}.</span>
                        <span className="flex-1">{text}</span>
                      </div>
                    );
                  })}
                  <div className="pt-0.5 font-bold text-slate-900">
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
            <p className="text-xs text-slate-500 italic">Belum ada butir Soal Formatif.</p>
          )}
      </div>

      {/* BAGIAN 4: ANALISIS BUTIR SOAL (ANALISIS KUANTITATIF) */}
      <div className="print-section border-b border-slate-200 pb-6">
        <div className="bg-slate-200/80 border border-slate-900 py-1.5 text-center mb-0">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
            ANALISIS BUTIR SOAL
          </h3>
        </div>

        <table className="w-full text-[11px] border-x border-b border-slate-900 mb-0">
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
                <td className="px-2.5 py-0.5 font-bold w-40">{k}</td>
                <td className="px-1 py-0.5 w-3">:</td>
                <td className="px-2 py-0.5 font-semibold">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {p.analisisKuantitatifMode === 'upload' ? (
          <div className="mt-3">
            <AttachmentPrintBlock attachment={p.analisisKuantitatifAttachment} />
          </div>
        ) : p.analisisKuantitatifRows.length === 0 ? (
          <p className="text-xs text-slate-500 italic mt-3">
            Belum ada data analisis kuantitatif butir soal.
          </p>
        ) : (
          <>
            <table className="w-full text-[11px] border-collapse border border-slate-900">
              <thead>
                <tr className="bg-slate-100">
                  <th rowSpan={2} className="border border-slate-900 px-2 py-1 text-center w-16">
                    Nomor Soal
                  </th>
                  <th colSpan={2} className="border border-slate-900 px-2 py-1 text-center">
                    Tingkat Kesukaran
                  </th>
                  <th colSpan={2} className="border border-slate-900 px-2 py-1 text-center">
                    Daya Beda
                  </th>
                  <th rowSpan={2} className="border border-slate-900 px-2 py-1 text-center">
                    Status Soal
                  </th>
                </tr>
                <tr className="bg-slate-50">
                  <th className="border border-slate-900 px-2 py-0.5 text-center w-16">Indeks</th>
                  <th className="border border-slate-900 px-2 py-0.5 text-center">Tafsiran</th>
                  <th className="border border-slate-900 px-2 py-0.5 text-center w-16">Indeks</th>
                  <th className="border border-slate-900 px-2 py-0.5 text-center">Tafsiran</th>
                </tr>
              </thead>
              <tbody>
                {p.analisisKuantitatifRows.map((r) => (
                  <tr key={r.id}>
                    <td className="border border-slate-900 px-2 py-1 text-center font-mono-tabular">
                      {r.nomorSoal}
                    </td>
                    <td className="border border-slate-900 px-2 py-1 text-center font-mono-tabular">
                      {r.tingkatKesukaranIndeks || r.indeksKesukaran || '-'}
                    </td>
                    <td className="border border-slate-900 px-2 py-1 text-center">
                      {r.tingkatKesukaranTafsiran || '-'}
                    </td>
                    <td className="border border-slate-900 px-2 py-1 text-center font-mono-tabular">
                      {r.dayaBedaIndeks || r.dayaPembeda || '-'}
                    </td>
                    <td className="border border-slate-900 px-2 py-1 text-center">
                      {r.dayaBedaTafsiran || '-'}
                    </td>
                    <td className="border border-slate-900 px-2 py-1 text-center font-medium">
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
                  className="text-xs text-slate-800"
                />
              </div>
            )}
          </>
        )}

        <PenilaianSignatureBlock profile={profile} period={period} />
      </div>

      {/* BAGIAN 5: DAFTAR NILAI (PER KELAS) */}
      <div className="print-section border-b border-slate-200 pb-6 space-y-8">
        {p.daftarNilaiMode === 'upload' ? (
          <div>
            <KopSekolahPrint />
            <h3 className="text-center text-sm font-bold uppercase underline mb-4">DAFTAR NILAI</h3>
            <AttachmentPrintBlock attachment={p.daftarNilaiAttachment} />
          </div>
        ) : groupedKelas.length === 0 ? (
          <div>
            <KopSekolahPrint />
            <h3 className="text-center text-sm font-bold uppercase underline mb-2">DAFTAR NILAI</h3>
            <p className="text-xs text-slate-500 italic text-center">
              Belum ada daftar nilai peserta didik.
            </p>
          </div>
        ) : (
          groupedKelas.map((grp) => (
            <div key={grp.kelas} className="print-section">
              <KopSekolahPrint />
              <h3 className="text-center text-sm font-bold uppercase underline mb-3">
                DAFTAR NILAI
              </h3>

              <div className="grid grid-cols-2 gap-6 text-xs mb-2">
                <table>
                  <tbody>
                    <tr>
                      <td className="pr-3 py-0.5 w-28">Nama Sekolah</td>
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
                      <td className="font-mono-tabular">{period.tahunAjaran}</td>
                    </tr>
                  </tbody>
                </table>
                <table>
                  <tbody>
                    <tr>
                      <td className="pr-3 py-0.5 w-24">Kelas</td>
                      <td className="pr-2">:</td>
                      <td className="font-semibold">{grp.kelas}</td>
                    </tr>
                    <tr>
                      <td className="pr-3 py-0.5">Semester</td>
                      <td className="pr-2">:</td>
                      <td>{period.semester}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <table className="w-full text-[10px] border-collapse border border-slate-900">
                <thead>
                  <tr className="bg-slate-100">
                    <th rowSpan={3} className="border border-slate-900 px-1 py-1 text-center w-7">
                      No
                    </th>
                    <th rowSpan={3} className="border border-slate-900 px-1.5 py-1 text-center">
                      Nama
                    </th>
                    <th colSpan={10} className="border border-slate-900 px-1 py-0.5 text-center">
                      NILAI
                    </th>
                    <th
                      rowSpan={3}
                      className="border border-slate-900 px-1 py-1 text-center w-11"
                    >
                      Rata2 Nilai
                    </th>
                    <th rowSpan={3} className="border border-slate-900 px-1 py-1 text-center w-9">
                      STS
                    </th>
                    <th rowSpan={3} className="border border-slate-900 px-1 py-1 text-center w-9">
                      SAS
                    </th>
                    <th
                      rowSpan={3}
                      className="border border-slate-900 px-1 py-1 text-center w-12"
                    >
                      NILAI AKHIR
                    </th>
                  </tr>
                  <tr className="bg-slate-50">
                    {ident.tpLabels.map((lbl, i) => (
                      <th key={i} colSpan={2} className="border border-slate-900 px-0.5 py-0.5 text-center">
                        {lbl}
                      </th>
                    ))}
                  </tr>
                  <tr className="bg-slate-50 text-[9px]">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <React.Fragment key={num}>
                        <th className="border border-slate-900 px-0.5 py-0.5 text-center">
                          Prtk {num}
                        </th>
                        <th className="border border-slate-900 px-0.5 py-0.5 text-center">
                          For {num}
                        </th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {grp.rows.map((r, idx) => (
                    <tr key={r.id}>
                      <td className="border border-slate-900 px-1 py-0.5 text-center font-mono-tabular">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-900 px-1.5 py-0.5">{r.namaSiswa}</td>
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
                          className="border border-slate-900 px-0.5 py-0.5 text-center font-mono-tabular"
                        >
                          {val !== null && val !== undefined ? val : ''}
                        </td>
                      ))}
                      <td className="border border-slate-900 px-1 py-0.5 text-center font-mono-tabular">
                        {r.rataRataNilai ?? r.nilai ?? ''}
                      </td>
                      <td className="border border-slate-900 px-1 py-0.5 text-center font-mono-tabular">
                        {r.sts !== null && r.sts !== undefined ? r.sts : ''}
                      </td>
                      <td className="border border-slate-900 px-1 py-0.5 text-center font-mono-tabular">
                        {r.sas !== null && r.sas !== undefined ? r.sas : ''}
                      </td>
                      <td className="border border-slate-900 px-1 py-0.5 text-center font-mono-tabular font-semibold">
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
          ))
        )}
      </div>

      {/* BAGIAN 6: RENCANA TINDAK LANJUT (MODEL 4F) */}
      <div className="print-section border-b border-slate-200 pb-6">
        <KopSekolahPrint />
        <div className="text-center mb-5 space-y-0.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
            RENCANA TINDAK LANJUT
          </h3>
          <div className="text-xs font-bold uppercase text-slate-900">
            {rtl4f.judulRtl ||
              `HASIL ANALISIS FORMATIF MATERI ${(ident.materiPokok || '').toUpperCase()}`}
          </div>
          <div className="text-xs font-bold uppercase text-slate-900">
            TAHUN AJARAN {period.tahunAjaran}
          </div>
        </div>

        {p.rencanaTindakLanjut.mode === 'upload' ? (
          <AttachmentPrintBlock attachment={p.rencanaTindakLanjut.attachment} />
        ) : hasRtl4f ? (
          <div className="space-y-4 text-xs">
            <div>
              <h4 className="font-bold text-slate-900 mb-1">A. Fact (Fakta)</h4>
              <div className="pl-4">
                <FormattedUraian text={rtl4f.fact} className="text-xs text-slate-900" />
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-1">B. Feeling (Perasaan)</h4>
              <div className="pl-4">
                <FormattedUraian text={rtl4f.feeling} className="text-xs text-slate-900" />
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-1">C. Finding (Temuan)</h4>
              <div className="pl-4">
                <FormattedUraian text={rtl4f.finding} className="text-xs text-slate-900" />
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-slate-900">D. Future (Rencana Ke Depan)</h4>
              {rtl4f.futureBankSoal.trim() && (
                <div className="pl-4">
                  <div className="font-bold text-slate-900 mb-1">
                    Memperbaiki Soal dan Pengelolaan Bank Soal
                  </div>
                  <FormattedUraian text={rtl4f.futureBankSoal} className="text-xs text-slate-900" />
                </div>
              )}
              {rtl4f.futureStrategiLapangan.trim() && (
                <div className="pl-4">
                  <div className="font-bold text-slate-900 mb-1">
                    Perbaikan Strategi Pembelajaran di Lapangan
                  </div>
                  <FormattedUraian
                    text={rtl4f.futureStrategiLapangan}
                    className="text-xs text-slate-900"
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

      {/* BAGIAN 7: DOKUMENTASI PELAKSANAAN FORMATIF */}
      <div className="print-section">
        <h3 className="text-center text-xs font-bold uppercase tracking-wide text-slate-900 mb-4">
          DOKUMENTASI PELAKSANAAN FORMATIF
        </h3>
        <PhotoGridPrint title="Dokumentasi Pelaksanaan Penilaian Formatif" items={p.dokumentasiFoto} />
        <PenilaianSignatureBlock profile={profile} period={period} />
      </div>
    </div>
  );
};
