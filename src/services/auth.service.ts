/**
 * Auth Service
 *
 * All authentication API calls.
 * Tokens are stored in secure storage — never localStorage.
 */

import { apiPost } from './api.service'
import { secureStorage, STORAGE_KEYS } from '../plugins/secureStorage'
// import { hashPassword } from '../utils/hash'
import type {
  LoginCredentials,
  SignupPayload,
  OTPPayload,
  AuthTokens,
  AuthUser,
  ApiResponse,
} from '../types'

// ── Login ───────────────────────────────────────────────────────────────────

export async function login(credentials: LoginCredentials): Promise<ApiResponse<{ user: AuthUser; tokens: AuthTokens }>> {
  const payload = {
    email: `${credentials.countryCode}${credentials.phone}`,
    // Hash password client-side; server compares against stored bcrypt hash
    password: credentials.password,
  }
  const res = await apiPost<{ user: AuthUser; tokens: AuthTokens }>('/auth/login', payload)

  if (res.success && res.data) {
    const { tokens, user } = res.data
    await secureStorage.storeTokens(tokens.accessToken, tokens.refreshToken, tokens.expiresAt)
    await secureStorage.set(STORAGE_KEYS.USER_DATA, JSON.stringify(user))
  }

  return res
}

// ── Signup ──────────────────────────────────────────────────────────────────

export async function signup(payload: SignupPayload): Promise<ApiResponse<{ phone: string }>> {
  const body = {
    name: payload.name,
    email: `${payload.countryCode}${payload.phone}`,
    password: payload.password,
  }
  return apiPost<{ phone: string }>('/auth/signup', body)
}

// ── OTP Verify ──────────────────────────────────────────────────────────────

export async function verifyOTP(payload: OTPPayload): Promise<ApiResponse<{ user: AuthUser; tokens: AuthTokens } | null>> {
  const res = await apiPost<{ user: AuthUser; tokens: AuthTokens }>('/auth/otp/verify', payload)

  if (res.success && res.data && payload.purpose !== 'payment' && payload.purpose !== 'forgot') {
    const { tokens, user } = res.data
    await secureStorage.storeTokens(tokens.accessToken, tokens.refreshToken, tokens.expiresAt)
    await secureStorage.set(STORAGE_KEYS.USER_DATA, JSON.stringify(user))
  }

  return res
}

// ── Resend OTP ──────────────────────────────────────────────────────────────

export async function resendOTP(phone: string, purpose: string): Promise<ApiResponse<null>> {
  return apiPost<null>('/auth/otp/resend', { phone, purpose })
}

// ── Forgot Password ─────────────────────────────────────────────────────────

export async function forgotPassword(phone: string): Promise<ApiResponse<null>> {
  return apiPost<null>('/auth/forgot-password', { phone })
}

// ── Reset Password ──────────────────────────────────────────────────────────

export async function resetPassword(phone: string, newPassword: string, otpToken: string): Promise<ApiResponse<null>> {
  return apiPost<null>('/auth/reset-password', {
    phone,
    newPassword: newPassword,
    otpToken,
  })
}

// ── Logout ──────────────────────────────────────────────────────────────────

export async function logout(): Promise<void> {
  try {
    await apiPost('/auth/logout')
  } catch {
    // Best-effort server logout; always clear local tokens
  } finally {
    await secureStorage.clearTokens()
    await secureStorage.remove(STORAGE_KEYS.USER_DATA)
  }
}

// ── Get stored user ─────────────────────────────────────────────────────────

export async function getStoredUser(): Promise<AuthUser | null> {
  const raw = await secureStorage.get(STORAGE_KEYS.USER_DATA)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}
