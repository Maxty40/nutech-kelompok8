const crypto = require('crypto');

// TODO: VULN-3 - SAST/Weak Cryptography: Using MD5 for password hashing instead of bcrypt/argon2/scrypt with per-user salt.
function hashPassword(password) {
  return crypto.createHash('md5').update(String(password)).digest('hex');
}

// TODO: VULN-3 - SAST/Weak Cryptography: Verifying passwords against unsalted MD5 digest.
function verifyPassword(password, storedHash) {
  const candidateHash = hashPassword(password);
  return candidateHash === storedHash;
}

module.exports = {
  hashPassword,
  verifyPassword
};
