import type { CountryCode } from '../types'

export const COUNTRY_CODES: CountryCode[] = [
  { flag: '🇱🇰', code: '+94', name: 'LK' },
  { flag: '🇮🇳', code: '+91', name: 'IN' },
  { flag: '🇰🇪', code: '+254', name: 'KE' },
  { flag: '🇺🇸', code: '+1', name: 'US' },
  { flag: '🇬🇧', code: '+44', name: 'GB' },
]

export const QUICK_AMOUNTS = [100, 500, 1000, 2500, 5000, 10000]
export const TOPUP_AMOUNTS = [50, 100, 200, 500, 1000, 2000]
export const OTP_LENGTH = 6
export const OTP_RESEND_COOLDOWN = 60

export const TOPUP_PROVIDERS = [
  { name: 'Dialog',  logo: '📡', color: '#ef4444' },
  { name: 'Mobitel', logo: '📶', color: '#1a6b4a' },
  { name: 'Airtel',  logo: '🔴', color: '#ef4444' },
  { name: 'Hutch',   logo: '📱', color: '#f59e0b' },
]

export const ROUTES = {
  SPLASH: '/',
  ONBOARDING: '/onboarding',
  LOGIN: '/login',
  SIGNUP: '/signup',
  OTP: '/otp',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  HOME: '/home',
  HISTORY: '/history',
  STATS: '/stats',
  QR_SCAN: '/qr-scan',
  PAYMENT: '/payment',
  SEND: '/send',
  RECEIVE: '/receive',
  TOPUP: '/topup',
  PROFILE: '/profile',
  NOTIFICATIONS: '/notifications',
  SETTINGS: '/settings',
} as const
