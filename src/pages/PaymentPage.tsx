import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBackButton } from '../hooks/useBackButton'
import { disableScreenshots } from '../plugins/appSecurity'
import { LoadingButton, BackButton, SuccessScreen } from '../components/UI'
import { ROUTES } from '../utils/constants'

const MOCK_MERCHANT = {
  name: 'Starbucks Coffee',
  date: 'Payment on Dec 2, 2024',
  amount: 'KES 15.00',
  fee: 'KES 2.00',
  total: 'KES 17.00',
  icon: '☕',
}

export default function PaymentPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'summary' | 'confirm' | 'success'>('summary')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [pwError, setPwError] = useState('')

  useEffect(() => { disableScreenshots() }, [])
  useBackButton(() => {
    if (step === 'confirm') setStep('summary')
    else navigate(ROUTES.HOME)
  })

  const handleConfirmPay = async () => {
    setPwError('')
    if (!password || password.length < 4) { setPwError('Must be at least 4 characters.'); return }
    setLoading(true)
    await new Promise((r) => setTimeout(r, 1400))
    setLoading(false)
    setStep('success')
  }

  if (step === 'success') return (
    <SuccessScreen
      title="Payment Successful!"
      message={`${MOCK_MERCHANT.total} paid to ${MOCK_MERCHANT.name}.`}
      primaryLabel="Back to Home"
      onPrimary={() => navigate(ROUTES.HOME)}
    />
  )

  // Summary step
  if (step === 'summary') return (
    <div className="app-shell" style={{ background: 'linear-gradient(160deg,#0d2e1e,#1a6b4a)' }}>
      <div style={{ paddingTop: 52, paddingBottom: 20, paddingLeft: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <BackButton dark onClick={() => navigate(ROUTES.HOME)} />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: '#fff', flex: 1, textAlign: 'center' }}>
            Summary Transaction
          </span>
          <div style={{ width: 38 }} />
        </div>
      </div>

      {/* Merchant icon */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
        <div style={{
          width: 80, height: 80, borderRadius: 24,
          background: 'rgba(255,255,255,.15)', backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40,
        }}>
          {MOCK_MERCHANT.icon}
        </div>
      </div>
      <p style={{ textAlign: 'center', fontFamily: 'var(--font-head)', fontSize: 20, fontWeight: 900, color: '#fff', marginBottom: 4 }}>
        {MOCK_MERCHANT.name}
      </p>
      <p style={{ textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 13, color: 'rgba(255,255,255,.7)', marginBottom: 24 }}>
        {MOCK_MERCHANT.date}
      </p>

      {/* Receipt card */}
      <div style={{ flex: 1, background: 'var(--bg)', borderRadius: '28px 28px 0 0', padding: '28px 20px 0' }}>
        <div style={{ background: 'var(--surface)', borderRadius: 24, boxShadow: 'var(--shadow-lg)', overflow: 'hidden', marginBottom: 24 }}>
          {[
            ['Amount', MOCK_MERCHANT.amount],
            ['Service Fee', MOCK_MERCHANT.fee],
            ['Total', MOCK_MERCHANT.total],
            ['Payment Method', 'Tappay Wallet'],
            ['Merchant', MOCK_MERCHANT.name],
          ].map(([k, v], i, arr) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '13px 20px', borderBottom: i < arr.length - 1 ? '1px dashed var(--border)' : 'none',
            }}>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-sub)' }}>{k}</span>
              <span style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: k === 'Total' ? 900 : 700, color: k === 'Total' ? 'var(--primary)' : 'var(--text)' }}>{v}</span>
            </div>
          ))}
        </div>

        <LoadingButton onClick={() => setStep('confirm')} style={{ marginBottom: 12 }}>
          Proceed to Pay
        </LoadingButton>
        <button className="btn btn-ghost" onClick={() => navigate(ROUTES.HOME)}>
          Cancel
        </button>
      </div>
    </div>
  )

  // Confirm step
  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: '0 24px' }}>
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 12 }}>
          <BackButton onClick={() => setStep('summary')} />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: 'var(--text)' }}>Confirm Payment</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', margin: '40px 0 24px' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--primary-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
            {MOCK_MERCHANT.icon}
          </div>
        </div>

        <h3 style={{ textAlign: 'center', fontFamily: 'var(--font-head)', fontSize: 28, fontWeight: 900, color: 'var(--primary)', marginBottom: 4 }}>
          {MOCK_MERCHANT.total}
        </h3>
        <p style={{ textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-sub)', marginBottom: 36 }}>
          to {MOCK_MERCHANT.name}
        </p>

        {/* Password */}
        <div className="field-group" style={{ marginBottom: 28 }}>
          <label className="field-label">Enter Payment Password</label>
          <div className="field-wrap">
            <span className="f-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </span>
            <input
              type={showPw ? 'text' : 'password'}
              inputMode="numeric"
              className="field-input"
              placeholder="Enter your payment PIN"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ borderColor: pwError ? 'var(--red)' : undefined }}
            />
            <button className="f-icon-right" type="button" onClick={() => setShowPw((p) => !p)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
          </div>
          {pwError && <span className="field-error">{pwError}</span>}
        </div>

        <LoadingButton loading={loading} disabled={!password} onClick={handleConfirmPay} style={{ marginBottom: 12 }}>
          Pay Now
        </LoadingButton>
        <button className="btn btn-ghost" onClick={() => setStep('summary')}>Cancel</button>
      </div>
    </div>
  )
}
