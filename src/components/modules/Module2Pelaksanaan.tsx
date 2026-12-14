import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  CoverData,
  JurnalMengajarRow,
  KehadiranSiswaRow,
  PelaksanaanPayload,
  ReportPeriod,
  TeacherProfile,
  TindakLanjutSiswaRow,
} from '../../types/sikepo';
import { FileUploadBox, HybridField } from '../HybridField';
import { PhotoGalleryField } from '../PhotoGalleryField';
import { ReportCoverForm } from '../ReportCoverForm';

interface Props {
  cover: CoverData;
  onCoverChange: (next: CoverData) => void;
  payload: PelaksanaanPayload;
  onChange: (next: PelaksanaanPayload) => void;
  profile: TeacherProfile;
  period: ReportPeriod;
}

const newId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

export const Module2Pelaksanaan: React.FC<Props> = ({
  cover,
  onCoverChange,
  payload,
  onChange,
  profile,
  period,
}) => {
  const addJurnal = () => {
    const row: JurnalMengajarRow = {
      id: newId('jm'),
      tanggal: new Date().toISOString().slice(0, 10),
      kelas: profile.faseKelas || '',
      jamKe: '1-2',
      materi: '',
      aktivitas: '',
      ketercapaian: 'Tercapai',
    };
    onChange({ ...payload, jurnalMengajar: [...payload.jurnalMengajar, row] });
  };

  const addHadir = () => {
    const row: KehadiranSiswaRow = {
      id: newId('kh'),
      namaSiswa: '',
      kelas: profile.faseKelas || '',
      hadir: 0,
      sakit: 0,
      izin: 0,
      alpha: 0,
    };
    onChange({ ...payload, daftarHadirRows: [...payload.daftarHadirRows, row] });
  };

  const addTindakLanjut = () => {
    const row: TindakLanjutSiswaRow = {
      id: newId('tl'),
      tanggal: new Date().toISOString().slice(0, 10),
      namaSiswa: '',
      kelas: profile.faseKelas || '',
      kategoriMasalah: 'Terlambat',
      tindakLanjut: '',
      hasil: '',
    };
    onChange({ ...payload, catatanTindakLanjut: [...payload.catatanTindakLanjut, row] });
  };

  return (
    <div className="space-y-6">
      <ReportCoverForm cover={cover} onChange={onCoverChange} profile={profile} period={period} />

      <HybridField
        label="1. Modul Ajar dan LKPD yang Digunakan"
        description="Unggah atau tuliskan ringkasan Modul Ajar dan LKPD yang dilaksanakan pada periode ini."
        value={payload.modulDanLkpd}
        onChange={(modulDanLkpd) => onChange({ ...payload, modulDanLkpd })}
        placeholder="Rincian Modul Ajar dan LKPD yang diterapkan dalam pembelajaran..."
      />

      {/* Jurnal Mengajar */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900">2. Jurnal Mengajar</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Catatan pelaksanaan pembelajaran harian beserta aktivitas dan ketercapaian tujuan.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg mb-3">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Tanggal</th>
                <th className="py-2.5 px-3 font-semibold">Kelas</th>
                <th className="py-2.5 px-3 font-semibold">Jam Ke-</th>
                <th className="py-2.5 px-3 font-semibold">Materi / Topik</th>
                <th className="py-2.5 px-3 font-semibold">Aktivitas Pembelajaran</th>
                <th className="py-2.5 px-3 font-semibold">Ketercapaian</th>
                <th className="py-2.5 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payload.jurnalMengajar.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    Belum ada entri jurnal mengajar. Klik &ldquo;Tambah Jurnal&rdquo;.
                  </td>
                </tr>
              ) : (
                payload.jurnalMengajar.map((row) => (
                  <tr key={row.id}>
                    <td className="p-2">
                      <input
                        type="date"
                        value={row.tanggal}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalMengajar: payload.jurnalMengajar.map((r) =>
                              r.id === row.id ? { ...r, tanggal: e.target.value } : r
                            ),
                          })
                        }
                        className="px-2 py-1.5 border border-slate-300 rounded font-mono-tabular"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.kelas}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalMengajar: payload.jurnalMengajar.map((r) =>
                              r.id === row.id ? { ...r, kelas: e.target.value } : r
                            ),
                          })
                        }
                        className="w-20 px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.jamKe}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalMengajar: payload.jurnalMengajar.map((r) =>
                              r.id === row.id ? { ...r, jamKe: e.target.value } : r
                            ),
                          })
                        }
                        className="w-16 px-2 py-1.5 border border-slate-300 rounded font-mono-tabular"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.materi}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalMengajar: payload.jurnalMengajar.map((r) =>
                              r.id === row.id ? { ...r, materi: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Materi pokok"
                        className="w-full min-w-[140px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.aktivitas}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalMengajar: payload.jurnalMengajar.map((r) =>
                              r.id === row.id ? { ...r, aktivitas: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Diskusi, praktik, LKM"
                        className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={row.ketercapaian}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalMengajar: payload.jurnalMengajar.map((r) =>
                              r.id === row.id ? { ...r, ketercapaian: e.target.value } : r
                            ),
                          })
                        }
                        className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="Tercapai">Tercapai</option>
                        <option value="Sebagian">Sebagian</option>
                        <option value="Perlu Penguatan">Perlu Penguatan</option>
                      </select>
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...payload,
                            jurnalMengajar: payload.jurnalMengajar.filter((r) => r.id !== row.id),
                          })
                        }
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded"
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

        <button
          type="button"
          onClick={addJurnal}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Jurnal</span>
        </button>
      </div>

      {/* Daftar Hadir Siswa */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">3. Daftar Hadir Siswa</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Rekap kehadiran siswa selama pembelajaran (Hadir, Sakit, Izin, Alpha).
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => onChange({ ...payload, daftarHadirMode: 'manual' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.daftarHadirMode === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Isi Tabel
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...payload, daftarHadirMode: 'upload' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.daftarHadirMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Upload Berkas
            </button>
          </div>
        </div>

        {payload.daftarHadirMode === 'upload' ? (
          <FileUploadBox
            attachment={payload.daftarHadirAttachment}
            onChange={(daftarHadirAttachment) => onChange({ ...payload, daftarHadirAttachment })}
          />
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Nama Siswa</th>
                    <th className="py-2.5 px-3 font-semibold">Kelas</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Hadir</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Sakit</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Izin</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Alpha</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payload.daftarHadirRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-500">
                        Belum ada data kehadiran siswa.
                      </td>
                    </tr>
                  ) : (
                    payload.daftarHadirRows.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.namaSiswa}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                daftarHadirRows: payload.daftarHadirRows.map((r) =>
                                  r.id === row.id ? { ...r, namaSiswa: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Nama lengkap siswa"
                            className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.kelas}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                daftarHadirRows: payload.daftarHadirRows.map((r) =>
                                  r.id === row.id ? { ...r, kelas: e.target.value } : r
                                ),
                              })
                            }
                            className="w-20 px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        {(['hadir', 'sakit', 'izin', 'alpha'] as const).map((field) => (
                          <td key={field} className="p-2">
                            <input
                              type="number"
                              min={0}
                              value={row[field]}
                              onChange={(e) =>
                                onChange({
                                  ...payload,
                                  daftarHadirRows: payload.daftarHadirRows.map((r) =>
                                    r.id === row.id ? { ...r, [field]: Number(e.target.value) } : r
                                  ),
                                })
                              }
                              className="w-14 ml-auto block px-2 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                            />
                          </td>
                        ))}
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...payload,
                                daftarHadirRows: payload.daftarHadirRows.filter((r) => r.id !== row.id),
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded"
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
            <button
              type="button"
              onClick={addHadir}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Siswa</span>
            </button>
          </div>
        )}
      </div>

      {/* Catatan Tindak Lanjut Siswa */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900">
            4. Catatan Tindak Lanjut Siswa Perhatian Khusus
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Bagi siswa yang terlambat, bermasalah, atau memerlukan perhatian khusus.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg mb-3">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Tanggal</th>
                <th className="py-2.5 px-3 font-semibold">Nama Siswa</th>
                <th className="py-2.5 px-3 font-semibold">Kelas</th>
                <th className="py-2.5 px-3 font-semibold">Kategori</th>
                <th className="py-2.5 px-3 font-semibold">Tindak Lanjut Guru</th>
                <th className="py-2.5 px-3 font-semibold">Hasil / Perkembangan</th>
                <th className="py-2.5 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payload.catatanTindakLanjut.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    Belum ada catatan tindak lanjut siswa.
                  </td>
                </tr>
              ) : (
                payload.catatanTindakLanjut.map((row) => (
                  <tr key={row.id}>
                    <td className="p-2">
                      <input
                        type="date"
                        value={row.tanggal}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanTindakLanjut: payload.catatanTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, tanggal: e.target.value } : r
                            ),
                          })
                        }
                        className="px-2 py-1.5 border border-slate-300 rounded font-mono-tabular"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.namaSiswa}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanTindakLanjut: payload.catatanTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, namaSiswa: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Nama siswa"
                        className="w-full min-w-[130px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.kelas}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanTindakLanjut: payload.catatanTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, kelas: e.target.value } : r
                            ),
                          })
                        }
                        className="w-20 px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={row.kategoriMasalah}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanTindakLanjut: payload.catatanTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, kategoriMasalah: e.target.value } : r
                            ),
                          })
                        }
                        className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="Terlambat">Terlambat</option>
                        <option value="Bermasalah">Bermasalah</option>
                        <option value="Perhatian Khusus">Perhatian Khusus</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.tindakLanjut}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanTindakLanjut: payload.catatanTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, tindakLanjut: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Pembinaan / pendampingan"
                        className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.hasil}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanTindakLanjut: payload.catatanTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, hasil: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Hasil"
                        className="w-full min-w-[130px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...payload,
                            catatanTindakLanjut: payload.catatanTindakLanjut.filter(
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
                ))
              )}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          onClick={addTindakLanjut}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Catatan Tindak Lanjut</span>
        </button>
      </div>

      <HybridField
        label="5. Umpan Balik Guru terhadap Hasil Kerja Siswa pada LKM"
        description="Bisa diunggah foto/file hasil LKM beranotasi umpan balik atau diisi manual."
        value={payload.umpanBalikGuruLkm}
        onChange={(umpanBalikGuruLkm) => onChange({ ...payload, umpanBalikGuruLkm })}
        placeholder="Tuliskan bentuk umpan balik konstruktif yang diberikan pada hasil LKM siswa..."
      />

      <HybridField
        label="6. Refleksi dan Umpan Balik dari Siswa"
        description="Refleksi dan masukan siswa mengenai proses pembelajaran (upload atau isi manual)."
        value={payload.refleksiUmpanBalikSiswa}
        onChange={(refleksiUmpanBalikSiswa) => onChange({ ...payload, refleksiUmpanBalikSiswa })}
        placeholder="Ringkasan respons, kendala, dan kesan siswa terhadap proses pembelajaran..."
      />

      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <label className="block text-sm font-semibold text-slate-900 mb-1">
          7. Refleksi Guru atas Proses Pembelajaran &amp; Strategi (1 Bulan)
        </label>
        <p className="text-xs text-slate-500 mb-3">
          Evaluasi strategi mengajar yang telah diterapkan selama 1 bulan serta rencana perbaikannya.
        </p>
        <textarea
          rows={4}
          value={payload.refleksiGuruBulanan}
          onChange={(e) => onChange({ ...payload, refleksiGuruBulanan: e.target.value })}
          placeholder="Tuliskan refleksi mendalam mengenai efektivitas metode pembelajaran, keterlibatan siswa, kendala yang dihadapi, dan perbaikan strategi bulan berikutnya..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 leading-relaxed"
        />
      </div>

      <PhotoGalleryField
        label="8. Dokumentasi Foto Pelaksanaan Pembelajaran"
        description="Unggah foto kegiatan belajar mengajar atau tambahkan catatan dokumentasi manual."
        items={payload.dokumentasiFoto}
        onChange={(dokumentasiFoto) => onChange({ ...payload, dokumentasiFoto })}
      />
    </div>
  );
};
