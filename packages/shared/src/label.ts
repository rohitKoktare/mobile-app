import { formatRupees } from './money.ts';

/** Bar and space widths of Code 128 values 0-106, starting with a bar. 106 is the stop, which ends on a bar. */
const PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
];
export const code128Patterns: readonly string[] = PATTERNS;

const START_B = 104;
const STOP = 106;
/** Blank modules each side, so a scanner can find where the code starts. */
const QUIET = 10;

/** Code 128 values for text in code set B (printable ASCII): start, characters, check, stop. */
export function code128Values(text: string): number[] {
  if (!/^[\x20-\x7e]+$/.test(text)) throw new Error('Only printable ASCII fits in a label code');
  const values = [START_B, ...[...text].map((letter) => letter.charCodeAt(0) - 32)];
  const check = values.reduce((sum, value, place) => sum + value * Math.max(place, 1), 0) % 103;
  return [...values, check, STOP];
}

/** Widths in modules, bar first, alternating bar and space. */
export function code128(text: string): number[] {
  return code128Values(text).flatMap((value) => [...PATTERNS[value]!].map(Number));
}

export const labelSizes = [
  { key: '50x25', widthMm: 50, heightMm: 25 },
  { key: '38x25', widthMm: 38, heightMm: 25 },
  { key: '40x30', widthMm: 40, heightMm: 30 },
] as const;
export type LabelSize = (typeof labelSizes)[number];
export type LabelSizeKey = LabelSize['key'];

export function labelSize(key: string | null | undefined): LabelSize {
  return labelSizes.find((size) => size.key === key) ?? labelSizes[0];
}

/** The price is what the customer pays, GST included. The code is our SKU, which New bill finds when scanned. */
export type Label = { name: string; variant: string | null; sku: string; pricePaise: number; shop: string };

/** Splits text into at most `lines` lines of at most `width` letters, ending in "…" when it does not fit. */
export function fitLines(text: string, width: number, lines: number): string[] {
  if (width < 1 || lines < 1) return [];
  const words = text.trim().split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let line = '';
  for (let i = 0; i < words.length; i += 1) {
    let word = words[i]!;
    while (word.length > width) {
      if (line) {
        out.push(line);
        line = '';
      }
      out.push(word.slice(0, width));
      word = word.slice(width);
    }
    const joined = line ? `${line} ${word}` : word;
    if (joined.length <= width) {
      line = joined;
    } else {
      out.push(line);
      line = word;
    }
  }
  if (line) out.push(line);
  if (out.length <= lines) return out;
  const kept = out.slice(0, lines);
  const last = kept[lines - 1]!;
  kept[lines - 1] = `${last.length >= width ? last.slice(0, width - 1) : last}…`;
  return kept;
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };

/**
 * Undoes the escaping labelSvg does. Browsers and the PDF maker decode it themselves, but the phone's own SVG
 * drawing (react-native-svg) shows "&amp;" as it is, so the preview decodes each text before drawing it.
 */
export function unescapeXml(text: string): string {
  return text.replace(/&(?:amp|lt|gt|quot|apos);/g, (entity) => ENTITIES[entity] ?? entity);
}

const round = (mm: number) => Math.round(mm * 1000) / 1000;
/** A rough average letter width for the label font, as a share of its size. */
const LETTER = 0.56;
const FONT = 'Arial, Helvetica, sans-serif';

/** One label as an SVG drawn in millimetres. It has a viewBox but no size: the page or view sets that. */
export function labelSvg(label: Label, size: LabelSize): string {
  const { widthMm: w, heightMm: h } = size;
  const margin = 1.5;
  const nameSize = h * 0.115;
  const priceSize = h * 0.17;
  const shopSize = h * 0.08;
  const codeSize = h * 0.085;

  const lines = fitLines([label.name, label.variant].filter(Boolean).join(', '), Math.floor((w - 2 * margin) / (nameSize * LETTER)), 2);
  const line1 = margin + nameSize * 0.9;
  const line2 = line1 + nameSize * 1.1;
  const priceLine = line2 + priceSize * 1.05;
  const price = formatRupees(label.pricePaise);
  const shopRoom = w - 2 * margin - price.length * priceSize * 0.6 - 1;
  const shop = fitLines(label.shop, Math.floor(shopRoom / (shopSize * LETTER)), 1)[0] ?? '';

  const codeLine = h - margin * 0.6;
  const barsTop = priceLine + h * 0.04;
  const barsHeight = codeLine - codeSize - 0.3 - barsTop;
  const widths = code128(label.sku);
  const modules = widths.reduce((sum, width) => sum + width, 0) + 2 * QUIET;
  const module = (w - 1) / modules;

  const bars: string[] = [];
  let x = 0.5 + QUIET * module;
  widths.forEach((width, index) => {
    if (index % 2 === 0) {
      bars.push(`<rect x="${round(x)}" y="${round(barsTop)}" width="${round(width * module)}" height="${round(barsHeight)}"/>`);
    }
    x += width * module;
  });

  const text = (content: string, at: number, y: number, fontSize: number, extra = '') =>
    `<text x="${round(at)}" y="${round(y)}" font-size="${round(fontSize)}" font-family="${FONT}"${extra}>${escapeXml(content)}</text>`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">`,
    `<rect width="${w}" height="${h}" fill="#fff"/>`,
    `<g fill="#000">`,
    ...lines.map((content, index) => text(content, margin, index === 0 ? line1 : line2, nameSize, ' font-weight="600"')),
    text(price, margin, priceLine, priceSize, ' font-weight="700"'),
    shop && shopRoom > 4 ? text(shop, w - margin, priceLine, shopSize, ' text-anchor="end"') : '',
    ...bars,
    text(label.sku, w / 2, codeLine, codeSize, ' text-anchor="middle"'),
    `</g>`,
    `</svg>`,
  ].join('');
}

export const MAX_LABELS = 500;

/**
 * Every label as its own page of the label's size, ready to turn into a PDF or print. `unit` 'pt' sizes the
 * page in the whole points of labelPoints, to match the page Android's PDF maker is given; 'mm' is exact.
 */
export function labelsHtml(items: { label: Label; copies: number }[], size: LabelSize, unit: 'mm' | 'pt' = 'mm'): string {
  const points = labelPoints(size);
  const [w, h] = unit === 'pt' ? [`${points.width}pt`, `${points.height}pt`] : [`${size.widthMm}mm`, `${size.heightMm}mm`];
  const page = `width:${w};height:${h}`;
  const pages = items.flatMap(({ label, copies }) => {
    const svg = labelSvg(label, size);
    return Array.from({ length: copies }, () => `<div class="label">${svg}</div>`);
  });
  return [
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>',
    `@page{size:${w} ${h};margin:0}`,
    'html,body{margin:0;padding:0;background:#fff}',
    `.label{${page};overflow:hidden;break-after:page;page-break-after:always}`,
    '.label:last-child{break-after:auto;page-break-after:auto}',
    `svg{display:block;${page}}`,
    '</style></head><body>',
    ...pages,
    '</body></html>',
  ].join('');
}

/**
 * A label's size in whole points (1/72 inch), the unit a PDF page is measured in. Whole, because Android's
 * PDF maker (expo-print) takes whole points only and would cut the fraction off; rounding is at most 0.18 mm out.
 */
export function labelPoints(size: LabelSize): { width: number; height: number } {
  return { width: Math.round((size.widthMm * 72) / 25.4), height: Math.round((size.heightMm * 72) / 25.4) };
}

/** A label's size in pixels for a picture printed at `dpi` dots per inch. */
export function labelPixels(size: LabelSize, dpi = 300): { width: number; height: number } {
  return { width: Math.round((size.widthMm * dpi) / 25.4), height: Math.round((size.heightMm * dpi) / 25.4) };
}
