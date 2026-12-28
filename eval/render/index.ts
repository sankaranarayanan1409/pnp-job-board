// Renders every fixture to eval/out/<id>.pdf. Needs Chromium: npx playwright install chromium
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { fixtures } from '../fixtures/index.ts';
import { toHtml } from './html.ts';

const outDir = fileURLToPath(new URL('../out/', import.meta.url));
await mkdir(outDir, { recursive: true });

// CHROMIUM_PATH lets you use a browser you already have.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage();
for (const fixture of fixtures.filter((f) => f.layout !== 'docx')) {
  await page.setContent(toHtml(fixture));
  await page.pdf({ path: `${outDir}${fixture.id}.pdf`, format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' } });
}
await browser.close();
