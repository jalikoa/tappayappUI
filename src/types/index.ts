// ─── Auth Types ──────────────────────────────────────────────────────────────

export interface CountryCode {
  flag: string
  code: string
  name: string
}

export interface LoginCredentials {
  phone: string
  password: string
  countryCode: string
}

export interface SignupPayload {
  name: string
  phone: string
  password: string
  countryCode: string
}

export interface OTPPayload {
  phone: string
  otp: string
  purpose: OTPPurpose
}

export type OTPPurpose = 'signup' | 'login' | 'forgot' | 'payment'

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresAt: number // unix timestamp
}

export interface AuthUser {
  id: string
  name: string
  phone: string
  avatarInitial: string
  walletId: string
  balance: number
  currency: string
  isVerified: boolean
  biometricEnabled: boolean
  twoFAEnabled: boolean
}

export interface AuthState {
  user: AuthUser | null
  tokens: AuthTokens | null
  isAuthenticated: boolean
  isLoading: boolean
}

// ─── Payment Types ────────────────────────────────────────────────────────────

export type TransactionType = 'debit' | 'credit'
export type TransactionStatus = 'pending' | 'completed' | 'failed'

export interface Transaction {
  id: number | string
  name: string
  category: string
  date: string
  time: string
  amount: number
  icon: string
  type: TransactionType
  status: TransactionStatus
  reference?: string
}

export interface PaymentSummary {
  merchantName: string
  merchantDate: string
  amount: string
  fee: string
  total: string
  icon: string
  reference?: string
}

export interface SendPayload {
  toPhone: string
  amount: number
  note?: string
  pin?: string // hashed
}

export interface TopUpPayload {
  provider: string
  phone: string
  amount: number
}

export interface Contact {
  name: string
  phone: string
  avatar: string
  avatarColor: string
}

// ─── User Types ───────────────────────────────────────────────────────────────

export interface ProfileUpdatePayload {
  name?: string
  email?: string
  avatarUrl?: string
}

export interface SecuritySettings {
  biometricEnabled: boolean
  twoFAEnabled: boolean
  screenshotDisabled: boolean
  loginNotifications: boolean
}

// ─── API Types ────────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  error?: string
  statusCode: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number
  page: number
  perPage: number
}

export type ApiError = {
  message: string
  statusCode: number
  field?: string
}
