import { labelPixels, labelSvg, labelsHtml, type Label, type LabelSize } from '@shop/shared';
import type { ComponentRef, RefObject } from 'react';
import type { View } from 'react-native';

export type LabelCopies = { label: Label; copies: number };

/**
 * On a laptop the browser's print dialog is the PDF: it prints straight to a USB label printer,
 * or "Save as PDF" keeps the file. Each label is a page of exactly the label's size.
 */
export async function shareLabelsPdf(
  items: LabelCopies[],
  size: LabelSize,
  _dialogTitle: string,
  _stillOpen?: () => boolean,
): Promise<boolean> {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.title = 'labels';
  Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  await new Promise<void>((resolve) => {
    frame.onload = () => resolve();
    frame.srcdoc = labelsHtml(items, size);
    document.body.appendChild(frame);
  });
  // Some browsers return from print() while the dialog is still open, so the page goes once printing ends,
  // or after ten minutes if the browser never says.
  const done = () => frame.remove();
  frame.contentWindow?.addEventListener('afterprint', done);
  setTimeout(done, 600_000);
  frame.contentWindow?.focus();
  frame.contentWindow?.print();
  return true;
}

/** Draws the label's SVG at 300 dpi and downloads it as a PNG. */
export async function shareLabelPng(
  _preview: RefObject<ComponentRef<typeof View> | null>,
  label: Label,
  size: LabelSize,
  _dialogTitle: string,
  _stillOpen?: () => boolean,
): Promise<boolean> {
  const { width, height } = labelPixels(size);
  const svg = labelSvg(label, size).replace('<svg ', `<svg width="${width}" height="${height}" `);
  const image = document.createElement('img');
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No canvas');
  context.drawImage(image, 0, 0, width, height);
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `label-${label.sku.replace(/[^A-Za-z0-9-]/g, '_')}.png`;
  link.click();
  return true;
}
