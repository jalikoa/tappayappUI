/**
 * useBackButton
 *
 * Handles Android hardware back button via Capacitor App plugin.
 * Pass a handler; if omitted, the app exits (home screen behaviour).
 */

import { useEffect } from 'react'
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'

export function useBackButton(handler?: () => void): void {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    const listener = App.addListener('backButton', ({ canGoBack }) => {
      if (handler) {
        handler()
      } else if (canGoBack) {
        window.history.back()
      } else {
        App.exitApp()
      }
    })

    return () => {
      listener.then((l) => l.remove())
    }
  }, [handler])
}
