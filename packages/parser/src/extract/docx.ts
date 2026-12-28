import { DOMParser, type Element } from '@xmldom/xmldom';
import JSZip from 'jszip';
import type { Line } from './line.ts';

const WORD = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

const all = (node: Element, name: string) => Array.from(node.getElementsByTagNameNS(WORD, name));
const first = (node: Element, name: string) => all(node, name)[0];
const value = (node: Element | undefined) => node?.getAttributeNS(WORD, 'val') ?? '';

interface Style {
  size: number;
  bold: boolean;
}

/** Reads size and weight from a run or style. Word stores sizes in half points. */
function readStyle(node: Element, fallback: Style): Style {
  const props = first(node, 'rPr');
  if (!props) return fallback;
  const size = Number(value(first(props, 'sz'))) / 2;
  const b = first(props, 'b');
  return { size: size || fallback.size, bold: b ? value(b) !== 'false' && value(b) !== '0' : fallback.bold };
}

function paragraphText(paragraph: Element): string {
  return all(paragraph, 'r')
    .map((run) =>
      Array.from(run.childNodes as unknown as Element[])
        .map((child) => {
          if (child.localName === 't') return child.textContent ?? '';
          if (child.localName === 'tab') return '\t';
          return child.localName === 'br' ? '\n' : '';
        })
        .join(''),
    )
    .join('');
}

export async function extractDocx(data: Uint8Array): Promise<Line[]> {
  const zip = await JSZip.loadAsync(data);
  const parse = async (path: string) => {
    const xml = await zip.file(path)?.async('string');
    return xml ? new DOMParser().parseFromString(xml, 'text/xml').documentElement : null;
  };

  const document = await parse('word/document.xml');
  if (!document) throw new Error('This file is not a Word document.');

  const styles = new Map<string, Style>();
  const styleSheet = await parse('word/styles.xml');
  for (const style of styleSheet ? all(styleSheet, 'style') : []) {
    styles.set(style.getAttributeNS(WORD, 'styleId') ?? '', readStyle(style, { size: 11, bold: false }));
  }

  // Document order already reads a table row by row and cell by cell.
  const lines: Line[] = [];
  for (const paragraph of all(document, 'p')) {
    const base = styles.get(value(first(paragraph, 'pStyle'))) ?? { size: 11, bold: false };
    const run = first(paragraph, 'r');
    const style = run ? readStyle(run, base) : base;
    for (const text of paragraphText(paragraph).split('\n')) {
      if (!text.trim()) continue;
      lines.push({ text: text.trim(), page: 1, x: 0, ...style, bullet: all(paragraph, 'numPr').length > 0 });
    }
  }
  if (!lines.length) throw new Error('No text found in this document.');
  return lines;
}
