import { deriveStoolFrequency } from '../stoolFrequency';

describe('deriveStoolFrequency', () => {
  it('0-3 is normal', () => {
    expect(deriveStoolFrequency(0)).toBe('normal');
    expect(deriveStoolFrequency(3)).toBe('normal');
  });

  it('4-5 is increased', () => {
    expect(deriveStoolFrequency(4)).toBe('increased');
    expect(deriveStoolFrequency(5)).toBe('increased');
  });

  it('6-8 is frequent', () => {
    expect(deriveStoolFrequency(6)).toBe('frequent');
    expect(deriveStoolFrequency(8)).toBe('frequent');
  });

  it('9+ is severe', () => {
    expect(deriveStoolFrequency(9)).toBe('severe');
    expect(deriveStoolFrequency(20)).toBe('severe');
  });
});
