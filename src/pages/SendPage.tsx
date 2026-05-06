import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sendMoney } from '../services/payment.service'
import { useBackButton } from '../hooks/useBackButton'
import { disableScreenshots, enableScreenshots } from '../plugins/appSecurity'
import { LoadingButton, BackButton, SuccessScreen } from '../components/UI'
import { format } from '../utils/format'
import { QUICK_AMOUNTS, ROUTES } from '../utils/constants'
import type { Contact } from '../types'
import { useEffect } from 'react'

const CONTACTS: Contact[] = [
  { name: 'Alice Johnson', phone: '+94 771 234 567',  avatar: 'A', avatarColor: '#ef4444' },
  { name: 'Bob Kariuki',   phone: '+254 712 345 678', avatar: 'B', avatarColor: '#3b82f6' },
  { name: 'Carol Perera',  phone: '+94 765 432 109',  avatar: 'C', avatarColor: '#8b5cf6' },
  { name: 'David Mwangi',  phone: '+254 700 111 222', avatar: 'D', avatarColor: '#f59e0b' },
]

export default function SendPage() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<Contact | null>(null)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [pin, setPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [step, setStep] = useState<'form' | 'confirm' | 'success'>('form')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (step === 'confirm') disableScreenshots()
    else enableScreenshots()
  }, [step])

  useBackButton(() => {
    if (step === 'confirm') setStep('form')
    else navigate(-1)
  })

  const handleSend = async () => {
    setError('')
    if (!pin || pin.length < 4) { setError('Enter your 4-digit PIN'); return }
    setLoading(true)
    try {
      const res = await sendMoney({ toPhone: selected!.phone, amount: Number(amount), note }, pin)
      if (res.success) setStep('success')
      else setError(res.message ?? 'Payment failed')
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'success') return (
    <SuccessScreen
      title="Transfer Sent!"
      message={`${format.currency(Number(amount))} was sent to ${selected?.name} successfully.`}
      primaryLabel="Back to Home"
      secondaryLabel="Send Again"
      onPrimary={() => navigate(ROUTES.HOME)}
      onSecondary={() => { setStep('form'); setAmount(''); setNote(''); setSelected(null); setPin('') }}
    />
  )

  if (step === 'confirm') return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: '0 24px' }}>
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 12 }}>
          <BackButton onClick={() => setStep('form')} />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: 'var(--text)' }}>Confirm Transfer</span>
        </div>

        {/* Summary card */}
        <div className="card" style={{ margin: '28px 0 20px', padding: 20 }}>
          {[
            ['To', selected?.name],
            ['Phone', selected?.phone],
            ['Amount', format.currency(Number(amount))],
            ['Fee', 'KES 0'],
            ['Total', format.currency(Number(amount))],
            ...(note ? [['Note', note]] : []),
          ].map(([k, v], i, arr) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-sub)' }}>{k}</span>
              <span style={{ fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: k === 'Total' ? 'var(--primary)' : 'var(--text)' }}>{v}</span>
            </div>
          ))}
        </div>

        {/* PIN entry */}
        <div className="field-group" style={{ marginBottom: 24 }}>
          <label className="field-label">Enter PIN to Confirm</label>
          <div className="field-wrap">
            <span className="f-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </span>
            <input
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              maxLength={6}
              className="field-input"
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              style={{ borderColor: error ? 'var(--red)' : undefined }}
            />
            <button className="f-icon-right" type="button" onClick={() => setShowPin((p) => !p)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
          </div>
          {error && <span className="field-error">{error}</span>}
        </div>

        <LoadingButton loading={loading} disabled={!pin} onClick={handleSend}>
          Confirm & Send
        </LoadingButton>
      </div>
    </div>
  )

  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: '0 20px' }}>
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <BackButton />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: 'var(--text)' }}>Send Money</span>
        </div>

        {/* Contacts */}
        <p style={{ fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 12 }}>Select Recipient</p>
        <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8, marginBottom: 24 }}>
          {CONTACTS.map((c, i) => (
            <button key={i} onClick={() => setSelected(c)} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
            }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%', background: c.avatarColor,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-head)', fontSize: 18, fontWeight: 800, color: '#fff',
                border: selected?.phone === c.phone ? '3px solid var(--primary)' : '3px solid transparent',
                transition: 'border-color .2s',
              }}>
                {c.avatar}
              </div>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: selected?.phone === c.phone ? 'var(--primary)' : 'var(--text-sub)', fontWeight: selected?.phone === c.phone ? 700 : 400 }}>
                {c.name.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>

        {/* Amount */}
        <p style={{ fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 8 }}>Amount (KES)</p>
        <div className="field-wrap" style={{ marginBottom: 12 }}>
          <span className="f-icon" style={{ fontFamily: 'var(--font-head)', fontSize: 15, fontWeight: 800, color: 'var(--text-dim)' }}>KES</span>
          <input
            type="number" inputMode="numeric" className="field-input"
            placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
            style={{ paddingLeft: 52, fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-head)' }}
          />
        </div>

        {/* Quick amount chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
          {QUICK_AMOUNTS.map((a) => (
            <button key={a} onClick={() => setAmount(String(a))} style={{
              height: 34, paddingLeft: 14, paddingRight: 14, borderRadius: 99,
              border: `1.5px solid ${amount === String(a) ? 'var(--primary)' : 'var(--border)'}`,
              background: amount === String(a) ? 'var(--primary-dim)' : 'transparent',
              fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700,
              color: amount === String(a) ? 'var(--primary)' : 'var(--text-sub)',
              cursor: 'pointer', transition: 'all .15s',
            }}>
              {a.toLocaleString()}
            </button>
          ))}
        </div>

        {/* Note */}
        <div className="field-group" style={{ marginBottom: 28 }}>
          <label className="field-label">Note (optional)</label>
          <input type="text" className="field-input no-icon-left" placeholder="What's it for?" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <LoadingButton disabled={!selected || !amount || Number(amount) <= 0} onClick={() => setStep('confirm')} style={{ marginBottom: 48 }}>
          Continue
        </LoadingButton>
      </div>
    </div>
  )
}
