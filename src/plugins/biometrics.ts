/**
 * Biometrics Plugin Wrapper
 *
 * Wraps native biometric authentication (TouchID / FaceID / Fingerprint).
 *
 * For production install:
 *   yarn add @capacitor-mlkit/barcode-scanning
 *   yarn add capacitor-native-biometric
 *   npx cap sync
 *
 * This file provides a typed interface; the actual native calls are
 * behind feature detection so it works in browser dev mode too.
 */

import { Capacitor } from '@capacitor/core'

export type BiometricType = 'fingerprint' | 'face' | 'iris' | 'none'

export interface BiometricCheckResult {
  available: boolean
  biometryType: BiometricType
  errorMessage?: string
}

export interface BiometricVerifyResult {
  verified: boolean
  errorMessage?: string
}

/**
 * Check if biometrics are available on this device.
 */
export async function checkBiometricAvailability(): Promise<BiometricCheckResult> {
  if (!Capacitor.isNativePlatform()) {
    // In browser/dev mode, simulate unavailable
    return { available: false, biometryType: 'none', errorMessage: 'Not a native platform' }
  }

  try {
    // In production: use capacitor-native-biometric
    // const result = await NativeBiometric.isAvailable()
    // return { available: result.isAvailable, biometryType: result.biometryType }

    // Stub — replace with real plugin call:
    return { available: true, biometryType: 'fingerprint' }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return { available: false, biometryType: 'none', errorMessage: msg }
  }
}

/**
 * Prompt the user for biometric verification.
 */
export async function verifyBiometric(
  reason = 'Verify your identity to continue'
): Promise<BiometricVerifyResult> {
  if (!Capacitor.isNativePlatform()) {
    // In browser dev mode, auto-pass
    console.warn('[Biometrics] Skipping on non-native platform')
    return { verified: true }
  }

  try {
    // In production:
    // await NativeBiometric.verifyIdentity({ reason, title: 'Tappay Security' })
    // return { verified: true }

    // Stub:
    console.log('[Biometrics] verifyBiometric called:', reason)
    return { verified: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Biometric failed'
    return { verified: false, errorMessage: msg }
  }
}
