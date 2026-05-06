import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { forgotPassword } from '../services/auth.service'
import { useBackButton } from '../hooks/useBackButton'
import { PhoneInput, LoadingButton, BackButton } from '../components/UI'
import { validation } from '../utils/validation'
import { COUNTRY_CODES, ROUTES } from '../utils/constants'
import type { CountryCode } from '../types'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState<CountryCode>(COUNTRY_CODES[0])
  const [showPicker, setShowPicker] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  useBackButton(() => navigate(-1))

  const handleSend = async () => {
    const err = validation.phone(phone)
    if (err) { setError(err); return }
    setError('')
    setLoading(true)
    try {
      await forgotPassword(`${country.code}${phone}`)
      sessionStorage.setItem('tappay_otp_phone', `${country.code}${phone}`)
      sessionStorage.setItem('tappay_otp_purpose', 'forgot')
      setSent(true)
    } catch {
      setError('Could not send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell" onClick={() => setShowPicker(false)}>
      <div className="screen-scroll" style={{ padding: '0 24px' }}>
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 12 }}>
          <BackButton />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: 'var(--text)' }}>
            Forgot Password
          </span>
        </div>

        {/* Icon */}
        <div style={{ display: 'flex', justifyContent: 'center', margin: '48px 0 32px' }}>
          <div style={{ width: 100, height: 100, borderRadius: 30, background: 'var(--primary-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="54" height="54" viewBox="0 0 54 54" fill="none">
              <rect x="10" y="24" width="34" height="24" rx="5" fill="var(--primary)" fillOpacity=".2" stroke="var(--primary)" strokeWidth="2"/>
              <path d="M18 24V18a9 9 0 0118 0v6" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="27" cy="36" r="4" fill="var(--primary)"/>
              <rect x="25.5" y="36" width="3" height="4" rx="1.5" fill="white"/>
            </svg>
          </div>
        </div>

        {!sent ? (
          <>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 900, color: 'var(--text)', marginBottom: 10 }}>
              Forgot Password?
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.6, marginBottom: 32 }}>
              Enter your registered phone number and we'll send you a verification code.
            </p>
            <div onClick={(e) => e.stopPropagation()} style={{ marginBottom: 24 }}>
              <PhoneInput
                value={phone} onChange={setPhone} country={country}
                onCountrySelect={setCountry} showPicker={showPicker}
                setShowPicker={setShowPicker} error={error}
              />
            </div>
            <LoadingButton loading={loading} disabled={!phone || phone.length < 7} onClick={handleSend}>
              Send Verification Code
            </LoadingButton>
          </>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 900, color: 'var(--text)', marginBottom: 10 }}>
              Code Sent!
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.6, marginBottom: 32 }}>
              Check your SMS for the verification code.
            </p>
            <button className="btn btn-primary" onClick={() => navigate(ROUTES.OTP)}>
              Enter Code
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
