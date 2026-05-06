import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { resetPassword } from '../services/auth.service'
import { useBackButton } from '../hooks/useBackButton'
import { LoadingButton, BackButton, PasswordStrength } from '../components/UI'
import { validation } from '../utils/validation'
import { ROUTES } from '../utils/constants'
import { disableScreenshots } from '../plugins/appSecurity'
import { useEffect } from 'react'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [showCf, setShowCf] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  const phone = sessionStorage.getItem('tappay_otp_phone') ?? ''
  const otpToken = sessionStorage.getItem('tappay_otp_token') ?? ''

  useEffect(() => { disableScreenshots() }, [])
  useBackButton(() => navigate(-1))

  const handleReset = async () => {
    const e: Record<string, string> = {}
    const pwErr = validation.password(password)
    const cfErr = validation.confirmPassword(password, confirm)
    if (pwErr) e.password = pwErr
    if (cfErr) e.confirm = cfErr
    setErrors(e)
    if (Object.keys(e).length) return

    setLoading(true)
    setApiError('')
    try {
      const res = await resetPassword(phone, password, otpToken)
      if (res.success) {
        sessionStorage.clear()
        navigate(ROUTES.LOGIN, { replace: true })
      } else {
        setApiError(res.message ?? 'Failed to reset password.')
      }
    } catch {
      setApiError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: '0 24px' }}>
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
          <BackButton />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: 'var(--text)' }}>
            Reset Password
          </span>
        </div>

        <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 900, color: 'var(--text)', marginBottom: 8 }}>
          Create New Password
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.6, marginBottom: 32 }}>
          Your new password must be at least 8 characters and different from your previous one.
        </p>

        {/* New password */}
        <div className="field-group" style={{ marginBottom: 16 }}>
          <label className="field-label">New Password</label>
          <div className="field-wrap">
            <span className="f-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </span>
            <input
              type={showPw ? 'text' : 'password'}
              className="field-input" placeholder="Min 8 characters"
              value={password} onChange={(e) => setPassword(e.target.value)}
              style={{ borderColor: errors.password ? 'var(--red)' : undefined }}
            />
            <button className="f-icon-right" type="button" onClick={() => setShowPw((p) => !p)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {showPw
                  ? <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
                  : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                }
              </svg>
            </button>
          </div>
          <PasswordStrength password={password} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        {/* Confirm password */}
        <div className="field-group" style={{ marginBottom: 32 }}>
          <label className="field-label">Confirm New Password</label>
          <div className="field-wrap">
            <span className="f-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </span>
            <input
              type={showCf ? 'text' : 'password'}
              className="field-input" placeholder="Repeat new password"
              value={confirm} onChange={(e) => setConfirm(e.target.value)}
              style={{ borderColor: errors.confirm ? 'var(--red)' : undefined }}
            />
            <button className="f-icon-right" type="button" onClick={() => setShowCf((p) => !p)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {showCf
                  ? <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
                  : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                }
              </svg>
            </button>
          </div>
          {errors.confirm && <span className="field-error">{errors.confirm}</span>}
        </div>

        {apiError && (
          <div style={{ background: 'var(--red-dim)', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--red)', margin: 0 }}>{apiError}</p>
          </div>
        )}

        <LoadingButton loading={loading} disabled={!password || !confirm} onClick={handleReset} style={{ marginBottom: 48 }}>
          Reset Password
        </LoadingButton>
      </div>
    </div>
  )
}
