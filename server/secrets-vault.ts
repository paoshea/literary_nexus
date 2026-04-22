import crypto from 'crypto';

const ALGO = 'aes-256-gcm';
const IV_LEN = 12;
const TAG_LEN = 16;

function getKey(): Buffer {
  const raw = process.env.PARTNER_CREDENTIALS_KEY || process.env.SESSION_SECRET;
  if (!raw) {
    throw new Error('PARTNER_CREDENTIALS_KEY (or SESSION_SECRET) must be set to encrypt partner credentials');
  }
  return crypto.createHash('sha256').update(raw, 'utf8').digest();
}

export interface EncryptedSecret {
  v: 1;
  alg: 'aes-256-gcm';
  iv: string;
  tag: string;
  ct: string;
}

export function isEncryptedSecret(value: unknown): value is EncryptedSecret {
  return !!value && typeof value === 'object'
    && (value as any).v === 1
    && (value as any).alg === 'aes-256-gcm'
    && typeof (value as any).iv === 'string'
    && typeof (value as any).tag === 'string'
    && typeof (value as any).ct === 'string';
}

export function encryptSecret(plaintext: unknown): EncryptedSecret {
  const key = getKey();
  const iv = crypto.randomBytes(IV_LEN);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const json = Buffer.from(JSON.stringify(plaintext), 'utf8');
  const ct = Buffer.concat([cipher.update(json), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    v: 1,
    alg: 'aes-256-gcm',
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ct: ct.toString('base64'),
  };
}

export function decryptSecret<T = unknown>(payload: EncryptedSecret): T {
  const key = getKey();
  const iv = Buffer.from(payload.iv, 'base64');
  const tag = Buffer.from(payload.tag, 'base64');
  const ct = Buffer.from(payload.ct, 'base64');
  if (tag.length !== TAG_LEN) throw new Error('Invalid auth tag length');
  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  const pt = Buffer.concat([decipher.update(ct), decipher.final()]);
  return JSON.parse(pt.toString('utf8')) as T;
}
