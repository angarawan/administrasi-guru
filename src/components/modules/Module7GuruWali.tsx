import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  CoverData,
  GuruWaliPayload,
  JurnalGuruWaliRow,
  KolaborasiGuruWaliRow,
  ReportPeriod,
  SiswaBinaanRow,
  TeacherProfile,
} from '../../types/sikepo';
import { PhotoGalleryField } from '../PhotoGalleryField';
import { ReportCoverForm } from '../ReportCoverForm';

interface Props {
  cover: CoverData;
  onCoverChange: (next: CoverData) => void;
  payload: GuruWaliPayload;
  onChange: (next: GuruWaliPayload) => void;
  profile: TeacherProfile;
  period: ReportPeriod;
}

const newId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

export const Module7GuruWali: React.FC<Props> = ({
  cover,
  onCoverChange,
  payload,
  onChange,
  profile,
  period,
}) => {
  const addSiswaBinaan = () => {
    const row: SiswaBinaanRow = {
      id: newId('sb'),
      namaSiswa: '',
      kelas: '',
      profilAkademik: '',
      minatBakat: '',
      kebutuhanPendampingan: '',
    };
    const nextList = [...payload.siswaBinaan, row];
    onChange({
      ...payload,
      siswaBinaan: nextList,
      jumlahSiswaBinaan: nextList.length,
    });
  };

  const addJurnal = () => {
    const row: JurnalGuruWaliRow = {
      id: newId('jg'),
      tanggal: new Date().toISOString().slice(0, 10),
      namaSiswa: '',
      aspekBimbingan: 'Akademik',
      uraianPendampingan: '',
      responDanTindakLanjut: '',
    };
    onChange({ ...payload, jurnalPendampingan: [...payload.jurnalPendampingan, row] });
  };

  const addKolaborasi = () => {
    const row: KolaborasiGuruWaliRow = {
      id: newId('kg'),
      tanggal: new Date().toISOString().slice(0, 10),
      pihakTerkait: 'Orang Tua/Wali',
      namaSiswa: '',
      hasilKoordinasi: '',
    };
    onChange({ ...payload, catatanKolaborasi: [...payload.catatanKolaborasi, row] });
  };

  return (
    <div className="space-y-6">
      <ReportCoverForm cover={cover} onChange={onCoverChange} profile={profile} period={period} />

      {/* 1. Daftar & Profil Siswa Binaan */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              1. Daftar &amp; Profil Siswa Binaan Guru Wali
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pemetaan kondisi akademik, minat/bakat, serta kebutuhan pendampingan murid binaan.
            </p>
          </div>
          <div className="text-xs text-slate-600 font-mono-tabular">
            Total Binaan: <strong className="text-slate-900">{payload.siswaBinaan.length} Murid</strong>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg mb-3">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Nama Murid</th>
                <th className="py-2.5 px-3 font-semibold">Kelas</th>
                <th className="py-2.5 px-3 font-semibold">Profil Akademik</th>
                <th className="py-2.5 px-3 font-semibold">Minat &amp; Bakat</th>
                <th className="py-2.5 px-3 font-semibold">Kebutuhan Pendampingan</th>
                <th className="py-2.5 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payload.siswaBinaan.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    Belum ada daftar siswa binaan. Klik &ldquo;Tambah Siswa Binaan&rdquo;.
                  </td>
                </tr>
              ) : (
                payload.siswaBinaan.map((row) => (
                  <tr key={row.id}>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.namaSiswa}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            siswaBinaan: payload.siswaBinaan.map((r) =>
                              r.id === row.id ? { ...r, namaSiswa: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Nama murid"
                        className="w-full min-w-[140px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.kelas}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            siswaBinaan: payload.siswaBinaan.map((r) =>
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
                        value={row.profilAkademik}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            siswaBinaan: payload.siswaBinaan.map((r) =>
                              r.id === row.id ? { ...r, profilAkademik: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Baik / perlu penguatan numerasi"
                        className="w-full min-w-[150px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.minatBakat}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            siswaBinaan: payload.siswaBinaan.map((r) =>
                              r.id === row.id ? { ...r, minatBakat: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Sains / seni / olahraga"
                        className="w-full min-w-[130px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.kebutuhanPendampingan}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            siswaBinaan: payload.siswaBinaan.map((r) =>
                              r.id === row.id ? { ...r, kebutuhanPendampingan: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Fokus bimbingan"
                        className="w-full min-w-[150px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          const nextList = payload.siswaBinaan.filter((r) => r.id !== row.id);
                          onChange({
                            ...payload,
                            siswaBinaan: nextList,
                            jumlahSiswaBinaan: nextList.length,
                          });
                        }}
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
          onClick={addSiswaBinaan}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Siswa Binaan</span>
        </button>
      </div>

      {/* 2. Jurnal Pendampingan & Bimbingan Berkala */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900">
            2. Jurnal Pendampingan &amp; Bimbingan Berkala
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Catatan sesi pendampingan individu maupun kelompok pada aspek akademik, karakter, dan sosial-emosional.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg mb-3">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Tanggal</th>
                <th className="py-2.5 px-3 font-semibold">Nama Murid</th>
                <th className="py-2.5 px-3 font-semibold">Aspek Bimbingan</th>
                <th className="py-2.5 px-3 font-semibold">Uraian Pendampingan</th>
                <th className="py-2.5 px-3 font-semibold">Respon &amp; Tindak Lanjut</th>
                <th className="py-2.5 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payload.jurnalPendampingan.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    Belum ada catatan pendampingan Guru Wali.
                  </td>
                </tr>
              ) : (
                payload.jurnalPendampingan.map((row) => (
                  <tr key={row.id}>
                    <td className="p-2">
                      <input
                        type="date"
                        value={row.tanggal}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalPendampingan: payload.jurnalPendampingan.map((r) =>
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
                            jurnalPendampingan: payload.jurnalPendampingan.map((r) =>
                              r.id === row.id ? { ...r, namaSiswa: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Nama / kelompok"
                        className="w-full min-w-[130px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={row.aspekBimbingan}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalPendampingan: payload.jurnalPendampingan.map((r) =>
                              r.id === row.id
                                ? {
                                    ...r,
                                    aspekBimbingan: e.target.value as JurnalGuruWaliRow['aspekBimbingan'],
                                  }
                                : r
                            ),
                          })
                        }
                        className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="Akademik">Akademik</option>
                        <option value="Karakter">Karakter</option>
                        <option value="Sosial-Emosional">Sosial-Emosional</option>
                        <option value="Kedisiplinan">Kedisiplinan</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.uraianPendampingan}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalPendampingan: payload.jurnalPendampingan.map((r) =>
                              r.id === row.id ? { ...r, uraianPendampingan: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Topik & kegiatan bimbingan"
                        className="w-full min-w-[160px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.responDanTindakLanjut}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            jurnalPendampingan: payload.jurnalPendampingan.map((r) =>
                              r.id === row.id ? { ...r, responDanTindakLanjut: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Perkembangan murid"
                        className="w-full min-w-[150px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...payload,
                            jurnalPendampingan: payload.jurnalPendampingan.filter(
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
          onClick={addJurnal}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Catatan Pendampingan</span>
        </button>
      </div>

      {/* 3. Rekap Pemantauan Kehadiran & Perkembangan */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <label className="block text-sm font-semibold text-slate-900 mb-1">
          3. Rekap Pemantauan Kehadiran, Belajar &amp; Kedisiplinan Siswa Binaan
        </label>
        <p className="text-xs text-slate-500 mb-3">
          Ringkasan perkembangan kehadiran, capaian belajar lintas mata pelajaran, dan pembentukan karakter siswa binaan.
        </p>
        <textarea
          rows={4}
          value={payload.rekapPemantauanPerkembangan}
          onChange={(e) => onChange({ ...payload, rekapPemantauanPerkembangan: e.target.value })}
          placeholder="Tuliskan ringkasan tren kehadiran, perkembangan akademik, dan perilaku siswa binaan..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white leading-relaxed"
        />
      </div>

      {/* 4. Catatan Kolaborasi */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900">
            4. Catatan Kolaborasi &amp; Konsultasi
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Koordinasi Guru Wali bersama Orang Tua/Wali, Wali Kelas, Guru Mapel, dan Guru BK.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg mb-3">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Tanggal</th>
                <th className="py-2.5 px-3 font-semibold">Pihak Terkait</th>
                <th className="py-2.5 px-3 font-semibold">Nama Murid</th>
                <th className="py-2.5 px-3 font-semibold">Hasil Koordinasi</th>
                <th className="py-2.5 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payload.catatanKolaborasi.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    Belum ada catatan koordinasi/kolaborasi.
                  </td>
                </tr>
              ) : (
                payload.catatanKolaborasi.map((row) => (
                  <tr key={row.id}>
                    <td className="p-2">
                      <input
                        type="date"
                        value={row.tanggal}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanKolaborasi: payload.catatanKolaborasi.map((r) =>
                              r.id === row.id ? { ...r, tanggal: e.target.value } : r
                            ),
                          })
                        }
                        className="px-2 py-1.5 border border-slate-300 rounded font-mono-tabular"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={row.pihakTerkait}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanKolaborasi: payload.catatanKolaborasi.map((r) =>
                              r.id === row.id
                                ? {
                                    ...r,
                                    pihakTerkait: e.target.value as KolaborasiGuruWaliRow['pihakTerkait'],
                                  }
                                : r
                            ),
                          })
                        }
                        className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="Orang Tua/Wali">Orang Tua/Wali</option>
                        <option value="Wali Kelas">Wali Kelas</option>
                        <option value="Guru Mapel">Guru Mapel</option>
                        <option value="Guru BK">Guru BK</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.namaSiswa}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanKolaborasi: payload.catatanKolaborasi.map((r) =>
                              r.id === row.id ? { ...r, namaSiswa: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Nama murid"
                        className="w-full min-w-[140px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={row.hasilKoordinasi}
                        onChange={(e) =>
                          onChange({
                            ...payload,
                            catatanKolaborasi: payload.catatanKolaborasi.map((r) =>
                              r.id === row.id ? { ...r, hasilKoordinasi: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Kesepakatan dan tindak lanjut"
                        className="w-full min-w-[200px] px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...payload,
                            catatanKolaborasi: payload.catatanKolaborasi.filter(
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
          onClick={addKolaborasi}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Catatan Kolaborasi</span>
        </button>
      </div>

      {/* 5. Evaluasi & RTL */}
      <div className="border border-slate-200 rounded-xl bg-white p-5">
        <label className="block text-sm font-semibold text-slate-900 mb-1">
          5. Evaluasi &amp; Rencana Tindak Lanjut Pendampingan Guru Wali
        </label>
        <textarea
          rows={4}
          value={payload.evaluasiDanRencanaTindakLanjut}
          onChange={(e) => onChange({ ...payload, evaluasiDanRencanaTindakLanjut: e.target.value })}
          placeholder="Capaian program pendampingan Guru Wali selama periode ini dan rencana tindak lanjut periode berikutnya..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white leading-relaxed"
        />
      </div>

      <PhotoGalleryField
        label="6. Dokumentasi Foto & Bukti Pendampingan Guru Wali"
        description="Lampirkan foto sesi pendampingan siswa binaan atau konsultasi dengan orang tua/guru."
        items={payload.dokumentasiFoto}
        onChange={(dokumentasiFoto) => onChange({ ...payload, dokumentasiFoto })}
      />
    </div>
  );
};
