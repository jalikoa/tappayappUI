import React from 'react'
import ReactDOM from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { SplashScreen } from '@capacitor/splash-screen'
import { registerPushNotifications, setupPushListeners } from './plugins/pushNotifications'
import App from './App'

async function initCapacitor() {
  if (!Capacitor.isNativePlatform()) return

  // Configure status bar
  try {
    await StatusBar.setStyle({ style: Style.Dark })
    await StatusBar.setBackgroundColor({ color: '#1a6b4a' })
  } catch { /* non-critical */ }

  // Register push notifications and store token securely
  await registerPushNotifications()

  // Set up push listeners
  setupPushListeners((data) => {
    // Dispatch a custom event so any part of the app can react
    window.dispatchEvent(new CustomEvent('tappay:push', { detail: data }))
  })

  // Hide splash screen after React is mounted
  await SplashScreen.hide()
}

// Mount React first, then init Capacitor
const root = ReactDOM.createRoot(document.getElementById('root')!)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

initCapacitor()
