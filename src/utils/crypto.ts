import crypto from 'crypto';

const algorithm = 'aes-256-gcm';

// 32-byte secret key (Aap ise .env me ENCRYPTION_KEY ke taur par rakh sakte hain)
const getSecretKey = (): Buffer => {
  const key = process.env.ENCRYPTION_KEY;

  if (!key || !/^[0-9a-fA-F]{64}$/.test(key)) {
    throw new Error(
      'ENCRYPTION_KEY must be a valid 64-character hexadecimal key.'
    );
  }

  return Buffer.from(key, 'hex');
};

// Text ko Encrypt karne ke liye
export const encrypt = (text: string): string => {
  if (!text) return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(algorithm, getSecretKey(), iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  
  // Format: iv:authTag:encryptedData
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
};

// Text ko Decrypt karne ke liye (Admin View ke waqt)
export const decrypt = (combinedText: string): string => {
  if (!combinedText) return '';
  try {
    const parts = combinedText.split(':');
    if (parts.length !== 3) return combinedText; // Agar purana data plain text ho toh waise hi return kar de
    
    const iv = Buffer.from(parts[0], 'hex');
    const authTag = Buffer.from(parts[1], 'hex');
    const encrypted = parts[2];

    const decipher = crypto.createDecipheriv(algorithm, getSecretKey(), iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
  console.error('Decryption failed:', err);

  throw new Error('Unable to decrypt sensitive information.');
}
};