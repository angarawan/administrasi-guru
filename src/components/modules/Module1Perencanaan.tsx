import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  CoverData,
  JadwalRow,
  MingguEfektifRow,
  PerencanaanPayload,
  PromesRow,
  ProtaRow,
  ReportPeriod,
  TeacherProfile,
} from '../../types/sikepo';
import { FileUploadBox, HybridField } from '../HybridField';
import { ReportCoverForm } from '../ReportCoverForm';

interface Props {
  cover: CoverData;
  onCoverChange: (next: CoverData) => void;
  payload: PerencanaanPayload;
  onChange: (next: PerencanaanPayload) => void;
  profile: TeacherProfile;
  period: ReportPeriod;
}

const newId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

export const Module1Perencanaan: React.FC<Props> = ({
  cover,
  onCoverChange,
  payload,
  onChange,
  profile,
  period,
}) => {
  const totalJpJadwal = payload.jadwalRows.reduce((sum, r) => sum + (Number(r.alokasiJp) || 0), 0);
  const totalMingguEfektif = payload.mingguEfektifRows.reduce(
    (sum, r) => sum + Math.max(0, (Number(r.jumlahMinggu) || 0) - (Number(r.mingguTidakEfektif) || 0)),
    0
  );
  const totalJamEfektif = totalMingguEfektif * (Number(payload.jpPerMinggu) || 0);

  const addJadwal = () => {
    const row: JadwalRow = {
      id: newId('jd'),
      hari: 'Senin',
      jamKe: '1-2',
      kelas: profile.faseKelas || '',
      mataPelajaran: profile.mataPelajaran || '',
      alokasiJp: 2,
    };
    onChange({ ...payload, jadwalRows: [...payload.jadwalRows, row] });
  };

  const addMinggu = () => {
    const row: MingguEfektifRow = {
      id: newId('me'),
      bulan: '',
      jumlahMinggu: 4,
      mingguTidakEfektif: 0,
      keteranganTidakEfektif: '',
    };
    onChange({ ...payload, mingguEfektifRows: [...payload.mingguEfektifRows, row] });
  };

  const addProta = () => {
    const row: ProtaRow = {
      id: newId('pt'),
      semester: period.semester,
      materiPokok: '',
      alokasiJp: 8,
      keterangan: '',
    };
    onChange({ ...payload, protaRows: [...payload.protaRows, row] });
  };

  const addPromes = () => {
    const row: PromesRow = {
      id: newId('pm'),
      bulan: '',
      tujuanPembelajaran: '',
      alokasiJp: 4,
      mingguKe: 'Minggu 1-2',
    };
    onChange({ ...payload, promesRows: [...payload.promesRows, row] });
  };

  return (
    <div className="space-y-6">
      <ReportCoverForm cover={cover} onChange={onCoverChange} profile={profile} period={period} />

      <HybridField
        label="1. Kalender Pendidikan"
        description="Unggah dokumen atau gambar Kalender Pendidikan resmi yang berlaku pada tahun ajaran ini."
        value={payload.kalenderPendidikan}
        onChange={(kalenderPendidikan) => onChange({ ...payload, kalenderPendidikan })}
        uploadOnly
      />

      {/* Jadwal Pelajaran */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              2. Jadwal Pelajaran &amp; Alokasi Waktu
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cantumkan hari, jam ke-, kelas, mata pelajaran, dan alokasi JP setiap mata pelajaran.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => onChange({ ...payload, jadwalMode: 'manual' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.jadwalMode === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Isi Tabel
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...payload, jadwalMode: 'upload' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.jadwalMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Upload Berkas
            </button>
          </div>
        </div>

        {payload.jadwalMode === 'upload' ? (
          <FileUploadBox
            attachment={payload.jadwalAttachment}
            onChange={(jadwalAttachment) => onChange({ ...payload, jadwalAttachment })}
          />
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Hari</th>
                    <th className="py-2.5 px-3 font-semibold">Jam Ke-</th>
                    <th className="py-2.5 px-3 font-semibold">Kelas</th>
                    <th className="py-2.5 px-3 font-semibold">Mata Pelajaran</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Alokasi (JP)</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payload.jadwalRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-500">
                        Belum ada baris jadwal pelajaran. Klik &ldquo;Tambah Jadwal&rdquo;.
                      </td>
                    </tr>
                  ) : (
                    payload.jadwalRows.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2">
                          <select
                            value={row.hari}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalRows: payload.jadwalRows.map((r) =>
                                  r.id === row.id ? { ...r, hari: e.target.value } : r
                                ),
                              })
                            }
                            className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                          >
                            {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((h) => (
                              <option key={h} value={h}>{h}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.jamKe}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalRows: payload.jadwalRows.map((r) =>
                                  r.id === row.id ? { ...r, jamKe: e.target.value } : r
                                ),
                              })
                            }
                            className="w-20 px-2 py-1.5 border border-slate-300 rounded font-mono-tabular"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.kelas}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalRows: payload.jadwalRows.map((r) =>
                                  r.id === row.id ? { ...r, kelas: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="XI-A"
                            className="w-24 px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.mataPelajaran}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalRows: payload.jadwalRows.map((r) =>
                                  r.id === row.id ? { ...r, mataPelajaran: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Mata pelajaran"
                            className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min={0}
                            value={row.alokasiJp}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalRows: payload.jadwalRows.map((r) =>
                                  r.id === row.id ? { ...r, alokasiJp: Number(e.target.value) } : r
                                ),
                              })
                            }
                            className="w-20 ml-auto block px-2 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...payload,
                                jadwalRows: payload.jadwalRows.filter((r) => r.id !== row.id),
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                            aria-label="Hapus baris"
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

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={addJadwal}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Jadwal</span>
              </button>
              <div className="text-xs text-slate-600">
                Total Alokasi Mingguan:{' '}
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {totalJpJadwal} JP
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rincian Minggu Efektif */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              3. Rincian Minggu Efektif / Hari Efektif Belajar
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Dasar penghitungan alokasi waktu pembelajaran efektif dalam satu semester.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => onChange({ ...payload, mingguEfektifMode: 'manual' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.mingguEfektifMode === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Isi Tabel
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...payload, mingguEfektifMode: 'upload' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.mingguEfektifMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Upload Berkas
            </button>
          </div>
        </div>

        {payload.mingguEfektifMode === 'upload' ? (
          <FileUploadBox
            attachment={payload.mingguEfektifAttachment}
            onChange={(mingguEfektifAttachment) => onChange({ ...payload, mingguEfektifAttachment })}
          />
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3">
              <label className="text-xs font-medium text-slate-700">
                Jumlah JP Mapel per Minggu:
              </label>
              <input
                type="number"
                min={1}
                value={payload.jpPerMinggu}
                onChange={(e) => onChange({ ...payload, jpPerMinggu: Number(e.target.value) })}
                className="w-20 px-2.5 py-1 text-xs font-mono-tabular border border-slate-300 rounded bg-white text-right"
              />
              <span className="text-xs text-slate-500">JP/minggu</span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Bulan</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Jml Minggu</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Tdk Efektif</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Efektif</th>
                    <th className="py-2.5 px-3 font-semibold">Keterangan Minggu Tidak Efektif</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payload.mingguEfektifRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-500">
                        Belum ada rincian minggu efektif. Klik &ldquo;Tambah Bulan&rdquo;.
                      </td>
                    </tr>
                  ) : (
                    payload.mingguEfektifRows.map((row) => {
                      const efektif = Math.max(0, (row.jumlahMinggu || 0) - (row.mingguTidakEfektif || 0));
                      return (
                        <tr key={row.id}>
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.bulan}
                              onChange={(e) =>
                                onChange({
                                  ...payload,
                                  mingguEfektifRows: payload.mingguEfektifRows.map((r) =>
                                    r.id === row.id ? { ...r, bulan: e.target.value } : r
                                  ),
                                })
                              }
                              placeholder="Juli / Agustus"
                              className="w-full min-w-[120px] px-2 py-1.5 border border-slate-300 rounded"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="number"
                              min={0}
                              value={row.jumlahMinggu}
                              onChange={(e) =>
                                onChange({
                                  ...payload,
                                  mingguEfektifRows: payload.mingguEfektifRows.map((r) =>
                                    r.id === row.id ? { ...r, jumlahMinggu: Number(e.target.value) } : r
                                  ),
                                })
                              }
                              className="w-16 ml-auto block px-2 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="number"
                              min={0}
                              value={row.mingguTidakEfektif}
                              onChange={(e) =>
                                onChange({
                                  ...payload,
                                  mingguEfektifRows: payload.mingguEfektifRows.map((r) =>
                                    r.id === row.id
                                      ? { ...r, mingguTidakEfektif: Number(e.target.value) }
                                      : r
                                  ),
                                })
                              }
                              className="w-16 ml-auto block px-2 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                            />
                          </td>
                          <td className="p-2 text-right font-mono-tabular font-semibold text-slate-900">
                            {efektif}
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.keteranganTidakEfektif}
                              onChange={(e) =>
                                onChange({
                                  ...payload,
                                  mingguEfektifRows: payload.mingguEfektifRows.map((r) =>
                                    r.id === row.id
                                      ? { ...r, keteranganTidakEfektif: e.target.value }
                                      : r
                                  ),
                                })
                              }
                              placeholder="MPLS / Penilaian Akhir / Libur"
                              className="w-full min-w-[180px] px-2 py-1.5 border border-slate-300 rounded"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...payload,
                                  mingguEfektifRows: payload.mingguEfektifRows.filter((r) => r.id !== row.id),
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

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={addMinggu}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Bulan</span>
              </button>
              <div className="text-xs text-slate-600 flex items-center gap-3">
                <span>
                  Minggu Efektif:{' '}
                  <strong className="font-mono-tabular text-slate-900">{totalMingguEfektif} Minggu</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Total Jam Efektif:{' '}
                  <strong className="font-mono-tabular text-blue-700">{totalJamEfektif} JP</strong>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Program Tahunan (Prota) */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">4. Program Tahunan (Prota)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribusi alokasi waktu materi pokok selama satu tahun pelajaran.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => onChange({ ...payload, protaMode: 'manual' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.protaMode === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Isi Tabel
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...payload, protaMode: 'upload' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.protaMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Upload Berkas
            </button>
          </div>
        </div>

        {payload.protaMode === 'upload' ? (
          <FileUploadBox
            attachment={payload.protaAttachment}
            onChange={(protaAttachment) => onChange({ ...payload, protaAttachment })}
          />
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Semester</th>
                    <th className="py-2.5 px-3 font-semibold">Materi Pokok / Elemen CP</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Alokasi (JP)</th>
                    <th className="py-2.5 px-3 font-semibold">Keterangan</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payload.protaRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        Belum ada data Prota. Klik &ldquo;Tambah Materi Prota&rdquo;.
                      </td>
                    </tr>
                  ) : (
                    payload.protaRows.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2">
                          <select
                            value={row.semester}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                protaRows: payload.protaRows.map((r) =>
                                  r.id === row.id
                                    ? { ...r, semester: e.target.value as 'Ganjil' | 'Genap' }
                                    : r
                                ),
                              })
                            }
                            className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                          >
                            <option value="Ganjil">Ganjil</option>
                            <option value="Genap">Genap</option>
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.materiPokok}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                protaRows: payload.protaRows.map((r) =>
                                  r.id === row.id ? { ...r, materiPokok: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Judul materi / bab"
                            className="w-full min-w-[200px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min={0}
                            value={row.alokasiJp}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                protaRows: payload.protaRows.map((r) =>
                                  r.id === row.id ? { ...r, alokasiJp: Number(e.target.value) } : r
                                ),
                              })
                            }
                            className="w-20 ml-auto block px-2 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.keterangan}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                protaRows: payload.protaRows.map((r) =>
                                  r.id === row.id ? { ...r, keterangan: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Catatan"
                            className="w-full min-w-[140px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...payload,
                                protaRows: payload.protaRows.filter((r) => r.id !== row.id),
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
              onClick={addProta}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Materi Prota</span>
            </button>
          </div>
        )}
      </div>

      {/* Program Semester (Promes) */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">5. Program Semester (Promes)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Penjabaran tujuan pembelajaran beserta minggu pelaksanaan dalam satu semester.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => onChange({ ...payload, promesMode: 'manual' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.promesMode === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Isi Tabel
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...payload, promesMode: 'upload' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.promesMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Upload Berkas
            </button>
          </div>
        </div>

        {payload.promesMode === 'upload' ? (
          <FileUploadBox
            attachment={payload.promesAttachment}
            onChange={(promesAttachment) => onChange({ ...payload, promesAttachment })}
          />
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Bulan</th>
                    <th className="py-2.5 px-3 font-semibold">Tujuan Pembelajaran / Materi</th>
                    <th className="py-2.5 px-3 font-semibold">Minggu Ke-</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Alokasi (JP)</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payload.promesRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        Belum ada data Promes. Klik &ldquo;Tambah Baris Promes&rdquo;.
                      </td>
                    </tr>
                  ) : (
                    payload.promesRows.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.bulan}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                promesRows: payload.promesRows.map((r) =>
                                  r.id === row.id ? { ...r, bulan: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Bulan"
                            className="w-28 px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.tujuanPembelajaran}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                promesRows: payload.promesRows.map((r) =>
                                  r.id === row.id ? { ...r, tujuanPembelajaran: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Tujuan pembelajaran"
                            className="w-full min-w-[200px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.mingguKe}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                promesRows: payload.promesRows.map((r) =>
                                  r.id === row.id ? { ...r, mingguKe: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="M1, M2"
                            className="w-28 px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min={0}
                            value={row.alokasiJp}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                promesRows: payload.promesRows.map((r) =>
                                  r.id === row.id ? { ...r, alokasiJp: Number(e.target.value) } : r
                                ),
                              })
                            }
                            className="w-20 ml-auto block px-2 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...payload,
                                promesRows: payload.promesRows.filter((r) => r.id !== row.id),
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
              onClick={addPromes}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Baris Promes</span>
            </button>
          </div>
        )}
      </div>

      <HybridField
        label="6. Capaian Pembelajaran & Alur Tujuan Pembelajaran (CP-ATP)"
        description="Tuliskan CP dan ATP yang disusun atau unggah dokumen CP-ATP."
        value={payload.cpAtp}
        onChange={(cpAtp) => onChange({ ...payload, cpAtp })}
        placeholder="Tuliskan elemen Capaian Pembelajaran dan rincian Alur Tujuan Pembelajaran..."
      />

      <HybridField
        label="7. Modul Ajar"
        description="Isi ringkasan komponen inti Modul Ajar atau unggah berkas Modul Ajar lengkap."
        value={payload.modulAjar}
        onChange={(modulAjar) => onChange({ ...payload, modulAjar })}
        placeholder="Identitas modul, kompetensi awal, profil pelajar, sarana prasarana, model pembelajaran, kegiatan inti, asesmen..."
      />

      <HybridField
        label="8. Lembar Kerja Murid (LKM / LKPD)"
        description="Isi panduan aktivitas murid atau unggah berkas LKM."
        value={payload.lkm}
        onChange={(lkm) => onChange({ ...payload, lkm })}
        placeholder="Judul LKM, petunjuk belajar, langkah kerja, pertanyaan pemantik, dan tugas murid..."
      />

      <HybridField
        label="9. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)"
        description="Tuliskan deskripsi kriteria/rubrik/interval nilai KKTP atau unggah berkas."
        value={payload.kktp}
        onChange={(kktp) => onChange({ ...payload, kktp })}
        placeholder="Contoh: Pendekatan interval nilai (0-40% belum mencapai, 41-74% remedial bagian tertentu, 75-100% tuntas)..."
      />
    </div>
  );
};
