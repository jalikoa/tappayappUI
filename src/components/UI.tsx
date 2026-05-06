import React from 'react'
import { useNavigate } from 'react-router-dom'
import type { CountryCode } from '../types'
import { COUNTRY_CODES } from '../utils/constants'

// ── BackButton ───────────────────────────────────────────────────────────────

interface BackButtonProps {
  dark?: boolean
  onClick?: () => void
}

export function BackButton({ dark, onClick }: BackButtonProps) {
  const navigate = useNavigate()
  return (
    <button
      className={`back-btn${dark ? ' dark' : ''}`}
      onClick={onClick ?? (() => navigate(-1))}
      aria-label="Go back"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke={dark ? 'white' : 'var(--text)'}
        strokeWidth="2.2" strokeLinecap="round">
        <path d="M15 18l-6-6 6-6"/>
      </svg>
    </button>
  )
}

// ── TopBar ───────────────────────────────────────────────────────────────────

interface TopBarProps {
  title: string
  dark?: boolean
  right?: React.ReactNode
  onBack?: () => void
}

export function TopBar({ title, dark, right, onBack }: TopBarProps) {
  return (
    <div className="top-nav" style={{ paddingTop: 52 }}>
      <BackButton dark={dark} onClick={onBack} />
      <span
        className={`top-nav-title${dark ? ' light' : ''}`}
        style={{ flex: 1, textAlign: 'center', marginLeft: right ? 0 : -38 }}
      >
        {title}
      </span>
      {right ?? <div style={{ width: 38 }} />}
    </div>
  )
}

// ── LoadingButton ─────────────────────────────────────────────────────────────

interface LoadingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean
  variant?: 'primary' | 'outline' | 'ghost' | 'accent'
}

export function LoadingButton({
  loading,
  variant = 'primary',
  children,
  disabled,
  className,
  ...rest
}: LoadingButtonProps) {
  return (
    <button
      className={`btn btn-${variant}${className ? ` ${className}` : ''}`}
      disabled={disabled || loading}
      style={{ opacity: disabled && !loading ? 0.5 : 1 }}
      {...rest}
    >
      {loading ? (
        <span style={{
          width: 20, height: 20, border: '2.5px solid rgba(255,255,255,.4)',
          borderTopColor: '#fff', borderRadius: '50%',
          display: 'inline-block', animation: 'spin .7s linear infinite',
        }} />
      ) : children}
    </button>
  )
}

// ── SuccessScreen ─────────────────────────────────────────────────────────────

interface SuccessScreenProps {
  title: string
  message: string
  primaryLabel?: string
  secondaryLabel?: string
  onPrimary: () => void
  onSecondary?: () => void
}

export function SuccessScreen({
  title, message, primaryLabel = 'Done',
  secondaryLabel, onPrimary, onSecondary,
}: SuccessScreenProps) {
  return (
    <div className="app-shell">
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '0 32px', textAlign: 'center', gap: 20,
      }}>
        <div style={{
          width: 96, height: 96, borderRadius: '50%',
          background: 'linear-gradient(135deg,#1a6b4a,#22c55e)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 12px 40px rgba(34,197,94,.4)',
          animation: 'scaleIn .5s cubic-bezier(.22,1,.36,1)',
        }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none"
            stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </div>
        <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 900, color: 'var(--text)' }}>
          {title}
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.6 }}>
          {message}
        </p>
        <LoadingButton onClick={onPrimary} style={{ width: '100%', marginTop: 12 }}>
          {primaryLabel}
        </LoadingButton>
        {secondaryLabel && onSecondary && (
          <button
            className="btn btn-ghost"
            style={{ width: '100%', height: 44, fontSize: 14, color: 'var(--text-sub)' }}
            onClick={onSecondary}
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  )
}

// ── PhoneInput ────────────────────────────────────────────────────────────────

interface PhoneInputProps {
  value: string
  onChange: (val: string) => void
  country: CountryCode
  onCountrySelect: (c: CountryCode) => void
  showPicker: boolean
  setShowPicker: (v: boolean) => void
  error?: string | null
}

export function PhoneInput({
  value, onChange, country, onCountrySelect,
  showPicker, setShowPicker, error,
}: PhoneInputProps) {
  return (
    <div className="field-group">
      <label className="field-label">Phone Number</label>
      <div style={{ display: 'flex', gap: 0 }}>
        {/* Country picker */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setShowPicker(!showPicker)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              height: 52, padding: '0 12px',
              background: 'var(--primary)',
              borderRadius: 'var(--radius-md) 0 0 var(--radius-md)',
              border: '1.5px solid var(--primary)', cursor: 'pointer',
              fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: '#fff',
              whiteSpace: 'nowrap', minWidth: 80,
            }}
          >
            <span style={{ fontSize: 18 }}>{country.flag}</span>
            <span>{country.code}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>
          {showPicker && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 200,
              background: 'var(--surface)', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)',
              overflow: 'hidden', minWidth: 160,
            }}>
              {COUNTRY_CODES.map((c) => (
                <div
                  key={c.code}
                  onClick={() => { onCountrySelect(c); setShowPicker(false) }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '11px 14px', cursor: 'pointer',
                    fontFamily: 'var(--font-body)', fontSize: 13,
                    borderBottom: '1px solid var(--border-light)',
                    background: country.code === c.code ? 'var(--primary-dim)' : 'transparent',
                    color: 'var(--text)',
                  }}
                >
                  <span style={{ fontSize: 18 }}>{c.flag}</span>
                  <span style={{ flex: 1 }}>{c.name}</span>
                  <span style={{ color: 'var(--text-sub)', fontWeight: 600 }}>{c.code}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Phone input */}
        <input
          type="tel"
          inputMode="numeric"
          className="field-input"
          placeholder="712345678"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
          style={{
            borderRadius: '0 var(--radius-md) var(--radius-md) 0',
            borderLeft: 'none', paddingLeft: 16,
            borderColor: error ? 'var(--red)' : undefined,
          }}
        />
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}

// ── PasswordStrength ──────────────────────────────────────────────────────────

export function PasswordStrength({ password }: { password: string }) {
  if (!password) return null
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  const colors = ['', '#ef4444', '#f97316', '#22c55e', '#16a34a']

  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ display: 'flex', gap: 4 }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{
            flex: 1, height: 4, borderRadius: 99,
            background: i <= score ? colors[score] : 'var(--border)',
            transition: 'background .25s',
          }} />
        ))}
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, color: colors[score], marginTop: 4 }}>
        {labels[score]}
      </div>
    </div>
  )
}
