const { hashPassword, verifyPassword } = require('../../app/utils/crypto');

describe('crypto utility (unit)', () => {
  test('hashPassword returns deterministic MD5 hex digest', () => {
    const hash1 = hashPassword('alice123');
    const hash2 = hashPassword('alice123');

    expect(hash1).toBe(hash2);
    expect(hash1).toMatch(/^[a-f0-9]{32}$/);
    expect(hash1).not.toBe('alice123');
  });

  test('verifyPassword returns true for matching password', () => {
    const stored = hashPassword('secret-pass');
    expect(verifyPassword('secret-pass', stored)).toBe(true);
  });

  test('verifyPassword returns false for non-matching password', () => {
    const stored = hashPassword('secret-pass');
    expect(verifyPassword('wrong-pass', stored)).toBe(false);
  });
});
