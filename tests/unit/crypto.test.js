const { hashPassword, verifyPassword } = require('../../app/utils/crypto');

describe('crypto utility (unit)', () => {
  test('hashPassword returns salted scrypt digest', () => {
    const hash1 = hashPassword('alice123');
    const hash2 = hashPassword('alice123');

    expect(hash1).not.toBe('alice123');
    expect(hash1).not.toBe(hash2);
    expect(hash1).toMatch(/^[a-f0-9]+:[a-f0-9]+$/);
    expect(verifyPassword('alice123', hash1)).toBe(true);
    expect(verifyPassword('alice123', hash2)).toBe(true);
  });

  test('verifyPassword returns true for matching password', () => {
    const hash = hashPassword('alice123');
    expect(verifyPassword('alice123', hash)).toBe(true);
  });

  test('verifyPassword returns false for non-matching password', () => {
    const hash = hashPassword('alice123');
    expect(verifyPassword('wrongpass', hash)).toBe(false);
    expect(verifyPassword('alice123', 'invalid-hash')).toBe(false);
  });
});
