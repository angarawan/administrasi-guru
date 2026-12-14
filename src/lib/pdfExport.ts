import { toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';

function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${cleaned || 'dokumen-sikepo'}.pdf`;
}

export async function exportElementToPdf(element: HTMLElement, rawFileName: string): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready.catch(() => {});
  }

  const imgs = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return img.decode?.().catch(() => {}) || Promise.resolve();
      return new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true });
        img.addEventListener('error', () => resolve(), { once: true });
      });
    })
  );

  const rootRect = element.getBoundingClientRect();
  if (rootRect.width <= 0 || rootRect.height <= 0) {
    throw new Error('Area pratinjau tidak memiliki ukuran yang valid.');
  }

  // Hitung batas potong halaman aman sebelum render kanvas agar teks dan tabel tidak terpotong di tengah baris
  const coverEl = element.querySelector('.print-cover-page') as HTMLElement | null;
  const coverEnd = coverEl
    ? Math.max(0, coverEl.getBoundingClientRect().bottom - rootRect.top)
    : 0;

  const breakCandidates = Array.from(
    element.querySelectorAll('tr, .print-section, .pdf-break-item, h2, h3, p')
  )
    .map((el) => el.getBoundingClientRect().bottom - rootRect.top)
    .filter((y) => y > 0 && y <= rootRect.height)
    .sort((a, b) => a - b);

  const safeBreaks: number[] = [];
  for (const y of breakCandidates) {
    if (safeBreaks.length === 0 || y - safeBreaks[safeBreaks.length - 1] > 4) {
      safeBreaks.push(y);
    }
  }
  if (safeBreaks[safeBreaks.length - 1] !== rootRect.height) {
    safeBreaks.push(rootRect.height);
  }

  // Hindari pembacaan document.styleSheets.cssRules lintas-asal (SecurityError) pada html-to-image
  // serta sesuaikan pixelRatio agar dokumen sangat panjang tetap aman di batas kanvas browser
  const maxSafeDim = 15000;
  const maxSafeArea = 15_500_000;
  let pixelRatio = 2;
  if (rootRect.height * pixelRatio > maxSafeDim) {
    pixelRatio = Math.max(1, maxSafeDim / rootRect.height);
  }
  if (rootRect.width * rootRect.height * pixelRatio * pixelRatio > maxSafeArea) {
    pixelRatio = Math.max(
      1,
      Math.sqrt(maxSafeArea / (rootRect.width * rootRect.height))
    );
  }

  // Jangan gunakan cacheBust: true agar URL blob: dari IndexedDB tetap terbaca
  const canvas = await toCanvas(element, {
    backgroundColor: '#ffffff',
    pixelRatio,
    cacheBust: false,
    skipFonts: true,
    fontEmbedCSS: '',
    style: {
      boxShadow: 'none',
      borderRadius: '0',
      border: 'none',
      margin: '0',
    },
  });

  const scale = canvas.width / rootRect.width;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });

  const pageWidthMm = 210;
  const pageHeightMm = 297;
  const marginX = 11;
  const marginY = 11;
  const contentWidthMm = pageWidthMm - marginX * 2;
  const contentHeightMm = pageHeightMm - marginY * 2;
  const domMaxPageHeight = (contentHeightMm * rootRect.width) / contentWidthMm;

  const sliceCanvas = document.createElement('canvas');
  const sliceCtx = sliceCanvas.getContext('2d');
  if (!sliceCtx) {
    throw new Error('Gagal menyiapkan kanvas PDF.');
  }

  let cursorY = 0;
  let pageIndex = 0;

  while (cursorY < rootRect.height - 2) {
    let nextY: number;

    if (pageIndex === 0 && coverEnd > 40) {
      nextY = coverEnd;
    } else {
      const limitY = cursorY + domMaxPageHeight;
      let chosen = -1;
      for (let i = safeBreaks.length - 1; i >= 0; i--) {
        const b = safeBreaks[i];
        if (b <= limitY && b > cursorY + 24) {
          chosen = b;
          break;
        }
      }
      nextY = chosen > cursorY ? chosen : Math.min(rootRect.height, limitY);
    }

    const sy = Math.max(0, Math.floor(cursorY * scale));
    const ey = Math.min(canvas.height, Math.ceil(nextY * scale));
    const sh = Math.max(1, ey - sy);

    sliceCanvas.width = canvas.width;
    sliceCanvas.height = sh;
    sliceCtx.fillStyle = '#ffffff';
    sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    sliceCtx.drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh);

    const sliceData = sliceCanvas.toDataURL('image/png');
    let drawW = contentWidthMm;
    let drawH = (sh / canvas.width) * contentWidthMm;

    if (drawH > contentHeightMm) {
      const ratio = contentHeightMm / drawH;
      drawH = contentHeightMm;
      drawW = drawW * ratio;
    }

    const offsetX = marginX + (contentWidthMm - drawW) / 2;

    if (pageIndex > 0) {
      pdf.addPage();
    }
    pdf.addImage(sliceData, 'PNG', offsetX, marginY, drawW, drawH, undefined, 'FAST');

    cursorY = nextY;
    pageIndex += 1;
  }

  pdf.save(sanitizeFileName(rawFileName));
}
