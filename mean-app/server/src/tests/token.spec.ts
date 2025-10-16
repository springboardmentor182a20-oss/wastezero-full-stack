import { generateVerificationToken, generateRandomString } from '../../utils/token';

describe('token utils', () => {
  it('generateVerificationToken returns a hex string of expected length (64 chars for 32 bytes)', () => {
    const t = generateVerificationToken();
    expect(typeof t).toBe('string');
    expect(t.length).toBe(64);
    // should be hex
    expect(/^[0-9a-f]+$/.test(t)).toBeTrue();
  });

  it('generateRandomString returns string of requested hex length', () => {
    const s = generateRandomString(16); // 16 bytes -> 32 hex chars
    expect(typeof s).toBe('string');
    expect(s.length).toBe(32);
  });
});
