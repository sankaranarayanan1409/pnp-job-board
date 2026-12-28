import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { readingOrder } from './columns.ts';
import type { Line } from './line.ts';

/** A run of text as pdf.js reports it. y grows upwards from the bottom of the page. */
export interface Item {
  text: string;
  x: number;
  y: number;
  width: number;
  size: number;
  bold: boolean;
}

/** Joins the items that sit on the same row, top row first. */
export function toLines(items: Item[], page: number): Line[] {
  const rows: Item[][] = [];
  for (const item of [...items].sort((a, b) => b.y - a.y || a.x - b.x)) {
    const row = rows.at(-1);
    if (row && Math.abs(row[0].y - item.y) < item.size / 2) row.push(item);
    else rows.push([item]);
  }
  return rows.map((row) => {
    row.sort((a, b) => a.x - b.x);
    let text = row[0].text;
    for (let i = 1; i < row.length; i++) {
      const gap = row[i].x - (row[i - 1].x + row[i - 1].width);
      if (gap > row[i].size * 1.5) text += '\t';
      else if (gap > row[i].size * 0.15) text += ' ';
      text += row[i].text;
    }
    return {
      text: text.replace(/ {2,}/g, ' ').trim(),
      page,
      x: row[0].x,
      size: Math.max(...row.map((i) => i.size)),
      bold: row[0].bold,
      bullet: false,
    };
  });
}

export async function extractPdf(data: Uint8Array): Promise<Line[]> {
  // pdf.js takes ownership of the buffer it is given, so hand it a copy.
  const task = getDocument({ data: new Uint8Array(data), verbosity: 0, fontExtraProperties: true });
  const pdf = await task.promise;
  const lines: Line[] = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    // Loads the fonts, so their real names (which say "Bold") can be read below.
    // fontExtraProperties above is what keeps those names.
    await page.getOperatorList();
    const content = await page.getTextContent();
    const items: Item[] = [];
    for (const raw of content.items) {
      if (!('str' in raw) || !raw.str.trim()) continue;
      const font = page.commonObjs.has(raw.fontName) ? page.commonObjs.get(raw.fontName) : null;
      items.push({
        text: raw.str,
        x: raw.transform[4],
        y: raw.transform[5],
        width: raw.width,
        size: Math.hypot(raw.transform[2], raw.transform[3]),
        bold: /bold|black|heavy/i.test(font?.name ?? ''),
      });
    }
    for (const block of readingOrder(items)) lines.push(...toLines(block, pageNumber));
  }
  await task.destroy();
  if (!lines.length) throw new Error('No text found. Scanned or image-only PDFs are not supported.');
  return lines;
}
