import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { verifyOTP, resendOTP } from '../services/auth.service'
import { useAuthContext } from '../context/AuthContext'
import { useOTP } from '../hooks/useOTP'
import { useBackButton } from '../hooks/useBackButton'
import { disableScreenshots } from '../plugins/appSecurity'
import { LoadingButton, BackButton } from '../components/UI'
import { format } from '../utils/format'
import { ROUTES } from '../utils/constants'
import type { OTPPurpose } from '../types'
import { useEffect } from 'react'

export default function OTPPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthContext()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const phone = sessionStorage.getItem('tappay_otp_phone') ?? '+254 7** *** ***'
  const purpose = (sessionStorage.getItem('tappay_otp_purpose') ?? 'signup') as OTPPurpose

  // Disable screenshots on OTP screen (sensitive)
  useEffect(() => {
    disableScreenshots()
  }, [])

  useBackButton(() => navigate(-1))

  const handleComplete = useCallback(
    async (code: string) => {
      setLoading(true)
      try {
        const res = await verifyOTP({ phone, otp: code, purpose })
        if (res.success) {
          setSuccess(true)
          setTimeout(() => {
            if (purpose === 'forgot') navigate(ROUTES.RESET_PASSWORD, { replace: true })
            else {
              if (res.data) setUser(res.data.user)
              navigate(ROUTES.HOME, { replace: true })
            }
          }, 1200)
        } else {
          otp.setError(res.message ?? 'Invalid OTP. Please try again.')
          otp.resetOtp()
        }
      } catch {
        otp.setError('Verification failed. Please try again.')
        otp.resetOtp()
      } finally {
        setLoading(false)
      }
    },
    [phone, purpose, navigate, setUser] // eslint-disable-line react-hooks/exhaustive-deps
  )

  const otp = useOTP(handleComplete)

  const handleResend = async () => {
    if (otp.countdown > 0) return
    await resendOTP(phone, purpose)
    otp.resetCountdown()
  }

  const purposeLabel: Record<OTPPurpose, string> = {
    signup: 'verify your account',
    login: 'confirm your identity',
    forgot: 'reset your password',
    payment: 'authorise payment',
  }

  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: '0 24px' }}>
        {/* Header */}
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 12 }}>
          <BackButton />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: 'var(--text)' }}>
            Verify OTP
          </span>
        </div>

        {/* Icon */}
        <div style={{ display: 'flex', justifyContent: 'center', margin: '40px 0 32px' }}>
          <div style={{
            width: 96, height: 96, borderRadius: 28,
            background: success
              ? 'linear-gradient(135deg,#1a6b4a,#22c55e)'
              : 'var(--primary-dim)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background .4s',
            boxShadow: success ? '0 12px 40px rgba(34,197,94,.4)' : 'none',
          }}>
            {success ? (
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            ) : (
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2A19.79 19.79 0 013 7.18 2 2 0 015 5h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L9.91 12a16 16 0 006.08 6.08l.27-.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 20z"/>
              </svg>
            )}
          </div>
        </div>

        {/* Title */}
        <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 900, color: 'var(--text)', marginBottom: 8 }}>
          {success ? 'Verified!' : 'Enter Verification Code'}
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.6, marginBottom: 36 }}>
          We sent a 6-digit code to {format.phone(phone)} to {purposeLabel[purpose]}.
        </p>

        {/* OTP inputs */}
        {!success && (
          <>
            <div
              style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 8 }}
              onPaste={otp.handlePaste}
            >
              {otp.otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => { otp.inputRefs.current[idx] = el }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => otp.handleChange(idx, e.target.value)}
                  onKeyDown={(e) => otp.handleKeyDown(idx, e)}
                  style={{
                    width: 48, height: 56,
                    textAlign: 'center',
                    fontFamily: 'var(--font-head)',
                    fontSize: 22, fontWeight: 800,
                    borderRadius: 14,
                    border: `2px solid ${otp.error ? 'var(--red)' : digit ? 'var(--primary)' : 'var(--border)'}`,
                    background: digit ? 'var(--primary-dim)' : 'var(--card)',
                    color: 'var(--text)',
                    outline: 'none',
                    transition: 'border-color .15s, background .15s',
                    caretColor: 'var(--primary)',
                  }}
                />
              ))}
            </div>

            {otp.error && (
              <p style={{ textAlign: 'center', color: 'var(--red)', fontSize: 13, fontFamily: 'var(--font-body)', marginBottom: 8 }}>
                {otp.error}
              </p>
            )}

            {/* Loading spinner while verifying */}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'center', margin: '16px 0' }}>
                <div style={{ width: 28, height: 28, border: '3px solid var(--primary-dim)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
              </div>
            )}

            {/* Resend */}
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              {otp.countdown > 0 ? (
                <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-sub)' }}>
                  Resend code in{' '}
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {format.countdown(otp.countdown)}
                  </span>
                </p>
              ) : (
                <button
                  style={{ background: 'none', border: 'none', fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--primary)', cursor: 'pointer' }}
                  onClick={handleResend}
                >
                  Resend Code
                </button>
              )}
            </div>

            {/* Manual verify button */}
            <LoadingButton
              loading={loading}
              disabled={!otp.isComplete}
              onClick={() => handleComplete(otp.otp.join(''))}
              style={{ marginTop: 32 }}
            >
              Verify
            </LoadingButton>
          </>
        )}
      </div>
    </div>
  )
}
