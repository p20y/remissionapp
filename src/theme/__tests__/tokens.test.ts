import { dark, light } from '../tokens';

describe('theme tokens', () => {
  it('light and dark expose the same set of keys', () => {
    const lightKeys = Object.keys(light).sort();
    const darkKeys = Object.keys(dark).sort();
    expect(darkKeys).toEqual(lightKeys);
  });

  it('every token value is a 6-digit hex color', () => {
    const hexPattern = /^#[0-9A-Fa-f]{6}$/;
    [...Object.values(light), ...Object.values(dark)].forEach((value) => {
      expect(value).toMatch(hexPattern);
    });
  });

  it('light and dark never share an identical value for the same token', () => {
    // A token that's identical in both themes is usually a transcription
    // mistake (copy-pasted the wrong row) rather than an intentional choice.
    (Object.keys(light) as (keyof typeof light)[]).forEach((key) => {
      expect(dark[key]).not.toEqual(light[key]);
    });
  });
});
