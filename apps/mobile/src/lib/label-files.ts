import { labelPixels, labelPoints, labelsHtml, type Label, type LabelSize } from '@shop/shared';
import { Directory, File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { ComponentRef, RefObject } from 'react';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

export type LabelCopies = { label: Label; copies: number };

/**
 * Label files are kept in a folder of their own that is emptied before each new file, so they never pile up.
 * The last file stays until the next one: the app it was shared to may still be reading it.
 */
function emptyFolder(): Directory {
  const folder = new Directory(Paths.cache, 'labels');
  if (folder.exists) folder.delete();
  folder.create({ idempotent: true, intermediates: true });
  return folder;
}

/** A file name from our code, which is letters, digits and dashes anyway. */
const safe = (text: string) => text.replace(/[^A-Za-z0-9-]/g, '_');

/**
 * Opens the share sheet with every label as one PDF, a page per label. False when the phone cannot share.
 * `stillOpen` is asked before sharing, so a file made after the screen was closed is not pushed on the user.
 */
export async function shareLabelsPdf(
  items: LabelCopies[],
  size: LabelSize,
  dialogTitle: string,
  stillOpen: () => boolean = () => true,
): Promise<boolean> {
  if (!(await Sharing.isAvailableAsync())) return false;
  // Page and labels in the same whole points: Android's PDF maker takes whole points only.
  const { uri } = await Print.printToFileAsync({ html: labelsHtml(items, size, 'pt'), ...labelPoints(size) });
  const pdf = new File(uri);
  // A name that says what it is, instead of the random one the printer gives.
  await pdf.move(new File(emptyFolder(), `labels-${size.key}mm.pdf`));
  if (!stillOpen()) return true;
  await Sharing.shareAsync(pdf.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle });
  return true;
}

/** Opens the share sheet with one label as a PNG of 300 dots per inch, taken from its preview on screen. */
export async function shareLabelPng(
  preview: RefObject<ComponentRef<typeof View> | null>,
  label: Label,
  size: LabelSize,
  dialogTitle: string,
  stillOpen: () => boolean = () => true,
): Promise<boolean> {
  if (!(await Sharing.isAvailableAsync())) return false;
  // Pixels on every platform; without sizeUnit an iPhone would read these numbers as points (2-3 times larger).
  const uri = await captureRef(preview, { format: 'png', quality: 1, result: 'tmpfile', sizeUnit: 'px', ...labelPixels(size) });
  const png = new File(uri);
  await png.move(new File(emptyFolder(), `label-${safe(label.sku)}.png`));
  if (!stillOpen()) return true;
  await Sharing.shareAsync(png.uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle });
  return true;
}
