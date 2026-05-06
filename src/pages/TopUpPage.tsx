import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { topUp } from '../services/payment.service'
import { useBackButton } from '../hooks/useBackButton'
import { LoadingButton, BackButton, SuccessScreen } from '../components/UI'
import { format } from '../utils/format'
import { TOPUP_AMOUNTS, TOPUP_PROVIDERS, ROUTES } from '../utils/constants'

interface Provider { name: string; logo: string; color: string }

export default function TopUpPage() {
  const navigate = useNavigate()
  const [provider, setProvider] = useState<Provider | null>(null)
  const [amount, setAmount] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<'form' | 'success'>('form')

  useBackButton(() => navigate(-1))

  const isValid = provider && amount && Number(amount) > 0 && phone.length >= 9

  const handleTopUp = async () => {
    if (!isValid) return
    setLoading(true)
    try {
      const res = await topUp({ provider: provider!.name, phone, amount: Number(amount) })
      if (res.success) setStep('success')
    } catch { /* ignore in demo */ }
    finally { setLoading(false) }
    setStep('success') // demo always succeeds
  }

  if (step === 'success') return (
    <SuccessScreen
      title="Top Up Successful!"
      message={`${format.currency(Number(amount))} reloaded to ${phone} via ${provider?.name}`}
      primaryLabel="Done"
      onPrimary={() => navigate(ROUTES.HOME)}
    />
  )

  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: '0 20px' }}>
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <BackButton />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: 'var(--text)' }}>Top Up / Reload</span>
        </div>

        {/* Provider grid */}
        <p style={{ fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 12 }}>Select Provider</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10, marginBottom: 24 }}>
          {TOPUP_PROVIDERS.map((p) => (
            <button key={p.name} onClick={() => setProvider(p)} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
              background: provider?.name === p.name ? 'var(--primary-dim)' : 'var(--surface)',
              border: `1.5px solid ${provider?.name === p.name ? 'var(--primary)' : 'var(--border-light)'}`,
              borderRadius: 14, cursor: 'pointer', transition: 'all .15s',
            }}>
              <span style={{ fontSize: 24 }}>{p.logo}</span>
              <span style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{p.name}</span>
            </button>
          ))}
        </div>

        {/* Phone */}
        <div className="field-group" style={{ marginBottom: 20 }}>
          <label className="field-label">Phone Number</label>
          <div className="field-wrap">
            <span className="f-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2A19.79 19.79 0 013 7.18 2 2 0 015 5h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L9.91 12a16 16 0 006.08 6.08l.27-.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 20z"/>
              </svg>
            </span>
            <input type="tel" inputMode="numeric" className="field-input" placeholder="712345678"
              value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
          </div>
        </div>

        {/* Amount chips */}
        <p style={{ fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 12 }}>Select Amount (KES)</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 20 }}>
          {TOPUP_AMOUNTS.map((a) => (
            <button key={a} onClick={() => setAmount(String(a))} style={{
              height: 46, borderRadius: 12,
              border: `1.5px solid ${amount === String(a) ? 'var(--primary)' : 'var(--border)'}`,
              background: amount === String(a) ? 'var(--primary-dim)' : 'var(--surface)',
              fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700,
              color: amount === String(a) ? 'var(--primary)' : 'var(--text)',
              cursor: 'pointer', transition: 'all .15s',
            }}>
              {a.toLocaleString()}
            </button>
          ))}
        </div>

        {/* Custom amount */}
        <div className="field-group" style={{ marginBottom: 28 }}>
          <label className="field-label">Or enter custom amount</label>
          <div className="field-wrap">
            <span className="f-icon" style={{ fontFamily: 'var(--font-head)', fontWeight: 800 }}>KES</span>
            <input type="number" inputMode="numeric" className="field-input"
              placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)}
              style={{ paddingLeft: 52 }} />
          </div>
        </div>

        <LoadingButton loading={loading} disabled={!isValid} onClick={handleTopUp} style={{ marginBottom: 48 }}>
          Top Up Now
        </LoadingButton>
      </div>
    </div>
  )
}
