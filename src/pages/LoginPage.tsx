import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../services/auth.service'
import { useAuthContext } from '../context/AuthContext'
import { useBackButton } from '../hooks/useBackButton'
import { useBiometrics } from '../hooks/useBiometrics'
import { PhoneInput, LoadingButton } from '../components/UI'
import { validation } from '../utils/validation'
import { COUNTRY_CODES, ROUTES } from '../utils/constants'
import type { CountryCode } from '../types'
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthContext()
  const { available: bioAvailable, verify: biometricVerify } = useBiometrics()

  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [country, setCountry] = useState<CountryCode>(COUNTRY_CODES[0])
  const [showPicker, setShowPicker] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  useBackButton(() => {
    if (Capacitor.isNativePlatform()) App.exitApp()
  })

  const validate = () => {
    const e: Record<string, string> = {}
    const phoneErr = validation.phone(phone)
    const pwErr = validation.password(password)
    if (phoneErr) e.phone = phoneErr
    if (pwErr) e.password = pwErr
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleLogin = async () => {
    setApiError('')
    if (!validate()) return
    setLoading(true)
    try {
      const res = await login({ phone, password, countryCode: country.code })
      if (res.data) {
        setUser(res.data.user)
        navigate(ROUTES.HOME, { replace: true })
      } else {
        setApiError(res.message ?? 'Login failed. Please try again.')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error. Please try again.'
      setApiError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleBiometric = useCallback(async () => {
    const verified = await biometricVerify('Log in to Tappay')
    if (verified) {
      // In production: retrieve stored credentials and call login with them
      navigate(ROUTES.HOME, { replace: true })
    }
  }, [biometricVerify, navigate])

  return (
    <div className="app-shell" onClick={() => setShowPicker(false)} style={{ overflowY: 'auto' }}>
      <div className="screen-scroll" style={{ padding: '0 24px' }}>
        {/* Header */}
        <div style={{ marginTop: 64, marginBottom: 40, textAlign: 'center' }}>
          <div style={{
            width: 72, height: 72, borderRadius: 20,
            background: 'var(--primary)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', boxShadow: 'var(--shadow-green)',
          }}>
            <svg width="40" height="40" viewBox="0 0 64 64" fill="none">
              <rect x="8" y="20" width="48" height="32" rx="6" fill="white" fillOpacity=".9"/>
              <rect x="8" y="26" width="48" height="8" fill="white"/>
              <circle cx="18" cy="40" r="3" fill="rgba(26,107,74,.8)"/>
              <rect x="26" y="38" width="22" height="4" rx="2" fill="rgba(26,107,74,.4)"/>
            </svg>
          </div>
          <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 26, fontWeight: 900, color: 'var(--text)', marginBottom: 6 }}>
            Welcome back
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-sub)' }}>
            Sign in to your Tappay account
          </p>
        </div>

        {/* Phone */}
        <div style={{ marginBottom: 16 }} onClick={(e) => e.stopPropagation()}>
          <PhoneInput
            value={phone}
            onChange={setPhone}
            country={country}
            onCountrySelect={setCountry}
            showPicker={showPicker}
            setShowPicker={setShowPicker}
            error={errors.phone}
          />
        </div>

        {/* Password */}
        <div className="field-group" style={{ marginBottom: 8 }}>
          <label className="field-label">Password</label>
          <div className="field-wrap">
            <span className="f-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </span>
            <input
              type={showPw ? 'text' : 'password'}
              className="field-input"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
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
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        {/* Forgot password */}
        <div style={{ textAlign: 'right', marginBottom: 24 }}>
          <button
            style={{ background: 'none', border: 'none', fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: 'var(--primary)', cursor: 'pointer' }}
            onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}
          >
            Forgot Password?
          </button>
        </div>

        {/* API error */}
        {apiError && (
          <div style={{ background: 'var(--red-dim)', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--red)', margin: 0 }}>{apiError}</p>
          </div>
        )}

        {/* Login button */}
        <LoadingButton loading={loading} onClick={handleLogin} style={{ marginBottom: 16 }}>
          Sign In
        </LoadingButton>

        {/* Biometric */}
        {bioAvailable && (
          <button
            className="btn btn-ghost"
            style={{ marginBottom: 16, gap: 10 }}
            onClick={handleBiometric}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round">
              <path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"/>
            </svg>
            Use Biometrics
          </button>
        )}

        {/* Divider */}
        <div className="divider" style={{ marginBottom: 16 }}>or</div>

        {/* Sign up */}
        <button
          className="btn btn-outline"
          style={{ marginBottom: 40 }}
          onClick={() => navigate(ROUTES.SIGNUP)}
        >
          Create Account
        </button>
      </div>
    </div>
  )
}
