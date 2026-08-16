import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

const MAX_DIMENSION = 2048;
const JPEG_QUALITY = 0.7;

export interface PickedPhoto {
  uri: string;
}

/**
 * Downscales to <=2048px on the longest edge and re-encodes as JPEG at
 * ~0.7 quality (BACKLOG ST-204 AC #3). Uses the legacy `manipulateAsync`
 * function rather than the newer hook-based `useImageManipulator` — this
 * runs from a plain async event handler, not component render, which is
 * exactly the shape the hook API doesn't fit.
 */
export async function resizePostDosePhoto(uri: string, width: number, height: number): Promise<PickedPhoto> {
  const longestEdge = Math.max(width, height);
  const actions =
    longestEdge > MAX_DIMENSION
      ? [{ resize: width >= height ? { width: MAX_DIMENSION } : { height: MAX_DIMENSION } }]
      : [];

  const result = await ImageManipulator.manipulateAsync(uri, actions, {
    compress: JPEG_QUALITY,
    format: ImageManipulator.SaveFormat.JPEG,
  });
  return { uri: result.uri };
}

/** Opens the system image picker and returns the resized photo, or null if the user cancels or denies permission. */
export async function pickPostDosePhoto(): Promise<PickedPhoto | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return null;

  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: 'images', quality: 1 });
  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];
  return resizePostDosePhoto(asset.uri, asset.width, asset.height);
}
