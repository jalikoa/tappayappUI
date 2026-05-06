/**
 * Payment Service
 *
 * All payment-related API calls.
 * PIN/password is hashed before transmission — never sent plaintext.
 */

import { apiGet, apiPost } from './api.service'
import { hashPassword } from '../utils/hash'
import type {
  SendPayload,
  TopUpPayload,
  Transaction,
  ApiResponse,
  PaginatedResponse,
} from '../types'

// ── Send Money ──────────────────────────────────────────────────────────────

export async function sendMoney(
  payload: SendPayload,
  pin: string
): Promise<ApiResponse<{ transactionId: string; reference: string }>> {
  const body = {
    toPhone: payload.toPhone,
    amount: payload.amount,
    note: payload.note ?? '',
    // PIN is hashed — never sent plaintext
    pinHash: await hashPassword(pin),
  }
  return apiPost<{ transactionId: string; reference: string }>('/payments/send', body)
}

// ── Top Up ──────────────────────────────────────────────────────────────────

export async function topUp(
  payload: TopUpPayload
): Promise<ApiResponse<{ transactionId: string }>> {
  return apiPost<{ transactionId: string }>('/payments/topup', payload)
}

// ── Pay via QR ──────────────────────────────────────────────────────────────

export async function payViaQR(
  qrData: string,
  amount: number,
  pin: string
): Promise<ApiResponse<{ transactionId: string; merchantName: string }>> {
  return apiPost<{ transactionId: string; merchantName: string }>('/payments/qr', {
    qrData,
    amount,
    pinHash: await hashPassword(pin),
  })
}

// ── Transaction History ─────────────────────────────────────────────────────

export async function getTransactions(
  page = 1,
  perPage = 20,
  filter?: 'debit' | 'credit'
): Promise<PaginatedResponse<Transaction>> {
  return apiGet<Transaction[]>('/payments/transactions', {
    page,
    perPage,
    ...(filter ? { filter } : {}),
  }) as Promise<PaginatedResponse<Transaction>>
}

// ── Balance ─────────────────────────────────────────────────────────────────

export async function getBalance(): Promise<ApiResponse<{ balance: number; currency: string }>> {
  return apiGet<{ balance: number; currency: string }>('/wallet/balance')
}

// ── Contacts (for send) ─────────────────────────────────────────────────────

export async function getContacts(): Promise<ApiResponse<{ name: string; phone: string }[]>> {
  return apiGet<{ name: string; phone: string }[]>('/wallet/contacts')
}
