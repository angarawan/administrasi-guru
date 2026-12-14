import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, FileText, Link2, Trash2, Upload } from 'lucide-react';
import {
  deleteAttachmentBlob,
  formatBytes,
  getAttachmentPreviewUrl,
  saveUploadedFile,
} from '../lib/attachmentStore';
import type { AttachmentRef, HybridValue, InputMode } from '../types/sikepo';
import { AttachmentViewer } from './AttachmentViewer';

interface AttachmentPreviewCardProps {
  attachment: AttachmentRef;
  onRemove: () => void;
  onUpdateUrl?: (url: string) => void;
}

export const AttachmentPreviewCard: React.FC<AttachmentPreviewCardProps> = ({
  attachment,
  onRemove,
  onUpdateUrl,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    if (attachment.attachmentId) {
      getAttachmentPreviewUrl(attachment.attachmentId).then((url) => {
        if (active && url) {
          createdUrl = url;
          setPreviewUrl(url);
        }
      });
    }
    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [attachment.attachmentId]);

  return (
    <div className="border border-slate-200 rounded-lg bg-slate-50 p-3 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded border border-slate-200 bg-white flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-blue-700" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-slate-900 truncate">
              {attachment.fileName || 'Dokumen Tautan'}
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
              {attachment.sizeBytes > 0 && (
                <span className="font-mono-tabular">{formatBytes(attachment.sizeBytes)}</span>
              )}
              {attachment.externalUrl && (
                <>
                  {attachment.sizeBytes > 0 && <span aria-hidden="true">·</span>}
                  <a
                    href={attachment.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-700 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Buka Tautan</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </>
              )}
              {previewUrl && (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-700 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Buka Tab Baru</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onUpdateUrl && (
            <input
              type="url"
              value={attachment.externalUrl}
              onChange={(e) => onUpdateUrl(e.target.value)}
              placeholder="Opsional: tautan Drive/URL"
              className="text-xs px-2.5 py-1.5 border border-slate-300 rounded-md bg-white text-slate-800 w-44 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          )}
          <button
            type="button"
            onClick={onRemove}
            className="px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 border border-red-200 rounded-md transition-colors inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus</span>
          </button>
        </div>
      </div>

      {attachment.attachmentId && <AttachmentViewer attachment={attachment} compact />}
    </div>
  );
};

interface HybridFieldProps {
  label: string;
  description?: string;
  value: HybridValue;
  onChange: (next: HybridValue) => void;
  placeholder?: string;
  accept?: string;
  rows?: number;
  uploadOnly?: boolean;
}

export const HybridField: React.FC<HybridFieldProps> = ({
  label,
  description,
  value,
  onChange,
  placeholder = 'Tuliskan isi bagian ini secara lengkap...',
  accept = '.pdf,.doc,.docx,.xls,.xlsx,.csv,image/*',
  rows = 4,
  uploadOnly = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');
  const [linkDraft, setLinkDraft] = useState('');

  const mode: InputMode = uploadOnly ? 'upload' : value.mode;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadNotice('');
    try {
      if (value.attachment?.attachmentId) {
        await deleteAttachmentBlob(value.attachment.attachmentId);
      }
      const { ref, persistedToDisk } = await saveUploadedFile(file);
      onChange({ ...value, mode: 'upload', attachment: ref });
      if (!persistedToDisk) {
        setUploadNotice(
          'Ruang penyimpanan browser penuh: berkas tetap dapat dipratinjau & dicetak ke PDF pada sesi ini, tetapi tidak tersimpan permanen setelah halaman ditutup.'
        );
      }
    } catch {
      setUploadNotice('Gagal memproses berkas yang dipilih. Silakan coba lagi.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddExternalLink = () => {
    const trimmed = linkDraft.trim();
    if (!trimmed) return;
    const ref: AttachmentRef = {
      attachmentId: '',
      fileName: trimmed,
      mimeType: 'text/uri-list',
      sizeBytes: 0,
      externalUrl: trimmed,
      caption: '',
      uploadedAt: new Date().toISOString(),
    };
    onChange({ ...value, mode: 'upload', attachment: ref });
    setLinkDraft('');
  };

  const handleRemoveAttachment = async () => {
    if (value.attachment?.attachmentId) {
      await deleteAttachmentBlob(value.attachment.attachmentId);
    }
    onChange({ ...value, attachment: null });
  };

  return (
    <div className="border border-slate-200 rounded-xl bg-white p-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{label}</h3>
          {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
        </div>

        {!uploadOnly && (
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start">
            <button
              type="button"
              onClick={() => onChange({ ...value, mode: 'manual' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'manual'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Isi Manual
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...value, mode: 'upload' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'upload'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Upload Berkas
            </button>
          </div>
        )}
      </div>

      {mode === 'manual' ? (
        <textarea
          rows={rows}
          value={value.textContent}
          onChange={(e) => onChange({ ...value, textContent: e.target.value })}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 leading-relaxed"
        />
      ) : (
        <div className="space-y-3">
          {uploadNotice && (
            <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {uploadNotice}
            </div>
          )}
          {value.attachment ? (
            <AttachmentPreviewCard
              attachment={value.attachment}
              onRemove={handleRemoveAttachment}
              onUpdateUrl={(url) =>
                onChange({
                  ...value,
                  attachment: value.attachment ? { ...value.attachment, externalUrl: url } : null,
                })
              }
            />
          ) : (
            <div className="border border-dashed border-slate-300 rounded-lg p-5 bg-slate-50 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept={accept}
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-blue-700" />
                <span>{uploading ? 'Mengunggah...' : 'Pilih File PDF / Excel / Foto'}</span>
              </button>
              <p className="text-xs text-slate-500 mt-2">
                PDF, Excel (.xlsx/.xls/.csv), dan gambar akan tampil langsung di pratinjau &amp; cetak PDF.
              </p>

              <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center gap-2 max-w-md mx-auto">
                <div className="relative flex-1 w-full">
                  <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={linkDraft}
                    onChange={(e) => setLinkDraft(e.target.value)}
                    placeholder="Atau tempel tautan Google Drive / Ruang GTK"
                    className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddExternalLink}
                  className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-900 text-white rounded-md whitespace-nowrap"
                >
                  Simpan Tautan
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Catatan / Ringkasan Tambahan (Opsional)
            </label>
            <textarea
              rows={2}
              value={value.textContent}
              onChange={(e) => onChange({ ...value, textContent: e.target.value })}
              placeholder="Tambahkan keterangan atau ringkasan dokumen yang diunggah..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      )}
    </div>
  );
};

interface FileUploadBoxProps {
  attachment: AttachmentRef | null;
  onChange: (next: AttachmentRef | null) => void;
  accept?: string;
  hint?: string;
}

export const FileUploadBox: React.FC<FileUploadBoxProps> = ({
  attachment,
  onChange,
  accept = '.pdf,.doc,.docx,.xls,.xlsx,.csv,image/*',
  hint = 'Unggah dokumen PDF, Excel (.xlsx/.xls), atau foto hasil scan untuk ditampilkan di pratinjau & PDF.',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadNotice('');
    try {
      if (attachment?.attachmentId) {
        await deleteAttachmentBlob(attachment.attachmentId);
      }
      const { ref, persistedToDisk } = await saveUploadedFile(file);
      onChange(ref);
      if (!persistedToDisk) {
        setUploadNotice(
          'Ruang penyimpanan browser penuh: berkas tetap dapat dipratinjau & dicetak ke PDF pada sesi ini.'
        );
      }
    } catch {
      setUploadNotice('Gagal memproses berkas yang dipilih.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  if (attachment) {
    return (
      <div className="space-y-2">
        {uploadNotice && (
          <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {uploadNotice}
          </div>
        )}
        <AttachmentPreviewCard
          attachment={attachment}
          onRemove={async () => {
            if (attachment.attachmentId) await deleteAttachmentBlob(attachment.attachmentId);
            setUploadNotice('');
            onChange(null);
          }}
          onUpdateUrl={(url) => onChange({ ...attachment, externalUrl: url })}
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {uploadNotice && (
        <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          {uploadNotice}
        </div>
      )}
      <div className="border border-dashed border-slate-300 rounded-lg p-5 bg-slate-50 text-center">
        <input ref={inputRef} type="file" accept={accept} onChange={handleFile} className="hidden" />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap"
        >
          <Upload className="w-4 h-4 text-blue-700" />
          <span>{uploading ? 'Mengunggah...' : 'Pilih Berkas PDF / Excel / Foto'}</span>
        </button>
        <p className="text-xs text-slate-500 mt-2">{hint}</p>
      </div>
    </div>
  );
};
