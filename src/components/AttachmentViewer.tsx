import React, { useEffect, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import * as XLSX from 'xlsx';
import { getAttachmentBlob } from '../lib/attachmentStore';
import type { AttachmentRef } from '../types/sikepo';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface ParsedSheet {
  name: string;
  rows: string[][];
}

interface AttachmentViewerProps {
  attachment: AttachmentRef;
  compact?: boolean;
  isCover?: boolean;
}

export const AttachmentViewer: React.FC<AttachmentViewerProps> = ({
  attachment,
  compact = false,
  isCover = false,
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [pdfPages, setPdfPages] = useState<string[]>([]);
  const [excelSheets, setExcelSheets] = useState<ParsedSheet[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileNameLower = (attachment.fileName || '').toLowerCase();
  const isImage =
    attachment.mimeType.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|gif)$/i.test(fileNameLower);
  const isPdf =
    attachment.mimeType === 'application/pdf' || fileNameLower.endsWith('.pdf');
  const isExcel =
    attachment.mimeType.includes('spreadsheet') ||
    attachment.mimeType.includes('excel') ||
    attachment.mimeType === 'text/csv' ||
    /\.(xlsx|xls|csv)$/i.test(fileNameLower);

  useEffect(() => {
    let active = true;
    let createdImgUrl: string | null = null;

    if (!attachment.attachmentId) {
      setImageUrl(null);
      setPdfPages([]);
      setExcelSheets([]);
      return;
    }

    setLoading(true);
    setErrorMsg('');

    (async () => {
      try {
        const blob = await getAttachmentBlob(attachment.attachmentId);
        if (!active) return;
        if (!blob) {
          setErrorMsg('Berkas lokal tidak ditemukan di perangkat ini.');
          setLoading(false);
          return;
        }

        if (isImage) {
          createdImgUrl = URL.createObjectURL(blob);
          setImageUrl(createdImgUrl);
        } else if (isPdf) {
          const buffer = await blob.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
          const total = isCover ? 1 : Math.min(pdf.numPages, compact ? 2 : 20);
          const rendered: string[] = [];
          const scale = compact ? 1.0 : isCover ? 2.8 : 2.4;

          for (let pageNum = 1; pageNum <= total; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              await page.render({ canvasContext: ctx, viewport, canvas }).promise;
              rendered.push(canvas.toDataURL('image/png'));
            }
          }
          if (active) setPdfPages(rendered);
        } else if (isExcel) {
          const buffer = await blob.arrayBuffer();
          const workbook = XLSX.read(buffer, { type: 'array' });
          const maxSheets = compact ? 1 : workbook.SheetNames.length;
          const sheets: ParsedSheet[] = [];

          for (let i = 0; i < maxSheets; i++) {
            const name = workbook.SheetNames[i];
            const ws = workbook.Sheets[name];
            const rawRows = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(ws, {
              header: 1,
              defval: '',
            });
            const trimmedRows = (compact ? rawRows.slice(0, 12) : rawRows.slice(0, 200)).map((row) =>
              row.map((cell) => (cell === null || cell === undefined ? '' : String(cell)))
            );
            sheets.push({ name, rows: trimmedRows });
          }
          if (active) setExcelSheets(sheets);
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? `Gagal merender berkas: ${err.message}` : 'Gagal memuat pratinjau berkas.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      if (createdImgUrl) URL.revokeObjectURL(createdImgUrl);
    };
  }, [attachment.attachmentId, attachment.fileName, attachment.mimeType, compact, isCover, isExcel, isImage, isPdf]);

  if (loading) {
    return (
      <div className="p-4 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded">
        Memuat pratinjau {attachment.fileName}...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded">
        {errorMsg}
      </div>
    );
  }

  if (isImage && imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={attachment.fileName}
        referrerPolicy="no-referrer"
        className={
          isCover
            ? 'w-full h-full max-h-[240mm] object-contain mx-auto bg-white block'
            : compact
            ? 'max-h-64 object-contain rounded border border-slate-200 bg-white'
            : 'attachment-print-img w-full max-h-[235mm] object-contain mx-auto bg-white block'
        }
      />
    );
  }

  if (isPdf && pdfPages.length > 0) {
    return (
      <div className={compact ? 'space-y-3' : 'space-y-2'}>
        {pdfPages.map((dataUrl, idx) => (
          <div
            key={idx}
            className={
              compact
                ? 'border border-slate-200 rounded bg-white overflow-hidden'
                : 'bg-white'
            }
          >
            {compact && !isCover && pdfPages.length > 1 && (
              <div className="no-print px-2.5 py-1 bg-slate-50 border-b border-slate-200 text-[11px] font-mono-tabular text-slate-500">
                Halaman {idx + 1} · {attachment.fileName}
              </div>
            )}
            <img
              src={dataUrl}
              alt={`${attachment.fileName} halaman ${idx + 1}`}
              className={
                isCover
                  ? 'w-full max-h-[240mm] object-contain mx-auto block'
                  : compact
                  ? 'w-full max-h-80 object-contain mx-auto block'
                  : 'attachment-print-img w-full max-h-[235mm] object-contain mx-auto block'
              }
            />
          </div>
        ))}
      </div>
    );
  }

  if (isExcel && excelSheets.length > 0) {
    return (
      <div className="space-y-4">
        {excelSheets.map((sheet) => (
          <div
            key={sheet.name}
            className={
              compact
                ? 'border border-slate-300 rounded overflow-hidden bg-white'
                : 'bg-white'
            }
          >
            {compact && (
              <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-300 text-xs font-semibold text-slate-800 flex items-center justify-between">
                <span>Sheet: {sheet.name}</span>
                <span className="text-[11px] font-normal text-slate-500">{attachment.fileName}</span>
              </div>
            )}
            {sheet.rows.length === 0 ? (
              <div className="p-3 text-xs text-slate-500">Sheet kosong.</div>
            ) : (
              (() => {
                const maxCols = Math.max(1, ...sheet.rows.map((r) => r.length));
                const normalizedRows = sheet.rows.map((r) =>
                  Array.from({ length: maxCols }, (_, i) => r[i] ?? '')
                );
                const hasHeader = normalizedRows.length > 1;
                const headerRow = hasHeader ? normalizedRows[0] : null;
                const bodyRows = hasHeader ? normalizedRows.slice(1) : normalizedRows;

                return (
                  <div className={compact ? 'overflow-x-auto' : ''}>
                    <table className="w-full text-[10.5pt] border-collapse border border-black">
                      {headerRow && (
                        <thead>
                          <tr className="font-bold">
                            {headerRow.map((cell, cIdx) => (
                              <th
                                key={cIdx}
                                className="border border-black px-2 py-1 text-left text-black align-top"
                              >
                                {cell}
                              </th>
                            ))}
                          </tr>
                        </thead>
                      )}
                      <tbody>
                        {bodyRows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="border border-black px-2 py-1 text-black align-top"
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()
            )}
          </div>
        ))}
      </div>
    );
  }

  return null;
};
