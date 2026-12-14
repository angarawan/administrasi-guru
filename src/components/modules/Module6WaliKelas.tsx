import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  CoverData,
  InventarisKelasRow,
  ReportPeriod,
  TeacherProfile,
  WaliKelasKasusRow,
  WaliKelasKehadiranRow,
  WaliKelasPayload,
} from '../../types/sikepo';
import { FileUploadBox } from '../HybridField';
import { PhotoGalleryField } from '../PhotoGalleryField';
import { ReportCoverForm } from '../ReportCoverForm';

interface Props {
  cover: CoverData;
  onCoverChange: (next: CoverData) => void;
  payload: WaliKelasPayload;
  onChange: (next: WaliKelasPayload) => void;
  profile: TeacherProfile;
  period: ReportPeriod;
}

const newId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

export const Module6WaliKelas: React.FC<Props> = ({
  cover,
  onCoverChange,
  payload,
  onChange,
  profile,
  period,
}) => {
  const addKehadiran = () => {
    const row: WaliKelasKehadiranRow = {
      id: newId('wk'),
      namaSiswa: '',
      hadir: 20,
      sakit: 0,
      izin: 0,
      alpha: 0,
      catatanTindakan: '',
      pemantauanLanjutan: '',
    };
    onChange({ ...payload, kehadiranRows: [...payload.kehadiranRows, row] });
  };

  const addKasus = () => {
    const row: WaliKelasKasusRow = {
      id: newId('ks'),
      namaSiswa: '',
      kategori: 'Alpha > 1x',
      uraianMasalah: '',
      tindakLanjut: '',
      hasilPendampingan: '',
    };
    onChange({ ...payload, kasusTindakLanjut: [...payload.kasusTindakLanjut, row] });
  };

  const addInventaris = () => {
    const row: InventarisKelasRow = {
      id: newId('inv'),
      namaBarang: '',
      jumlah: 1,
      kondisi: 'Baik',
      tindakLanjutPerbaikan: '',
    };
    onChange({ ...payload, inventarisKelas: [...payload.inventarisKelas, row] });
  };

  return (
    <div className="space-y-6">
      <ReportCoverForm cover={cover} onChange={onCoverChange} profile={profile} period={period} />

      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Kelas Perwalian
        </label>
        <input
          type="text"
          value={payload.namaKelasPerwalian}
          onChange={(e) => onChange({ ...payload, namaKelasPerwalian: e.target.value })}
          placeholder="Contoh: XI-IPA 2"
          className="w-full max-w-sm px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        />
      </div>

      {/* 1. Daftar Kehadiran Murid & Pemantauan Lanjutan */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              1. Daftar Kehadiran Murid &amp; Pemantauan Lanjutan
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Dilengkapi catatan tindakan yang perlu dilakukan serta pemantauan lanjutan.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => onChange({ ...payload, kehadiranMode: 'manual' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.kehadiranMode === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Isi Tabel
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...payload, kehadiranMode: 'upload' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                payload.kehadiranMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Upload Berkas
            </button>
          </div>
        </div>

        {payload.kehadiranMode === 'upload' ? (
          <FileUploadBox
            attachment={payload.kehadiranAttachment}
            onChange={(kehadiranAttachment) => onChange({ ...payload, kehadiranAttachment })}
          />
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Nama Murid</th>
                    <th className="py-2.5 px-2 font-semibold text-right">H</th>
                    <th className="py-2.5 px-2 font-semibold text-right">S</th>
                    <th className="py-2.5 px-2 font-semibold text-right">I</th>
                    <th className="py-2.5 px-2 font-semibold text-right">A</th>
                    <th className="py-2.5 px-3 font-semibold">Catatan Tindakan</th>
                    <th className="py-2.5 px-3 font-semibold">Pemantauan Lanjutan</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payload.kehadiranRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-slate-500">
                        Belum ada data kehadiran murid perwalian.
                      </td>
                    </tr>
                  ) : (
                    payload.kehadiranRows.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.namaSiswa}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                kehadiranRows: payload.kehadiranRows.map((r) =>
                                  r.id === row.id ? { ...r, namaSiswa: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Nama murid"
                            className="w-full min-w-[140px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        {(['hadir', 'sakit', 'izin', 'alpha'] as const).map((field) => (
                          <td key={field} className="p-1.5">
                            <input
                              type="number"
                              min={0}
                              value={row[field]}
                              onChange={(e) =>
                                onChange({
                                  ...payload,
                                  kehadiranRows: payload.kehadiranRows.map((r) =>
                                    r.id === row.id ? { ...r, [field]: Number(e.target.value) } : r
                                  ),
                                })
                              }
                              className="w-12 ml-auto block px-1.5 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                            />
                          </td>
                        ))}
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.catatanTindakan}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                kehadiranRows: payload.kehadiranRows.map((r) =>
                                  r.id === row.id ? { ...r, catatanTindakan: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Hubungi orang tua..."
                            className="w-full min-w-[140px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.pemantauanLanjutan}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                kehadiranRows: payload.kehadiranRows.map((r) =>
                                  r.id === row.id ? { ...r, pemantauanLanjutan: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Pantau pekan depan"
                            className="w-full min-w-[140px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...payload,
                                kehadiranRows: payload.kehadiranRows.filter((r) => r.id !== row.id),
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
              onClick={addKehadiran}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Murid</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Tindak Lanjut Siswa Alpha > 1x / Terlambat / Bolos / Bermasalah */}
      <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            2. Tindak Lanjut Siswa Alpha &gt; 1x, Terlambat, Bolos, atau Bermasalah
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Catat langkah pembinaan dan lampirkan foto dokumentasi pendampingan siswa.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Nama Siswa</th>
                <th className="py-2.5 px-3 font-semibold">Kategori</th>
                <th className="py-2.5 px-3 font-semibold">Uraian Masalah</th>
                <th className="py-2.5 px-3 font-semibold">Tindak Lanjut Pendampingan</th>
                <th className="py-2.5 px-3 font-semibold">Hasil</th>
                <th className="py-2.5 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payload.kasusTindakLanjut.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    Belum ada catatan tindak lanjut kasus siswa.
                  </td>
                </tr>
              ) : (
                payload.kasusTindakLanjut.map((row) => (
                  <tr key={row.id}>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.namaSiswa}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            kasusTindakLanjut: payload.kasusTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, namaSiswa: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Nama siswa"
                        className="w-full min-w-[130px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={row.kategori}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            kasusTindakLanjut: payload.kasusTindakLanjut.map((r) =>
                              r.id === row.id
                                ? { ...r, kategori: e.target.value as WaliKelasKasusRow['kategori'] }
                                : r
                            ),
                          })
                        }
                        className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="Alpha > 1x">Alpha &gt; 1x</option>
                        <option value="Terlambat Berulang">Terlambat Berulang</option>
                        <option value="Bolos">Bolos</option>
                        <option value="Masalah Perilaku/Akademik">Masalah Perilaku/Akademik</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.uraianMasalah}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            kasusTindakLanjut: payload.kasusTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, uraianMasalah: e.target.value } : r
                            ),
                          })
                        }
                        className="w-full min-w-[150px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.tindakLanjut}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            kasusTindakLanjut: payload.kasusTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, tindakLanjut: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Konseling / home visit / panggilan"
                        className="w-full min-w-[150px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.hasilPendampingan}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            kasusTindakLanjut: payload.kasusTindakLanjut.map((r) =>
                              r.id === row.id ? { ...r, hasilPendampingan: e.target.value } : r
                            ),
                          })
                        }
                        className="w-full min-w-[120px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...payload,
                            kasusTindakLanjut: payload.kasusTindakLanjut.filter(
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
          onClick={addKasus}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Kasus Tindak Lanjut</span>
        </button>

        <PhotoGalleryField
          label="Dokumentasi Pendampingan Siswa Bermasalah"
          description="Lampirkan foto bukti pendampingan, pembinaan, atau komunikasi dengan orang tua/siswa."
          items={payload.fotoPendampinganKasus}
          onChange={(fotoPendampinganKasus) => onChange({ ...payload, fotoPendampinganKasus })}
        />
      </div>

      {/* 3. Kondisi Kelas & Inventaris */}
      <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            3. Inventaris &amp; Kondisi Kelas (Bersih, Rapi, Tertata)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Pendataan inventaris kelas dan tindak lanjut segera bila ditemukan masalah kecil.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Nama Inventaris</th>
                <th className="py-2.5 px-3 font-semibold text-right">Jumlah</th>
                <th className="py-2.5 px-3 font-semibold">Kondisi</th>
                <th className="py-2.5 px-3 font-semibold">Tindak Lanjut Masalah Kecil</th>
                <th className="py-2.5 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payload.inventarisKelas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    Belum ada pendataan inventaris kelas.
                  </td>
                </tr>
              ) : (
                payload.inventarisKelas.map((row) => (
                  <tr key={row.id}>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.namaBarang}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            inventarisKelas: payload.inventarisKelas.map((r) =>
                              r.id === row.id ? { ...r, namaBarang: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Meja, kursi, papan tulis, sapu..."
                        className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        value={row.jumlah}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            inventarisKelas: payload.inventarisKelas.map((r) =>
                              r.id === row.id ? { ...r, jumlah: Number(e.target.value) } : r
                            ),
                          })
                        }
                        className="w-16 ml-auto block px-2 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={row.kondisi}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            inventarisKelas: payload.inventarisKelas.map((r) =>
                              r.id === row.id
                                ? { ...r, kondisi: e.target.value as InventarisKelasRow['kondisi'] }
                                : r
                            ),
                          })
                        }
                        className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="Baik">Baik</option>
                        <option value="Masalah Kecil">Masalah Kecil</option>
                        <option value="Rusak">Rusak</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.tindakLanjutPerbaikan}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            inventarisKelas: payload.inventarisKelas.map((r) =>
                              r.id === row.id ? { ...r, tindakLanjutPerbaikan: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Perbaikan ringan / lapor sarpras"
                        className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...payload,
                            inventarisKelas: payload.inventarisKelas.filter((r) => r.id !== row.id),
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
          onClick={addInventaris}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Inventaris</span>
        </button>

        <textarea
          rows={3}
          value={payload.catatanKondisiKelas}
          onChange={(e) => onChange({ ...payload, catatanKondisiKelas: e.target.value })}
          placeholder="Catatan kondisi kebersihan, kerapian, dan penataan ruang kelas..."
          className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
        />

        <PhotoGalleryField
          label="Foto Kondisi Kelas & Inventaris"
          description="Lampirkan foto kondisi ruang kelas yang bersih, rapi, tertata beserta inventarisnya."
          items={payload.fotoKondisiKelas}
          onChange={(fotoKondisiKelas) => onChange({ ...payload, fotoKondisiKelas })}
        />
      </div>

      {/* 4. Struktur Organisasi Kelas & Program 7K */}
      <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">
          4. Struktur Organisasi Kelas &amp; Efektivitas Program 7K
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Fungsi Struktur Organisasi Kelas
            </label>
            <textarea
              rows={4}
              value={payload.strukturOrganisasiKelas}
              onChange={(e) => onChange({ ...payload, strukturOrganisasiKelas: e.target.value })}
              placeholder="Susunan pengurus kelas (Ketua, Wakil, Sekretaris, Bendahara, Seksi) dan keaktifan menjalankan tugas..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pelaksanaan Program 7K (Keamanan, Ketertiban, Kebersihan, Keindahan, Kekeluargaan, Kerindangan, Kesehatan)
            </label>
            <textarea
              rows={4}
              value={payload.evaluasiProgram7K}
              onChange={(e) => onChange({ ...payload, evaluasiProgram7K: e.target.value })}
              placeholder="Uraian efektivitas pelaksanaan jadwal piket dan 7K di kelas..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* 5. Kebersihan Bagian Spesifik & Kolaborasi Wali + Siswa */}
      <div className="space-y-4">
        <div className="border border-slate-200 rounded-xl bg-white p-5">
          <label className="block text-sm font-semibold text-slate-900 mb-1">
            5. Pendampingan Kebersihan Kelas (Kaca Jendela, Gantungan Jendela, Plafon, dll.)
          </label>
          <p className="text-xs text-slate-500 mb-3">
            Uraikan pendampingan pembersihan bagian-bagian detail kelas agar tetap bersih, rapi, dan berfungsi baik.
          </p>
          <textarea
            rows={3}
            value={payload.catatanKebersihanSpesifik}
            onChange={(e) => onChange({ ...payload, catatanKebersihanSpesifik: e.target.value })}
            placeholder="Catatan kegiatan pembersihan kaca jendela, gantungan/engsel jendela, plafon, sudut kelas bersama siswa..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white leading-relaxed"
          />
        </div>

        <PhotoGalleryField
          label="Foto Kolaborasi Wali Kelas & Siswa Membersihkan Kelas"
          description="Lampirkan foto tampak wali kelas dan siswa sedang berkolaborasi melakukan pembersihan bagian kelas."
          items={payload.fotoKebersihanKolaborasi}
          onChange={(fotoKebersihanKolaborasi) => onChange({ ...payload, fotoKebersihanKolaborasi })}
        />
      </div>

      {/* 6. Kegiatan Jumat Sehat & Kegiatan Lainnya */}
      <div className="space-y-4">
        <div className="border border-slate-200 rounded-xl bg-white p-5">
          <label className="block text-sm font-semibold text-slate-900 mb-1">
            6. Pendampingan Kegiatan Jumat Sehat &amp; Kegiatan Sekolah Lainnya
          </label>
          <p className="text-xs text-slate-500 mb-3">
            Catatan kehadiran dan pendampingan aktif wali kelas bersama siswa pada kegiatan Jumat Sehat.
          </p>
          <textarea
            rows={3}
            value={payload.catatanJumatSehat}
            onChange={(e) => onChange({ ...payload, catatanJumatSehat: e.target.value })}
            placeholder="Uraian kegiatan Jumat Sehat (senam, kerja bakti, sarapan sehat, dll.) dan partisipasi siswa..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white leading-relaxed"
          />
        </div>

        <PhotoGalleryField
          label="Foto Wali Kelas & Siswa Melaksanakan Jumat Sehat"
          description="Lampirkan foto tampak wali kelas dan siswa bersama-sama melaksanakan Jumat Sehat / kegiatan tertentu lainnya."
          items={payload.fotoJumatSehat}
          onChange={(fotoJumatSehat) => onChange({ ...payload, fotoJumatSehat })}
        />
      </div>
    </div>
  );
};
