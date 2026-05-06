/**
 * Hash utility
 *
 * Client-side password/PIN hashing using Web Crypto API (SHA-256).
 * The server uses bcrypt/argon2 for final verification.
 */

export async function hashPassword(input: string): Promise<string> {
  // Use Web Crypto API for SHA-256
  const encoder = new TextEncoder()
  // Add a client-side pepper to make rainbow table attacks harder
  const pepper = 'tappay_pepper_2025'
  const data = encoder.encode(`${input}${pepper}`)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Generate a cryptographically random device ID.
 */
export function generateDeviceId(): string {
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)
  return Array.from(array)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}
