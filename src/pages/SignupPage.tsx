import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signup } from '../services/auth.service'
import { useBackButton } from '../hooks/useBackButton'
import { PhoneInput, LoadingButton, PasswordStrength, BackButton } from '../components/UI'
import { validation } from '../utils/validation'
import { COUNTRY_CODES, ROUTES } from '../utils/constants'
import type { CountryCode } from '../types'

export default function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [showCf, setShowCf] = useState(false)
  const [country, setCountry] = useState<CountryCode>(COUNTRY_CODES[0])
  const [showPicker, setShowPicker] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  useBackButton(() => navigate(-1))

  const validate = () => {
    const e: Record<string, string> = {}
    const nameErr = validation.name(name)
    const phoneErr = validation.phone(phone)
    const pwErr = validation.password(password)
    const cfErr = validation.confirmPassword(password, confirm)
    if (nameErr) e.name = nameErr
    if (phoneErr) e.phone = phoneErr
    if (pwErr) e.password = pwErr
    if (cfErr) e.confirm = cfErr
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSignup = async () => {
    setApiError('')
    if (!validate()) return
    setLoading(true)
    try {
      const res = await signup({ name, phone, password, countryCode: country.code })
      if (res.success) {
        // Store phone for OTP page
        sessionStorage.setItem('tappay_otp_phone', `${country.code}${phone}`)
        sessionStorage.setItem('tappay_otp_purpose', 'signup')
        navigate(ROUTES.OTP)
      } else {
        setApiError(res.message ?? 'Signup failed. Please try again.')
      }
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const EyeIcon = ({ show }: { show: boolean }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {show
        ? <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
        : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
      }
    </svg>
  )

  return (
    <div className="app-shell" onClick={() => setShowPicker(false)}>
      <div className="screen-scroll" style={{ padding: '0 24px' }}>
        {/* Header */}
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <BackButton />
          <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 900, color: 'var(--text)' }}>Create Account</h1>
        </div>

        {/* Name */}
        <div className="field-group" style={{ marginBottom: 16 }}>
          <label className="field-label">Full Name</label>
          <div className="field-wrap">
            <span className="f-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </span>
            <input
              type="text" className="field-input" placeholder="John Doe"
              value={name} onChange={(e) => setName(e.target.value)}
              style={{ borderColor: errors.name ? 'var(--red)' : undefined }}
            />
          </div>
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        {/* Phone */}
        <div style={{ marginBottom: 16 }} onClick={(e) => e.stopPropagation()}>
          <PhoneInput
            value={phone} onChange={setPhone} country={country}
            onCountrySelect={setCountry} showPicker={showPicker}
            setShowPicker={setShowPicker} error={errors.phone}
          />
        </div>

        {/* Password */}
        <div className="field-group" style={{ marginBottom: 16 }}>
          <label className="field-label">Password</label>
          <div className="field-wrap">
            <span className="f-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </span>
            <input type={showPw ? 'text' : 'password'} className="field-input" placeholder="Min 8 characters"
              value={password} onChange={(e) => setPassword(e.target.value)}
              style={{ borderColor: errors.password ? 'var(--red)' : undefined }}
            />
            <button className="f-icon-right" type="button" onClick={() => setShowPw((p) => !p)}>
              <EyeIcon show={showPw} />
            </button>
          </div>
          <PasswordStrength password={password} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        {/* Confirm password */}
        <div className="field-group" style={{ marginBottom: 24 }}>
          <label className="field-label">Confirm Password</label>
          <div className="field-wrap">
            <span className="f-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </span>
            <input type={showCf ? 'text' : 'password'} className="field-input" placeholder="Repeat password"
              value={confirm} onChange={(e) => setConfirm(e.target.value)}
              style={{ borderColor: errors.confirm ? 'var(--red)' : undefined }}
            />
            <button className="f-icon-right" type="button" onClick={() => setShowCf((p) => !p)}>
              <EyeIcon show={showCf} />
            </button>
          </div>
          {errors.confirm && <span className="field-error">{errors.confirm}</span>}
        </div>

        {apiError && (
          <div style={{ background: 'var(--red-dim)', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--red)', margin: 0 }}>{apiError}</p>
          </div>
        )}

        <LoadingButton loading={loading} onClick={handleSignup} style={{ marginBottom: 20 }}>
          Create Account
        </LoadingButton>

        <p style={{ textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-sub)', marginBottom: 40 }}>
          Already have an account?{' '}
          <button
            style={{ background: 'none', border: 'none', fontWeight: 700, color: 'var(--primary)', cursor: 'pointer', padding: 0 }}
            onClick={() => navigate(ROUTES.LOGIN)}
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  )
}
