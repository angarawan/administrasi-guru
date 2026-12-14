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

async function waitForFontsAndImages(root: HTMLElement): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready.catch(() => {});
  }

  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return img.decode?.().catch(() => {}) || Promise.resolve();
      return new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true });
        img.addEventListener('error', () => resolve(), { once: true });
      });
    })
  );
}

interface TableRowMetric {
  top: number;
  bottom: number;
  inThead: boolean;
}

interface TableMetric {
  top: number;
  bottom: number;
  left: number;
  right: number;
  sectionTop: number;
  hasVisibleBorder: boolean;
  borderColor: string;
  theadTop: number | null;
  theadBottom: number | null;
  rows: TableRowMetric[];
}

interface LayoutMetrics {
  tables: TableMetric[];
  primaryBreaks: number[];
  subRowBreaks: number[];
}

function fitWideTables(blockEl: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];
  const tables = Array.from(blockEl.querySelectorAll('table')).filter(
    (t) => !t.parentElement?.closest('table')
  );

  for (const table of tables) {
    const parentWidth = table.parentElement?.clientWidth || blockEl.clientWidth;
    if (parentWidth <= 0 || table.scrollWidth <= parentWidth + 1) continue;

    const prevTableStyle = {
      width: table.style.width,
      maxWidth: table.style.maxWidth,
      tableLayout: table.style.tableLayout,
      fontSize: table.style.fontSize,
    };

    const ratio = Math.max(0.55, parentWidth / table.scrollWidth);
    const computedFontPx = parseFloat(getComputedStyle(table).fontSize) || 14;
    const nextFontPx = Math.max(8.5, Math.floor(computedFontPx * ratio * 10) / 10);

    table.style.width = '100%';
    table.style.maxWidth = '100%';
    table.style.fontSize = `${nextFontPx}px`;

    const cells = Array.from(table.querySelectorAll('th, td')) as HTMLElement[];
    const prevCells = cells.map((cell) => ({
      el: cell,
      paddingLeft: cell.style.paddingLeft,
      paddingRight: cell.style.paddingRight,
      overflowWrap: cell.style.overflowWrap,
      wordBreak: cell.style.wordBreak,
    }));

    for (const cell of cells) {
      cell.style.paddingLeft = '2px';
      cell.style.paddingRight = '2px';
      cell.style.overflowWrap = 'anywhere';
      cell.style.wordBreak = 'break-word';
    }

    if (table.scrollWidth > parentWidth + 1) {
      table.style.tableLayout = 'fixed';
    }

    cleanups.push(() => {
      table.style.width = prevTableStyle.width;
      table.style.maxWidth = prevTableStyle.maxWidth;
      table.style.tableLayout = prevTableStyle.tableLayout;
      table.style.fontSize = prevTableStyle.fontSize;
      for (const item of prevCells) {
        item.el.style.paddingLeft = item.paddingLeft;
        item.el.style.paddingRight = item.paddingRight;
        item.el.style.overflowWrap = item.overflowWrap;
        item.el.style.wordBreak = item.wordBreak;
      }
    });
  }

  return () => {
    for (const restore of cleanups) {
      restore();
    }
  };
}

function isElementBordered(el: Element): { bordered: boolean; color: string } {
  const cs = getComputedStyle(el);
  const sides = [
    { width: cs.borderTopWidth, style: cs.borderTopStyle, color: cs.borderTopColor },
    { width: cs.borderBottomWidth, style: cs.borderBottomStyle, color: cs.borderBottomColor },
  ];
  for (const s of sides) {
    if (s.style !== 'none' && parseFloat(s.width) > 0) {
      return { bordered: true, color: s.color || '#000000' };
    }
  }
  return { bordered: false, color: '#000000' };
}

function collectLayoutMetrics(blockEl: HTMLElement, blockRect: DOMRect): LayoutMetrics {
  const tableEls = Array.from(blockEl.querySelectorAll('table')).filter(
    (t) => !t.parentElement?.closest('table')
  );

  const tables: TableMetric[] = [];
  const borderedTableSet = new Set<HTMLTableElement>();

  for (const table of tableEls) {
    const tRect = table.getBoundingClientRect();
    if (tRect.width <= 0 || tRect.height <= 0) continue;

    let borderInfo = isElementBordered(table);
    if (!borderInfo.bordered) {
      const sampleCell = table.querySelector('th, td');
      if (sampleCell) {
        borderInfo = isElementBordered(sampleCell);
      }
    }

    if (borderInfo.bordered) {
      borderedTableSet.add(table);
    }

    const tHead = table.tHead;
    let theadTop: number | null = null;
    let theadBottom: number | null = null;
    if (tHead) {
      const thRect = tHead.getBoundingClientRect();
      if (thRect.height > 0) {
        theadTop = thRect.top - blockRect.top;
        theadBottom = thRect.bottom - blockRect.top;
      }
    }

    const rows: TableRowMetric[] = Array.from(table.rows).map((tr) => {
      const rRect = tr.getBoundingClientRect();
      return {
        top: rRect.top - blockRect.top,
        bottom: rRect.bottom - blockRect.top,
        inThead: Boolean(tHead && tHead.contains(tr)),
      };
    });

    const tableTop = tRect.top - blockRect.top;
    let sectionTop = tableTop;

    const sectionEl = table.closest('.print-section');
    if (sectionEl) {
      const sRect = sectionEl.getBoundingClientRect();
      const sTop = sRect.top - blockRect.top;
      if (tableTop - sTop < 72 && sTop >= 0) {
        sectionTop = sTop;
      }
    } else if (table.previousElementSibling) {
      const prev = table.previousElementSibling;
      if (/^H[1-6]$/.test(prev.tagName) || prev.classList.contains('print-heading')) {
        const pRect = prev.getBoundingClientRect();
        const pTop = pRect.top - blockRect.top;
        if (tableTop - pTop < 72 && pTop >= 0) {
          sectionTop = pTop;
        }
      }
    }

    tables.push({
      top: tableTop,
      bottom: tRect.bottom - blockRect.top,
      left: Math.max(0, tRect.left - blockRect.left),
      right: Math.min(blockRect.width, tRect.right - blockRect.left),
      sectionTop,
      hasVisibleBorder: borderInfo.bordered,
      borderColor: borderInfo.color,
      theadTop,
      theadBottom,
      rows,
    });
  }

  const primarySet = new Set<number>();
  const subRowSet = new Set<number>();

  for (const t of tables) {
    if (t.top > 4) primarySet.add(t.sectionTop);
    if (t.bottom > 4 && t.bottom <= blockRect.height) primarySet.add(t.bottom);
    for (const r of t.rows) {
      if (!r.inThead && r.bottom > 4 && r.bottom <= blockRect.height) {
        primarySet.add(r.bottom);
      }
    }
  }

  const nonTableCandidates = Array.from(
    blockEl.querySelectorAll('.print-section, .pdf-break-item, p, img, tr')
  );
  for (const el of nonTableCandidates) {
    const ownerTable = el.closest('table') as HTMLTableElement | null;
    const bottom = el.getBoundingClientRect().bottom - blockRect.top;
    if (bottom <= 4 || bottom > blockRect.height) continue;

    if (ownerTable && borderedTableSet.has(ownerTable)) {
      if (el.tagName !== 'TR') {
        subRowSet.add(bottom);
      }
    } else {
      primarySet.add(bottom);
    }
  }

  const sortAndDedupe = (values: Iterable<number>): number[] => {
    const sorted = Array.from(values).sort((a, b) => a - b);
    const out: number[] = [];
    for (const y of sorted) {
      if (out.length === 0 || y - out[out.length - 1] > 3) {
        out.push(y);
      }
    }
    if (out[out.length - 1] !== blockRect.height) {
      out.push(blockRect.height);
    }
    return out;
  };

  return {
    tables,
    primaryBreaks: sortAndDedupe(primarySet),
    subRowBreaks: Array.from(subRowSet).sort((a, b) => a - b),
  };
}

function computeBlockPixelRatio(width: number, height: number): number {
  const targetRatio = 3; // ~288 DPI pada lebar A4 agar teks dan tabel tajam
  const maxSafeDim = 15000;
  const maxSafeArea = 18_000_000;

  let ratio = targetRatio;
  if (height * ratio > maxSafeDim) {
    ratio = Math.max(1.5, maxSafeDim / height);
  }
  if (width * height * ratio * ratio > maxSafeArea) {
    ratio = Math.max(1.5, Math.sqrt(maxSafeArea / (width * height)));
  }
  return ratio;
}

export async function generatePdfDocument(element: HTMLElement): Promise<jsPDF> {
  await waitForFontsAndImages(element);

  const rawBlocks = Array.from(element.querySelectorAll('.pdf-page-block')) as HTMLElement[];
  const blocks = rawBlocks.length > 0 ? rawBlocks : [element];

  // Ukuran standar A4 dengan margin atas 2,5 cm, kanan 2,5 cm, kiri 2,5 cm, bawah 3 cm
  const marginTopMm = 25;
  const marginRightMm = 25;
  const marginBottomMm = 30;
  const marginLeftMm = 25;

  let pdf: jsPDF | null = null;

  const sliceCanvas = document.createElement('canvas');
  const sliceCtx = sliceCanvas.getContext('2d');
  if (!sliceCtx) {
    throw new Error('Gagal menyiapkan kanvas PDF.');
  }

  for (const blockEl of blocks) {
    const orientation: 'portrait' | 'landscape' =
      blockEl.dataset.pdfOrientation === 'landscape' ? 'landscape' : 'portrait';
    const pageWidthMm = orientation === 'landscape' ? 297 : 210;
    const pageHeightMm = orientation === 'landscape' ? 210 : 297;
    const contentWidthMm = pageWidthMm - marginLeftMm - marginRightMm; // 160mm (portrait) | 247mm (landscape)
    const contentHeightMm = pageHeightMm - marginTopMm - marginBottomMm; // 242mm (portrait) | 155mm (landscape)

    const restoreTables = fitWideTables(blockEl);

    try {
      const blockRect = blockEl.getBoundingClientRect();
      if (blockRect.width <= 0 || blockRect.height <= 0) continue;

      const metrics = collectLayoutMetrics(blockEl, blockRect);
      const pixelRatio = computeBlockPixelRatio(blockRect.width, blockRect.height);

      // Render per blok halaman agar resolusi tetap tinggi (tidak mengecil/burem pada dokumen panjang)
      const canvas = await toCanvas(blockEl, {
        backgroundColor: '#ffffff',
        pixelRatio,
        cacheBust: false,
        skipFonts: true,
        fontEmbedCSS: '',
        filter: (node) => !(node instanceof HTMLElement && node.classList.contains('no-print')),
        style: {
          boxShadow: 'none',
          borderRadius: '0',
          border: 'none',
          margin: '0',
        },
      });

      const scale = canvas.width / blockRect.width;
      const domMaxPageHeight = (contentHeightMm * blockRect.width) / contentWidthMm;
      const isCoverBlock = blockEl.classList.contains('print-cover-page');
      const linePx = Math.max(2, Math.round(scale * 0.9));

      let cursorY = 0;
      let isFirstSliceOfBlock = true;

      while (cursorY < blockRect.height - 2) {
        const contTable = metrics.tables.find(
          (t) => t.top + 2 < cursorY && cursorY < t.bottom - 2
        );
        const repeatThead =
          contTable &&
          contTable.theadTop !== null &&
          contTable.theadBottom !== null &&
          contTable.theadBottom - contTable.theadTop < domMaxPageHeight * 0.45
            ? {
                table: contTable,
                top: contTable.theadTop,
                bottom: contTable.theadBottom,
              }
            : null;

        const headerDomH = repeatThead ? repeatThead.bottom - repeatThead.top : 0;
        const availableH = Math.max(80, domMaxPageHeight - headerDomH - 2);
        const limitY = cursorY + availableH;

        let nextY: number;

        if (isCoverBlock && isFirstSliceOfBlock) {
          // Pastikan cover selalu pas 1 halaman penuh A4
          nextY = blockRect.height;
        } else if (limitY >= blockRect.height - 1) {
          nextY = blockRect.height;
        } else {
          let chosen = -1;
          for (let i = metrics.primaryBreaks.length - 1; i >= 0; i--) {
            const b = metrics.primaryBreaks[i];
            if (b <= limitY && b > cursorY + 24) {
              chosen = b;
              break;
            }
          }

          // Cegah judul kolom (thead) tercetak sendirian di dasar halaman tanpa satu pun baris isi
          if (chosen > 0) {
            const cutTable = metrics.tables.find((t) => t.top < chosen && chosen < t.bottom);
            if (cutTable) {
              const firstBodyRow = cutTable.rows.find((r) => !r.inThead);
              if (firstBodyRow && chosen < firstBodyRow.bottom - 1) {
                if (cutTable.sectionTop > cursorY + 24) {
                  chosen = cutTable.sectionTop;
                } else if (cutTable.top > cursorY + 24) {
                  chosen = cutTable.top;
                } else {
                  chosen = -1;
                }
              }
            }
          }

          if (chosen === -1) {
            for (let i = metrics.subRowBreaks.length - 1; i >= 0; i--) {
              const sb = metrics.subRowBreaks[i];
              if (sb <= limitY && sb > cursorY + 24) {
                chosen = sb;
                break;
              }
            }
          }

          nextY = chosen > cursorY ? chosen : Math.min(blockRect.height, limitY);
        }

        const hy0 = repeatThead ? Math.max(0, Math.round(repeatThead.top * scale)) : 0;
        const hy1 = repeatThead
          ? Math.min(canvas.height, Math.round(repeatThead.bottom * scale))
          : 0;
        const hh = repeatThead ? Math.max(1, hy1 - hy0) : 0;

        const sy = Math.max(0, Math.round(cursorY * scale));
        const ey = Math.min(canvas.height, Math.round(nextY * scale));
        const sh = Math.max(1, ey - sy);

        sliceCanvas.width = canvas.width;
        sliceCanvas.height = hh + sh;
        sliceCtx.imageSmoothingEnabled = true;
        sliceCtx.imageSmoothingQuality = 'high';
        sliceCtx.fillStyle = '#ffffff';
        sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);

        if (repeatThead && hh > 0) {
          sliceCtx.drawImage(canvas, 0, hy0, canvas.width, hh, 0, 0, canvas.width, hh);
        }

        sliceCtx.drawImage(canvas, 0, sy, canvas.width, sh, 0, hh, canvas.width, sh);

        // Pastikan sambungan atas tabel di halaman lanjutan tertutup garis horizontal yang rapi
        if (repeatThead && hh > 0) {
          const tx0 = Math.round(repeatThead.table.left * scale);
          const tw = Math.max(1, Math.round((repeatThead.table.right - repeatThead.table.left) * scale));
          sliceCtx.fillStyle = repeatThead.table.borderColor;
          sliceCtx.fillRect(tx0, 0, tw, linePx);
          sliceCtx.fillRect(tx0, Math.max(0, hh - Math.ceil(linePx / 2)), tw, linePx);
        } else if (contTable && contTable.hasVisibleBorder) {
          const tx0 = Math.round(contTable.left * scale);
          const tw = Math.max(1, Math.round((contTable.right - contTable.left) * scale));
          sliceCtx.fillStyle = contTable.borderColor;
          sliceCtx.fillRect(tx0, 0, tw, linePx);
        }

        // Pastikan baris terbawah tabel yang terpotong di akhir halaman tertutup garis horizontal utuh
        const endTable = metrics.tables.find(
          (t) => t.hasVisibleBorder && t.top + 2 < nextY && nextY < t.bottom - 2
        );
        if (endTable) {
          const ex0 = Math.round(endTable.left * scale);
          const ew = Math.max(1, Math.round((endTable.right - endTable.left) * scale));
          sliceCtx.fillStyle = endTable.borderColor;
          sliceCtx.fillRect(ex0, sliceCanvas.height - linePx, ew, linePx);
        }

        const sliceData = sliceCanvas.toDataURL('image/png');
        let drawW = contentWidthMm;
        let drawH = (sliceCanvas.height / canvas.width) * contentWidthMm;

        if (drawH > contentHeightMm) {
          const ratio = contentHeightMm / drawH;
          drawH = contentHeightMm;
          drawW = drawW * ratio;
        }

        const offsetX = marginLeftMm + (contentWidthMm - drawW) / 2;

        if (!pdf) {
          pdf = new jsPDF({
            orientation,
            unit: 'mm',
            format: 'a4',
            compress: true,
          });
        } else {
          pdf.addPage('a4', orientation);
        }
        pdf.addImage(sliceData, 'PNG', offsetX, marginTopMm, drawW, drawH, undefined, 'FAST');

        cursorY = nextY;
        isFirstSliceOfBlock = false;
      }
    } finally {
      restoreTables();
    }
  }

  return (
    pdf ||
    new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    })
  );
}

export async function exportElementToPdf(element: HTMLElement, rawFileName: string): Promise<void> {
  const pdf = await generatePdfDocument(element);
  pdf.save(sanitizeFileName(rawFileName));
}
