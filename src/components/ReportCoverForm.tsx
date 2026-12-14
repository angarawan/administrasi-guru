import React from 'react';
import type { CoverData, ReportPeriod, TeacherProfile } from '../types/sikepo';
import { FileUploadBox } from './HybridField';

interface ReportCoverFormProps {
  cover: CoverData;
  onChange: (next: CoverData) => void;
  profile: TeacherProfile;
  period: ReportPeriod;
}

export const ReportCoverForm: React.FC<ReportCoverFormProps> = ({
  cover,
  onChange,
  profile,
  period,
}) => {
  const mode = cover.coverMode === 'upload' ? 'upload' : 'auto';

  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Halaman Sampul (Cover) Laporan
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih Cover Otomatis (sesuai identitas laporan ini) atau Upload Cover khusus laporan ini.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start">
          <button
            type="button"
            onClick={() => onChange({ ...cover, coverMode: 'auto' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'auto' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Cover Otomatis
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...cover, coverMode: 'upload' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Upload Cover
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div className="space-y-4">
          <FileUploadBox
            attachment={cover.coverAttachment || null}
            onChange={(coverAttachment) => onChange({ ...cover, coverMode: 'upload', coverAttachment })}
            accept=".pdf,image/*"
            hint="Unggah desain Cover khusus untuk laporan ini (PDF halaman 1 atau gambar JPG/PNG)."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Judul Laporan (Header Halaman Isi)
              </label>
              <input
                type="text"
                value={cover.judulLaporan}
                onChange={(e) => onChange({ ...cover, judulLaporan: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tanggal Pengesahan
              </label>
              <input
                type="date"
                value={cover.tanggalPengesahan}
                onChange={(e) => onChange({ ...cover, tanggalPengesahan: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono-tabular border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Judul Sampul Laporan
            </label>
            <input
              type="text"
              value={cover.judulLaporan}
              onChange={(e) => onChange({ ...cover, judulLaporan: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Sub-Judul / Mata Pelajaran / Bidang
            </label>
            <input
              type="text"
              value={cover.subJudul}
              onChange={(e) => onChange({ ...cover, subJudul: e.target.value })}
              placeholder="Contoh: Matematika Wajib"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kelas / Fase / Rombel
              </label>
              <input
                type="text"
                value={cover.kelasRombel}
                onChange={(e) => onChange({ ...cover, kelasRombel: e.target.value })}
                placeholder="Contoh: XI / Fase F"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tanggal Pengesahan
              </label>
              <input
                type="date"
                value={cover.tanggalPengesahan}
                onChange={(e) => onChange({ ...cover, tanggalPengesahan: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span>Periode: <strong className="text-slate-700">{period.semester} {period.tahunAjaran}</strong></span>
        <span aria-hidden="true">·</span>
        <span>Penyusun: <strong className="text-slate-700">{profile.namaGuru || 'Belum diisi'}</strong></span>
        <span aria-hidden="true">·</span>
        <span>Sekolah: <strong className="text-slate-700">{profile.namaSekolah || 'Belum diisi'}</strong></span>
      </div>
    </div>
  );
};
