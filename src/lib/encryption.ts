import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const ENCRYPTION_KEY = Buffer.from(
  (process.env.ENCRYPTION_KEY || "lifevault-secure-key-32-bytes-12345")
    .padEnd(32, "0")
    .slice(0, 32),
  "utf8",
);

export function createEncryptionIv() {
  return randomBytes(16);
}

export function encryptText(text: string, iv: Buffer) {
  const cipher = createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  return cipher.update(text, "utf8", "hex") + cipher.final("hex");
}

export function decryptText(encrypted: string, ivHex?: string) {
  if (!ivHex) {
    return encrypted;
  }

  const iv = Buffer.from(ivHex, "hex");
  const decipher = createDecipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  return decipher.update(encrypted, "hex", "utf8") + decipher.final("utf8");
}

export function decryptField(field: unknown, ivHex?: string) {
  if (typeof field !== "string") return field;
  if (!ivHex) return field;

  try {
    return decryptText(field, ivHex);
  } catch {
    return field;
  }
}
