import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import {
  deleteAttachmentBlob,
  getAttachmentPreviewUrl,
  saveUploadedFile,
} from '../lib/attachmentStore';
import type { PhotoItem } from '../types/sikepo';

interface PhotoThumbProps {
  attachmentId?: string;
  alt: string;
}

export const PhotoThumb: React.FC<PhotoThumbProps> = ({ attachmentId, alt }) => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    if (attachmentId) {
      getAttachmentPreviewUrl(attachmentId).then((res) => {
        if (active && res) {
          objectUrl = res;
          setUrl(res);
        }
      });
    }
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attachmentId]);

  if (!url) {
    return (
      <div className="w-full aspect-[4/3] bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center text-xs text-slate-400">
        Foto tidak tersedia di perangkat ini
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      referrerPolicy="no-referrer"
      className="w-full aspect-[4/3] object-cover rounded-lg border border-slate-200 bg-slate-100"
    />
  );
};

interface PhotoGalleryFieldProps {
  label: string;
  description?: string;
  items: PhotoItem[];
  onChange: (next: PhotoItem[]) => void;
  defaultKategori?: string;
}

export const PhotoGalleryField: React.FC<PhotoGalleryFieldProps> = ({
  label,
  description,
  items,
  onChange,
  defaultKategori,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadNotice('');
    try {
      const added: PhotoItem[] = [];
      let anyMemoryOnly = false;
      for (const file of files) {
        const { ref, persistedToDisk } = await saveUploadedFile(file);
        if (!persistedToDisk) anyMemoryOnly = true;
        added.push({
          id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          attachment: ref,
          caption: file.name.replace(/\.[^.]+$/, ''),
          tanggal: new Date().toISOString().slice(0, 10),
          kategori: defaultKategori || '',
        });
      }
      onChange([...items, ...added]);
      if (anyMemoryOnly) {
        setUploadNotice(
          'Ruang penyimpanan browser penuh: foto tetap tampil di pratinjau & PDF pada sesi ini, tetapi tidak tersimpan permanen setelah halaman ditutup.'
        );
      }
    } catch {
      setUploadNotice('Gagal memproses foto yang dipilih.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleAddManualEntry = () => {
    onChange([
      ...items,
      {
        id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        attachment: null,
        caption: '',
        tanggal: new Date().toISOString().slice(0, 10),
        kategori: defaultKategori || '',
      },
    ]);
  };

  const handleRemove = async (id: string) => {
    const target = items.find((i) => i.id === id);
    if (target?.attachment?.attachmentId) {
      await deleteAttachmentBlob(target.attachment.attachmentId);
    }
    onChange(items.filter((i) => i.id !== id));
  };

  const updateItem = (id: string, patch: Partial<PhotoItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{label}</h3>
          {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUploadPhotos}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>{uploading ? 'Mengunggah...' : 'Upload Foto'}</span>
          </button>
          <button
            type="button"
            onClick={handleAddManualEntry}
            className="inline-flex items-center px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            + Catatan Manual
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div className="mb-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          {uploadNotice}
        </div>
      )}

      {items.length === 0 ? (
        <div className="border border-dashed border-slate-200 rounded-lg p-6 text-center text-xs text-slate-500 bg-slate-50">
          Belum ada dokumentasi foto. Klik &ldquo;Upload Foto&rdquo; untuk melampirkan foto kegiatan atau &ldquo;+ Catatan Manual&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item, idx) => (
            <div key={item.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2.5">
              {item.attachment?.attachmentId ? (
                <PhotoThumb attachmentId={item.attachment.attachmentId} alt={item.caption || `Foto ${idx + 1}`} />
              ) : (
                <div className="p-3 bg-white border border-slate-200 rounded-md text-xs text-slate-500">
                  Entri dokumentasi manual (tanpa berkas foto lokal).
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={item.caption}
                  onChange={(e) => updateItem(item.id, { caption: e.target.value })}
                  placeholder="Keterangan / deskripsi foto..."
                  className="sm:col-span-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <input
                  type="date"
                  value={item.tanggal}
                  onChange={(e) => updateItem(item.id, { tanggal: e.target.value })}
                  className="px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-white hover:bg-red-50 border border-red-200 rounded-md transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
