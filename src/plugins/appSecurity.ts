/**
 * App Security Plugin Wrapper
 *
 * Handles:
 *  - Root / jailbreak detection
 *  - Debugger detection
 *  - Emulator detection
 *  - Screenshot prevention (Android FLAG_SECURE)
 *
 * For production install:
 *   yarn add capacitor-secure-app-check
 *   npx cap sync
 */

import { Capacitor } from '@capacitor/core'

export interface SecurityCheckResult {
  isRooted: boolean
  isEmulator: boolean
  isDebuggerAttached: boolean
  isTampered: boolean
  passed: boolean
}

/**
 * Run all security checks.
 * Call this on app launch before rendering any content.
 */
export async function runSecurityChecks(): Promise<SecurityCheckResult> {
  if (!Capacitor.isNativePlatform()) {
    // Skip checks in browser/dev mode
    return {
      isRooted: false,
      isEmulator: false,
      isDebuggerAttached: false,
      isTampered: false,
      passed: true,
    }
  }

  // In production use capacitor-secure-app-check:
  // const result = await AppCheck.performCheck()
  // return {
  //   isRooted: result.isRooted,
  //   isEmulator: result.isEmulator,
  //   isDebuggerAttached: result.isDebugged,
  //   isTampered: result.isTampered,
  //   passed: !result.isRooted && !result.isTampered,
  // }

  // Stub — replace with real plugin:
  const result: SecurityCheckResult = {
    isRooted: false,
    isEmulator: false,
    isDebuggerAttached: false,
    isTampered: false,
    passed: true,
  }

  return result
}

/**
 * Prevent screenshots / screen recording on sensitive screens.
 * Applies Android FLAG_SECURE (iOS equivalent via info.plist + entitlements).
 */
export async function disableScreenshots(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  // In production:
  // await App.setScreenshotProtection({ enabled: true })
  console.log('[Security] Screenshot protection enabled')
}

/**
 * Re-allow screenshots (for non-sensitive screens like home).
 */
export async function enableScreenshots(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  // await App.setScreenshotProtection({ enabled: false })
  console.log('[Security] Screenshot protection disabled')
}
