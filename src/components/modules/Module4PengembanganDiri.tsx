import React from 'react';
import type {
  CoverData,
  JenisPengembanganDiri,
  PengembanganDiriPayload,
  ReportPeriod,
  TeacherProfile,
} from '../../types/sikepo';
import { PhotoGalleryField } from '../PhotoGalleryField';
import { ReportCoverForm } from '../ReportCoverForm';

interface Props {
  cover: CoverData;
  onCoverChange: (next: CoverData) => void;
  payload: PengembanganDiriPayload;
  onChange: (next: PengembanganDiriPayload) => void;
  profile: TeacherProfile;
  period: ReportPeriod;
}

const JENIS_LIST: JenisPengembanganDiri[] = [
  'Pelatihan Mandiri di Platform Ruang GTK',
  'Webinar',
  'Seminar',
  'Workshop',
  'Diklat',
  'Training',
];

export const Module4PengembanganDiri: React.FC<Props> = ({
  cover,
  onCoverChange,
  payload,
  onChange,
  profile,
  period,
}) => {
  const formatHint: Record<JenisPengembanganDiri, string> = {
    'Pelatihan Mandiri di Platform Ruang GTK':
      'Format disarankan: Pelatihan Mandiri Ruang GTK: [Topik Modul, mis. Kurikulum Merdeka / Asesmen Pembelajaran]',
    Webinar: 'Format disarankan: Webinar [Judul/Tema Webinar]',
    Seminar: 'Format disarankan: Seminar [Judul/Tema Seminar]',
    Workshop: 'Format disarankan: Workshop [Judul/Tema Workshop]',
    Diklat: 'Format disarankan: Diklat [Nama Diklat Fungsional/Teknis]',
    Training: 'Format disarankan: Training [Nama Program Training]',
  };

  return (
    <div className="space-y-6">
      <ReportCoverForm cover={cover} onChange={onCoverChange} profile={profile} period={period} />

      <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            1. Identitas Kegiatan Pengembangan Diri
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Sesuaikan jenis kegiatan agar format penamaan kegiatan konsisten dengan ketentuan SIKEPO.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Jenis Kegiatan
            </label>
            <select
              value={payload.jenisKegiatan}
              onChange={(e) =>
                onChange({
                  ...payload,
                  jenisKegiatan: e.target.value as JenisPengembanganDiri,
                })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {JENIS_LIST.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Penyelenggara Kegiatan (Instansi / Lembaga / Komunitas)
            </label>
            <input
              type="text"
              value={payload.penyelenggara}
              onChange={(e) => onChange({ ...payload, penyelenggara: e.target.value })}
              placeholder="Contoh: Kemendikdasmen / BBGP / Komunitas Belajar"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nama atau Topik Kegiatan Pengembangan Diri
            </label>
            <input
              type="text"
              value={payload.namaKegiatan}
              onChange={(e) => onChange({ ...payload, namaKegiatan: e.target.value })}
              placeholder={formatHint[payload.jenisKegiatan]}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <p className="text-[11px] text-slate-500 mt-1">{formatHint[payload.jenisKegiatan]}</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Tanggal Mulai
            </label>
            <input
              type="date"
              value={payload.tanggalMulai}
              onChange={(e) => onChange({ ...payload, tanggalMulai: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tanggal Selesai
              </label>
              <input
                type="date"
                value={payload.tanggalSelesai}
                onChange={(e) => onChange({ ...payload, tanggalSelesai: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Durasi (JP / Jam)
              </label>
              <input
                type="text"
                value={payload.durasiJp}
                onChange={(e) => onChange({ ...payload, durasiJp: e.target.value })}
                placeholder="Contoh: 32 JP / 3 Jam"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-1">
            2. Rangkuman Materi Kegiatan
          </label>
          <p className="text-xs text-slate-500 mb-2">
            Pokok-pokok materi yang diperoleh selama mengikuti kegiatan pengembangan diri.
          </p>
          <textarea
            rows={4}
            value={payload.rangkumanMateri}
            onChange={(e) => onChange({ ...payload, rangkumanMateri: e.target.value })}
            placeholder="Tuliskan poin-poin utama materi pelatihan/webinar/workshop..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-1">
            3. Manfaat Kegiatan terhadap Peningkatan Kompetensi Guru &amp; Mutu Pembelajaran
          </label>
          <textarea
            rows={3}
            value={payload.manfaatKompetensi}
            onChange={(e) => onChange({ ...payload, manfaatKompetensi: e.target.value })}
            placeholder="Jelaskan dampak kegiatan terhadap kompetensi pedagogik/profesional dan peningkatan mutu pembelajaran di kelas..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-1">
            4. Tindak Lanjut Setelah Mengikuti Kegiatan
          </label>
          <textarea
            rows={3}
            value={payload.tindakLanjut}
            onChange={(e) => onChange({ ...payload, tindakLanjut: e.target.value })}
            placeholder="Rencana penerapan di kelas atau pengimbasan kepada rekan sejawat..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white leading-relaxed"
          />
        </div>
      </div>

      <div className="space-y-4">
        <PhotoGalleryField
          label="5. Bukti Dukung (Sertifikat, Foto Kegiatan, Undangan, Dokumentasi)"
          description="Unggah gambar sertifikat, foto kegiatan, surat undangan, atau tambahkan catatan manual."
          items={payload.buktiDukungFiles}
          onChange={(buktiDukungFiles) => onChange({ ...payload, buktiDukungFiles })}
        />

        <div className="border border-slate-200 rounded-xl bg-white p-5">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Catatan / Nomor Sertifikat / Tautan Bukti Dukung Tambahan (Opsional)
          </label>
          <textarea
            rows={2}
            value={payload.buktiDukungCatatan}
            onChange={(e) => onChange({ ...payload, buktiDukungCatatan: e.target.value })}
            placeholder="Nomor sertifikat atau tautan Google Drive sertifikat/dokumentasi..."
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          />
        </div>
      </div>
    </div>
  );
};
