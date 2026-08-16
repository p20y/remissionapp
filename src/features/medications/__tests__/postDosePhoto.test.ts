import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { pickPostDosePhoto, resizePostDosePhoto } from '../postDosePhoto';

jest.mock('expo-image-manipulator', () => ({
  manipulateAsync: jest.fn(),
  SaveFormat: { JPEG: 'jpeg' },
}));

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const mockManipulate = ImageManipulator.manipulateAsync as jest.Mock;
const mockRequestPermission = ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock;
const mockLaunchLibrary = ImagePicker.launchImageLibraryAsync as jest.Mock;

beforeEach(() => {
  mockManipulate.mockReset().mockResolvedValue({ uri: 'file://resized.jpg' });
  mockRequestPermission.mockReset().mockResolvedValue({ granted: true });
  mockLaunchLibrary.mockReset();
});

describe('resizePostDosePhoto', () => {
  it('does not resize an image already within 2048px on its longest edge', async () => {
    await resizePostDosePhoto('file://a.jpg', 1200, 800);
    expect(mockManipulate).toHaveBeenCalledWith('file://a.jpg', [], { compress: 0.7, format: 'jpeg' });
  });

  it('constrains width when the image is wider than tall and over the limit', async () => {
    await resizePostDosePhoto('file://a.jpg', 4000, 2000);
    expect(mockManipulate).toHaveBeenCalledWith(
      'file://a.jpg',
      [{ resize: { width: 2048 } }],
      { compress: 0.7, format: 'jpeg' }
    );
  });

  it('constrains height when the image is taller than wide and over the limit', async () => {
    await resizePostDosePhoto('file://a.jpg', 2000, 4000);
    expect(mockManipulate).toHaveBeenCalledWith(
      'file://a.jpg',
      [{ resize: { height: 2048 } }],
      { compress: 0.7, format: 'jpeg' }
    );
  });

  it('returns the manipulated result\'s uri', async () => {
    mockManipulate.mockResolvedValue({ uri: 'file://out.jpg' });
    const result = await resizePostDosePhoto('file://a.jpg', 4000, 4000);
    expect(result).toEqual({ uri: 'file://out.jpg' });
  });
});

describe('pickPostDosePhoto', () => {
  it('returns null when permission is denied, without opening the picker', async () => {
    mockRequestPermission.mockResolvedValue({ granted: false });
    const result = await pickPostDosePhoto();
    expect(result).toBeNull();
    expect(mockLaunchLibrary).not.toHaveBeenCalled();
  });

  it('returns null when the user cancels', async () => {
    mockLaunchLibrary.mockResolvedValue({ canceled: true, assets: null });
    const result = await pickPostDosePhoto();
    expect(result).toBeNull();
  });

  it('resizes and returns the picked asset', async () => {
    mockLaunchLibrary.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file://picked.jpg', width: 3000, height: 1000 }],
    });
    mockManipulate.mockResolvedValue({ uri: 'file://picked-resized.jpg' });

    const result = await pickPostDosePhoto();

    expect(mockManipulate).toHaveBeenCalledWith(
      'file://picked.jpg',
      [{ resize: { width: 2048 } }],
      { compress: 0.7, format: 'jpeg' }
    );
    expect(result).toEqual({ uri: 'file://picked-resized.jpg' });
  });
});
