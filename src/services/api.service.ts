/**
 * API Service
 *
 * Axios instance with:
 *  - JWT Bearer token injection
 *  - Automatic token refresh on 401 (skipped for auth routes)
 *  - Accurate server error message extraction
 *  - Retry only for true network failures (not 4xx/5xx)
 *  - Certificate pinning pattern (native layer)
 */

import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { secureStorage } from '../plugins/secureStorage'
import type { ApiResponse, ApiError } from '../types'

// ── Config ──────────────────────────────────────────────────────────────────

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'https://api.tappay.app/v1'
const TIMEOUT_MS = 15_000
const MAX_RETRIES = 2

/**
 * Routes that should NEVER trigger the token-refresh flow.
 * A 401 on these means "wrong credentials" — not "token expired".
 */
const AUTH_ROUTES = ['/auth/login', '/auth/signup', '/auth/refresh', '/auth/otp']

function isAuthRoute(url: string | undefined): boolean {
  if (!url) return false
  return AUTH_ROUTES.some((route) => url.includes(route))
}

// ── Create instance ──────────────────────────────────────────────────────────

export const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-App-Version': '1.0.0',
    'X-Platform': 'android',
  },
  // Certificate pinning is enforced at the native layer:
  // android/app/src/main/res/xml/network_security_config.xml
})

// ── Request interceptor — inject access token ────────────────────────────────

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Don't attach a token to auth routes (they don't need it)
    if (!isAuthRoute(config.url)) {
      const token = await secureStorage.getAccessToken()
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => Promise.reject(normaliseError(error))
)

// ── Response interceptor — handle 401 & refresh ──────────────────────────────

let isRefreshing = false
let failedQueue: Array<{
  resolve: (value: string) => void
  reject: (error: unknown) => void
}> = []

function processQueue(error: unknown, token: string | null): void {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(token!)
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    const status: number = error.response?.status ?? 0
    const requestUrl: string = originalRequest?.url ?? ''

    // ── FIX 1: Skip token refresh for auth routes ──────────────────────────
    // A 401 on /auth/login means "wrong credentials", not "token expired".
    // Pass the real server error straight through.
    if (status === 401 && isAuthRoute(requestUrl)) {
      return Promise.reject(normaliseError(error))
    }

    // ── Token refresh flow (non-auth routes only) ──────────────────────────
    if (status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers['Authorization'] = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshToken = await secureStorage.getRefreshToken()
        if (!refreshToken) throw new Error('Session expired. Please log in again.')

        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken })
        const { accessToken, refreshToken: newRefresh, expiresAt } = data

        await secureStorage.storeTokens(accessToken, newRefresh, expiresAt)
        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`
        processQueue(null, accessToken)

        originalRequest.headers['Authorization'] = `Bearer ${accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        await secureStorage.clearTokens()
        window.dispatchEvent(new CustomEvent('tappay:session-expired'))
        return Promise.reject(normaliseError(refreshError))
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(normaliseError(error))
  }
)

// ── Error normalisation ──────────────────────────────────────────────────────

/**
 * Extracts a human-readable error from any shape of server response.
 *
 * Handles your NestJS error shape:
 *   { statusCode, message, timestamp, path }
 * as well as generic shapes:
 *   { error: "Unauthorised" }  /  { errors: ["field is required"] }
 */
function normaliseError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined
    const httpStatus = error.response?.status ?? 0

    // Extract message — prefer server's "message" field, then array, then fallback
    let message: string
    if (typeof data?.message === 'string' && data.message.length > 0) {
      message = data.message
    } else if (Array.isArray(data?.message) && (data.message as string[]).length > 0) {
      // NestJS class-validator returns message as string[]
      message = (data.message as string[]).join(', ')
    } else if (typeof data?.error === 'string') {
      message = data.error
    } else if (httpStatus === 0 || !error.response) {
      // No response at all — true network failure
      message = 'Unable to reach the server. Check your connection and try again.'
    } else {
      message = error.message ?? 'Something went wrong. Please try again.'
    }

    return {
      message,
      statusCode: httpStatus,
      field: typeof data?.field === 'string' ? data.field : undefined,
    }
  }

  if (error instanceof Error) {
    return { message: error.message, statusCode: 0 }
  }

  return { message: 'An unexpected error occurred.', statusCode: 0 }
}

// ── Generic request helpers ──────────────────────────────────────────────────

async function request<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
  let attempt = 0

  while (attempt <= MAX_RETRIES) {
    try {
      const response = await api(config)
      return response.data as ApiResponse<T>
    } catch (err: unknown) {
      const apiErr = err as ApiError

      // ── FIX 2: Only retry true network failures (statusCode 0) ─────────
      // Never retry 4xx or 5xx — those are definitive server responses.
      const isNetworkFailure = apiErr.statusCode === 0
      const canRetry = isNetworkFailure && attempt < MAX_RETRIES

      if (canRetry) {
        attempt++
        await delay(500 * attempt) // back-off: 500ms, 1000ms
        continue
      }

      throw err
    }
  }

  throw {
    message: 'Unable to reach the server after several attempts. Please try again.',
    statusCode: 0,
  } satisfies ApiError
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms))
}

export const apiGet = <T>(url: string, params?: Record<string, unknown>) =>
  request<T>({ method: 'GET', url, params })

export const apiPost = <T>(url: string, data?: unknown) =>
  request<T>({ method: 'POST', url, data })

export const apiPut = <T>(url: string, data?: unknown) =>
  request<T>({ method: 'PUT', url, data })

export const apiDelete = <T>(url: string) =>
  request<T>({ method: 'DELETE', url })