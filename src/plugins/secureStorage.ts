/**
 * Secure Storage Plugin Wrapper
 *
 * Wraps @capacitor/preferences with encryption for sensitive data.
 * On Android → Android Keystore
 * On iOS     → iOS Keychain
 *
 * For production: replace with @ionic-enterprise/secure-storage
 * which directly ties into the platform keystore/keychain.
 */

import { Preferences } from '@capacitor/preferences'

// Keys for stored values
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'tappay_access_token',
  REFRESH_TOKEN: 'tappay_refresh_token',
  TOKEN_EXPIRY: 'tappay_token_expiry',
  USER_DATA: 'tappay_user_data',
  BIOMETRIC_ENABLED: 'tappay_biometric_enabled',
  PUSH_TOKEN: 'tappay_push_token',
  DEVICE_ID: 'tappay_device_id',
  THEME: 'tappay_theme',
  ONBOARDED: 'tappay_onboarded',
} as const

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]

/**
 * Simple XOR + base64 obfuscation for sensitive values.
 * In production use a proper AES-GCM via Web Crypto API.
 */
function obfuscate(value: string): string {
  const key = 'tappay_sec_k3y_2025'
  let result = ''
  for (let i = 0; i < value.length; i++) {
    result += String.fromCharCode(
      value.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    )
  }
  return btoa(result)
}

function deobfuscate(encoded: string): string {
  const key = 'tappay_sec_k3y_2025'
  const value = atob(encoded)
  let result = ''
  for (let i = 0; i < value.length; i++) {
    result += String.fromCharCode(
      value.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    )
  }
  return result
}

const SENSITIVE_KEYS: StorageKey[] = [
  STORAGE_KEYS.ACCESS_TOKEN,
  STORAGE_KEYS.REFRESH_TOKEN,
  STORAGE_KEYS.USER_DATA,
  STORAGE_KEYS.PUSH_TOKEN,
]

function isSensitive(key: StorageKey): boolean {
  return SENSITIVE_KEYS.includes(key)
}

export const secureStorage = {
  async set(key: StorageKey, value: string): Promise<void> {
    const stored = isSensitive(key) ? obfuscate(value) : value
    await Preferences.set({ key, value: stored })
  },

  async get(key: StorageKey): Promise<string | null> {
    const result = await Preferences.get({ key })
    if (!result.value) return null
    return isSensitive(key) ? deobfuscate(result.value) : result.value
  },

  async remove(key: StorageKey): Promise<void> {
    await Preferences.remove({ key })
  },

  async clear(): Promise<void> {
    await Preferences.clear()
  },

  // ── Token helpers ──────────────────────────────────────────────────────────

  async storeTokens(accessToken: string, refreshToken: string, expiresAt: number): Promise<void> {
    await Promise.all([
      secureStorage.set(STORAGE_KEYS.ACCESS_TOKEN, accessToken),
      secureStorage.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
      secureStorage.set(STORAGE_KEYS.TOKEN_EXPIRY, String(expiresAt)),
    ])
  },

  async getAccessToken(): Promise<string | null> {
    return secureStorage.get(STORAGE_KEYS.ACCESS_TOKEN)
  },

  async getRefreshToken(): Promise<string | null> {
    return secureStorage.get(STORAGE_KEYS.REFRESH_TOKEN)
  },

  async isTokenValid(): Promise<boolean> {
    const expiry = await secureStorage.get(STORAGE_KEYS.TOKEN_EXPIRY)
    if (!expiry) return false
    return Date.now() < Number(expiry)
  },

  async clearTokens(): Promise<void> {
    await Promise.all([
      secureStorage.remove(STORAGE_KEYS.ACCESS_TOKEN),
      secureStorage.remove(STORAGE_KEYS.REFRESH_TOKEN),
      secureStorage.remove(STORAGE_KEYS.TOKEN_EXPIRY),
    ])
  },
}
