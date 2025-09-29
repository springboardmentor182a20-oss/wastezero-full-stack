import crypto from 'crypto';

/**
 * Generate a secure random verification token
 * @returns {string} A secure random token
 */
export function generateVerificationToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Generate a secure random string of specified length
 * @param length - Length of the random string
 * @returns {string} A secure random string
 */
export function generateRandomString(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}