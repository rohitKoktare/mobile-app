import { randomUUID } from 'expo-crypto';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/lib/supabase';

/** A vendor bill photo on this phone, ready to send: always a JPEG. */
export type BillPhoto = { id: string; uri: string; base64: string };

/** Enough to read every line of a bill, small enough to send over shop mobile data. */
const MAX_PIXELS = 4_000_000;
const FALLBACK_LONG_SIDE = 2000;

/** The longest side to keep. Capping pixels, not the long side, keeps a tall screenshot of a long bill readable. */
function longSide({ width, height }: { width: number; height: number }): number {
  if (!(width > 0 && height > 0)) return FALLBACK_LONG_SIDE;
  const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)));
  return Math.round(Math.max(width, height) * scale);
}

/**
 * Null if the person backed out. 'refused' if the camera was not allowed this time,
 * 'blocked' if it can only be allowed from the phone's settings now.
 */
export async function pickBillPhoto(from: 'camera' | 'gallery'): Promise<BillPhoto | 'refused' | 'blocked' | null> {
  if (from === 'camera') {
    const { granted, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) return canAskAgain ? 'refused' : 'blocked';
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  const result =
    from === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.canceled ? null : result.assets[0];
  if (!asset) return null;

  // Gallery pictures can be HEIC, PNG or 50 MP; the bucket takes JPEG/PNG/WebP up to 10 MB.
  const side = longSide(asset);
  const image = await ImageManipulator.manipulate(asset.uri, { maxWidth: side, maxHeight: side }).renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.6, base64: true });
  if (!saved.base64) return null;
  return { id: randomUUID(), uri: saved.uri, base64: saved.base64 };
}

/** Sends the photo to the business's private folder and gives its path. Sending it twice is fine. */
export async function uploadBillPhoto(businessId: string, photo: BillPhoto): Promise<string> {
  const path = `${businessId}/${photo.id}.jpg`;
  const bytes = Uint8Array.from(atob(photo.base64), (letter) => letter.charCodeAt(0));
  const { error } = await supabase.storage
    .from('vendor-bills')
    .upload(path, bytes.buffer, { contentType: 'image/jpeg' });
  // "Duplicate" means an earlier try already sent this same photo.
  if (error && !/exists|duplicate/i.test(error.message)) throw error;
  return path;
}

/** A link to a saved bill photo that works for an hour. Only the owner can get one. */
export async function billPhotoLink(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from('vendor-bills').createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}
