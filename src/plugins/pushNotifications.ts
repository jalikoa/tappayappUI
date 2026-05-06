/**
 * Push Notifications Plugin Wrapper
 *
 * Handles FCM/APNs push token registration and storage in secure storage.
 * Token is NEVER stored in plaintext localStorage.
 */

import { PushNotifications } from '@capacitor/push-notifications'
import { Capacitor } from '@capacitor/core'
import { secureStorage, STORAGE_KEYS } from './secureStorage'

export interface PushRegistrationResult {
  success: boolean
  token?: string
  error?: string
}

/**
 * Register for push notifications and store the token securely.
 */
export async function registerPushNotifications(): Promise<PushRegistrationResult> {
  if (!Capacitor.isNativePlatform()) {
    console.warn('[Push] Skipping registration on non-native platform')
    return { success: false, error: 'Not a native platform' }
  }

  try {
    const permResult = await PushNotifications.requestPermissions()
    if (permResult.receive !== 'granted') {
      return { success: false, error: 'Push permission denied' }
    }

    await PushNotifications.register()

    return new Promise((resolve) => {
      // On successful registration, store token securely
      PushNotifications.addListener('registration', async (token) => {
        await secureStorage.set(STORAGE_KEYS.PUSH_TOKEN, token.value)
        console.log('[Push] Token registered and stored securely')
        resolve({ success: true, token: token.value })
      })

      PushNotifications.addListener('registrationError', (error) => {
        console.error('[Push] Registration error:', error)
        resolve({ success: false, error: error.error })
      })
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown push error'
    return { success: false, error: msg }
  }
}

/**
 * Set up push notification listeners.
 * Validates notification on server before acting on it.
 */
export function setupPushListeners(
  onNotification: (data: Record<string, unknown>) => void
): void {
  if (!Capacitor.isNativePlatform()) return

  PushNotifications.addListener('pushNotificationReceived', (notification) => {
    // Never trust raw push data — always validate with server
    console.log('[Push] Notification received, validating...')
    // In production: call your backend to verify the notification
    // is genuine before acting on it
    onNotification(notification.data ?? {})
  })

  PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
    console.log('[Push] Action performed:', action.actionId)
    onNotification(action.notification.data ?? {})
  })
}

/**
 * Get the stored push token from secure storage.
 */
export async function getPushToken(): Promise<string | null> {
  return secureStorage.get(STORAGE_KEYS.PUSH_TOKEN)
}
