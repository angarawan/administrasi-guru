import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  CoverData,
  EkskulHadirRow,
  EkskulJadwalRow,
  EkskulPesertaRow,
  EkskulSarprasRow,
  EkstrakurikulerPayload,
  ReportPeriod,
  TeacherProfile,
} from '../../types/sikepo';
import { FileUploadBox } from '../HybridField';
import { PhotoGalleryField } from '../PhotoGalleryField';
import { ReportCoverForm } from '../ReportCoverForm';

interface Props {
  cover: CoverData;
  onCoverChange: (next: CoverData) => void;
  payload: EkstrakurikulerPayload;
  onChange: (next: EkstrakurikulerPayload) => void;
  profile: TeacherProfile;
  period: ReportPeriod;
}

const newId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

export const Module5Ekstrakurikuler: React.FC<Props> = ({
  cover,
  onCoverChange,
  payload,
  onChange,
  profile,
  period,
}) => {
  const [section, setSection] = useState<'perencanaan' | 'pelaksanaan'>('perencanaan');

  const addJadwal = () => {
    const row: EkskulJadwalRow = {
      id: newId('ej'),
      pertemuan: `Pertemuan ${payload.jadwalKegiatan.length + 1}`,
      tanggal: '',
      materi: '',
      tempat: 'Lapangan / Ruang Ekskul',
      penanggungJawab: profile.namaGuru || '',
    };
    onChange({ ...payload, jadwalKegiatan: [...payload.jadwalKegiatan, row] });
  };

  const addPeserta = () => {
    const row: EkskulPesertaRow = {
      id: newId('ep'),
      namaSiswa: '',
      kelas: '',
      peran: 'Anggota',
      statusAktif: 'Aktif',
    };
    onChange({ ...payload, daftarPeserta: [...payload.daftarPeserta, row] });
  };

  const addSarpras = () => {
    const row: EkskulSarprasRow = {
      id: newId('es'),
      namaAlat: '',
      jumlah: 1,
      kondisi: 'Baik',
      pemanfaatan: '',
    };
    onChange({ ...payload, sarprasAlat: [...payload.sarprasAlat, row] });
  };

  const addHadir = () => {
    const row: EkskulHadirRow = {
      id: newId('eh'),
      nama: '',
      peran: 'Peserta',
      kelasJabatan: '',
      hadirCount: 1,
      totalPertemuan: 4,
    };
    onChange({ ...payload, daftarHadirRows: [...payload.daftarHadirRows, row] });
  };

  return (
    <div className="space-y-6">
      <ReportCoverForm cover={cover} onChange={onCoverChange} profile={profile} period={period} />

      {/* Nama Ekstrakurikuler & Tab Perencanaan / Pelaksanaan */}
      <div className="border border-slate-200 rounded-xl bg-white p-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Nama Bidang Ekstrakurikuler
          </label>
          <input
            type="text"
            value={payload.namaEkstrakurikuler}
            onChange={(e) => onChange({ ...payload, namaEkstrakurikuler: e.target.value })}
            placeholder="Contoh: Pramuka / Paskibra / Karya Ilmiah Remaja / Basket"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto">
          <button
            type="button"
            onClick={() => setSection('perencanaan')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              section === 'perencanaan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            A. Perencanaan
          </button>
          <button
            type="button"
            onClick={() => setSection('pelaksanaan')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              section === 'pelaksanaan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            B. Pelaksanaan
          </button>
        </div>
      </div>

      {section === 'perencanaan' ? (
        <div className="space-y-6">
          {/* Pendahuluan: Harapan, Fakta, Target */}
          <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">1. Pendahuluan Perencanaan</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Uraikan kondisi dasar meliputi Harapan, Fakta di lapangan, dan Target kegiatan.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  a. Harapan
                </label>
                <textarea
                  rows={4}
                  value={payload.harapan}
                  onChange={(e) => onChange({ ...payload, harapan: e.target.value })}
                  placeholder="Harapan ideal pengembangan bakat & karakter siswa..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  b. Fakta
                </label>
                <textarea
                  rows={4}
                  value={payload.fakta}
                  onChange={(e) => onChange({ ...payload, fakta: e.target.value })}
                  placeholder="Kondisi nyata minat, kesiapan peserta, dan sarana saat ini..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  c. Target
                </label>
                <textarea
                  rows={4}
                  value={payload.target}
                  onChange={(e) => onChange({ ...payload, target: e.target.value })}
                  placeholder="Target terukur yang ingin dicapai pada semester ini..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Program Kegiatan / Jadwal */}
          <div className="border border-slate-200 rounded-xl bg-white p-5">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              2. Program Kegiatan / Jadwal
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg mb-3">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Pertemuan</th>
                    <th className="py-2.5 px-3 font-semibold">Tanggal</th>
                    <th className="py-2.5 px-3 font-semibold">Materi / Kegiatan</th>
                    <th className="py-2.5 px-3 font-semibold">Tempat</th>
                    <th className="py-2.5 px-3 font-semibold">Penanggung Jawab</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payload.jadwalKegiatan.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-500">
                        Belum ada jadwal kegiatan ekstrakurikuler.
                      </td>
                    </tr>
                  ) : (
                    payload.jadwalKegiatan.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.pertemuan}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalKegiatan: payload.jadwalKegiatan.map((r) =>
                                  r.id === row.id ? { ...r, pertemuan: e.target.value } : r
                                ),
                              })
                            }
                            className="w-28 px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="date"
                            value={row.tanggal}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalKegiatan: payload.jadwalKegiatan.map((r) =>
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
                            value={row.materi}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalKegiatan: payload.jadwalKegiatan.map((r) =>
                                  r.id === row.id ? { ...r, materi: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Topik latihan"
                            className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.tempat}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalKegiatan: payload.jadwalKegiatan.map((r) =>
                                  r.id === row.id ? { ...r, tempat: e.target.value } : r
                                ),
                              })
                            }
                            className="w-36 px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.penanggungJawab}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                jadwalKegiatan: payload.jadwalKegiatan.map((r) =>
                                  r.id === row.id ? { ...r, penanggungJawab: e.target.value } : r
                                ),
                              })
                            }
                            className="w-36 px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...payload,
                                jadwalKegiatan: payload.jadwalKegiatan.filter((r) => r.id !== row.id),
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
              onClick={addJadwal}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Jadwal</span>
            </button>
          </div>

          {/* Daftar Peserta */}
          <div className="border border-slate-200 rounded-xl bg-white p-5">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">3. Daftar Peserta</h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg mb-3">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Nama Siswa</th>
                    <th className="py-2.5 px-3 font-semibold">Kelas</th>
                    <th className="py-2.5 px-3 font-semibold">Peran / Jabatan</th>
                    <th className="py-2.5 px-3 font-semibold">Keaktifan</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payload.daftarPeserta.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        Belum ada peserta terdaftar.
                      </td>
                    </tr>
                  ) : (
                    payload.daftarPeserta.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.namaSiswa}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                daftarPeserta: payload.daftarPeserta.map((r) =>
                                  r.id === row.id ? { ...r, namaSiswa: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Nama peserta"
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
                                daftarPeserta: payload.daftarPeserta.map((r) =>
                                  r.id === row.id ? { ...r, kelas: e.target.value } : r
                                ),
                              })
                            }
                            className="w-24 px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.peran}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                daftarPeserta: payload.daftarPeserta.map((r) =>
                                  r.id === row.id ? { ...r, peran: e.target.value } : r
                                ),
                              })
                            }
                            className="w-32 px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2">
                          <select
                            value={row.statusAktif}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                daftarPeserta: payload.daftarPeserta.map((r) =>
                                  r.id === row.id
                                    ? {
                                        ...r,
                                        statusAktif: e.target.value as EkskulPesertaRow['statusAktif'],
                                      }
                                    : r
                                ),
                              })
                            }
                            className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                          >
                            <option value="Aktif">Aktif</option>
                            <option value="Cukup Aktif">Cukup Aktif</option>
                            <option value="Kurang Aktif">Kurang Aktif</option>
                          </select>
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...payload,
                                daftarPeserta: payload.daftarPeserta.filter((r) => r.id !== row.id),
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
              onClick={addPeserta}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Peserta</span>
            </button>
          </div>

          {/* Lampiran Alat / Sarpras */}
          <div className="border border-slate-200 rounded-xl bg-white p-5">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              4. Lampiran Alat / Sarana &amp; Prasarana (Sarpras)
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg mb-3">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Nama Alat / Sarpras</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Jumlah</th>
                    <th className="py-2.5 px-3 font-semibold">Kondisi</th>
                    <th className="py-2.5 px-3 font-semibold">Keterangan Pemanfaatan</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payload.sarprasAlat.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        Belum ada daftar alat/sarpras ekstrakurikuler.
                      </td>
                    </tr>
                  ) : (
                    payload.sarprasAlat.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.namaAlat}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                sarprasAlat: payload.sarprasAlat.map((r) =>
                                  r.id === row.id ? { ...r, namaAlat: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Nama alat/perlengkapan"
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
                                sarprasAlat: payload.sarprasAlat.map((r) =>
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
                                sarprasAlat: payload.sarprasAlat.map((r) =>
                                  r.id === row.id
                                    ? { ...r, kondisi: e.target.value as EkskulSarprasRow['kondisi'] }
                                    : r
                                ),
                              })
                            }
                            className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                          >
                            <option value="Baik">Baik</option>
                            <option value="Perlu Perbaikan">Perlu Perbaikan</option>
                            <option value="Rusak">Rusak</option>
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.pemanfaatan}
                            onChange={(e) =>
                              onChange({
                                ...payload,
                                sarprasAlat: payload.sarprasAlat.map((r) =>
                                  r.id === row.id ? { ...r, pemanfaatan: e.target.value } : r
                                ),
                              })
                            }
                            placeholder="Digunakan untuk..."
                            className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...payload,
                                sarprasAlat: payload.sarprasAlat.filter((r) => r.id !== row.id),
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
              onClick={addSarpras}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Alat / Sarpras</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Uraian Pelaksanaan Kegiatan Ekstrakurikuler
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1. Materi Kegiatan yang Disampaikan / Dilakukan
                </label>
                <textarea
                  rows={3}
                  value={payload.materiPelaksanaan}
                  onChange={(e) => onChange({ ...payload, materiPelaksanaan: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  2. Tujuan Kegiatan yang Ingin Dicapai
                </label>
                <textarea
                  rows={3}
                  value={payload.tujuanKegiatan}
                  onChange={(e) => onChange({ ...payload, tujuanKegiatan: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  3. Target Peserta atau Capaian Kegiatan
                </label>
                <textarea
                  rows={3}
                  value={payload.targetCapaianKegiatan}
                  onChange={(e) => onChange({ ...payload, targetCapaianKegiatan: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  4. Kondisi Sarpras Penunjang &amp; Pemanfaatannya
                </label>
                <textarea
                  rows={3}
                  value={payload.kondisiSarprasPemanfaatan}
                  onChange={(e) => onChange({ ...payload, kondisiSarprasPemanfaatan: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  5a. Harapan Jangka Pendek
                </label>
                <textarea
                  rows={3}
                  value={payload.harapanJangkaPendek}
                  onChange={(e) => onChange({ ...payload, harapanJangkaPendek: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  5b. Harapan Jangka Panjang
                </label>
                <textarea
                  rows={3}
                  value={payload.harapanJangkaPanjang}
                  onChange={(e) => onChange({ ...payload, harapanJangkaPanjang: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white leading-relaxed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                6. Uraian Pelaksanaan Kegiatan Berdasarkan Kondisi Nyata di Lapangan
              </label>
              <textarea
                rows={4}
                value={payload.uraianPelaksanaanNyata}
                onChange={(e) => onChange({ ...payload, uraianPelaksanaanNyata: e.target.value })}
                placeholder="Ceritakan jalannya kegiatan secara faktual di lapangan, antusiasme peserta, kendala, dan solusi..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white leading-relaxed"
              />
            </div>
          </div>

          {/* Daftar Hadir Peserta dan Pendamping */}
          <div className="border border-slate-200 rounded-xl bg-white p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  7. Daftar Hadir Peserta dan Pendamping
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Kehadiran peserta didik maupun pembina/pendamping ekstrakurikuler.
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
                        <th className="py-2.5 px-3 font-semibold">Nama</th>
                        <th className="py-2.5 px-3 font-semibold">Peran</th>
                        <th className="py-2.5 px-3 font-semibold">Kelas / Jabatan</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Hadir</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Total Pertemuan</th>
                        <th className="py-2.5 px-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {payload.daftarHadirRows.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-slate-500">
                            Belum ada daftar hadir peserta/pendamping.
                          </td>
                        </tr>
                      ) : (
                        payload.daftarHadirRows.map((row) => (
                          <tr key={row.id}>
                            <td className="p-2">
                              <input
                                type="text"
                                value={row.nama}
                                onChange={(e) =>
                                  onChange({
                                    ...payload,
                                    daftarHadirRows: payload.daftarHadirRows.map((r) =>
                                      r.id === row.id ? { ...r, nama: e.target.value } : r
                                    ),
                                  })
                                }
                                placeholder="Nama lengkap"
                                className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                              />
                            </td>
                            <td className="p-2">
                              <select
                                value={row.peran}
                                onChange={(e) =>
                                  onChange({
                                    ...payload,
                                    daftarHadirRows: payload.daftarHadirRows.map((r) =>
                                      r.id === row.id
                                        ? { ...r, peran: e.target.value as 'Peserta' | 'Pendamping' }
                                        : r
                                    ),
                                  })
                                }
                                className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                              >
                                <option value="Peserta">Peserta</option>
                                <option value="Pendamping">Pendamping</option>
                              </select>
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={row.kelasJabatan}
                                onChange={(e) =>
                                  onChange({
                                    ...payload,
                                    daftarHadirRows: payload.daftarHadirRows.map((r) =>
                                      r.id === row.id ? { ...r, kelasJabatan: e.target.value } : r
                                    ),
                                  })
                                }
                                placeholder="XI-B / Pembina"
                                className="w-32 px-2 py-1.5 border border-slate-300 rounded"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                min={0}
                                value={row.hadirCount}
                                onChange={(e) =>
                                  onChange({
                                    ...payload,
                                    daftarHadirRows: payload.daftarHadirRows.map((r) =>
                                      r.id === row.id ? { ...r, hadirCount: Number(e.target.value) } : r
                                    ),
                                  })
                                }
                                className="w-16 ml-auto block px-2 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                min={1}
                                value={row.totalPertemuan}
                                onChange={(e) =>
                                  onChange({
                                    ...payload,
                                    daftarHadirRows: payload.daftarHadirRows.map((r) =>
                                      r.id === row.id
                                        ? { ...r, totalPertemuan: Number(e.target.value) }
                                        : r
                                    ),
                                  })
                                }
                                className="w-16 ml-auto block px-2 py-1.5 border border-slate-300 rounded text-right font-mono-tabular"
                              />
                            </td>
                            <td className="p-2 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  onChange({
                                    ...payload,
                                    daftarHadirRows: payload.daftarHadirRows.filter(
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
                  onClick={addHadir}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Kehadiran</span>
                </button>
              </div>
            )}
          </div>

          <PhotoGalleryField
            label="8. Dokumentasi Foto Kegiatan Ekstrakurikuler"
            description="Foto yang menggambarkan proses kegiatan dan keterlibatan aktif peserta."
            items={payload.dokumentasiFoto}
            onChange={(dokumentasiFoto) => onChange({ ...payload, dokumentasiFoto })}
          />
        </div>
      )}
    </div>
  );
};
