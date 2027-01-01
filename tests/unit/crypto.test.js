const { hashPassword, verifyPassword } = require('../../app/utils/crypto');

describe('crypto utility (unit)', () => {
  test('hashPassword returns a salted scrypt digest', () => {
    const hash1 = hashPassword('alice123');
    const hash2 = hashPassword('alice123');

    expect(hash1).not.toBe(hash2);
    const [salt, digest] = hash1.split(':');
    expect(salt).toMatch(/^[a-f0-9]{32}$/);
    expect(digest).toMatch(/^[a-f0-9]{128}$/);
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
