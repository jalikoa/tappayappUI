import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import { useBackButton } from '../hooks/useBackButton'
import { LoadingButton, BackButton } from '../components/UI'

const QR_SVG = `<svg width="180" height="180" viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="180" fill="white"/><rect x="8" y="8" width="52" height="52" fill="black"/><rect x="15" y="15" width="38" height="38" fill="white"/><rect x="22" y="22" width="24" height="24" fill="black"/><rect x="120" y="8" width="52" height="52" fill="black"/><rect x="127" y="15" width="38" height="38" fill="white"/><rect x="134" y="22" width="24" height="24" fill="black"/><rect x="8" y="120" width="52" height="52" fill="black"/><rect x="15" y="127" width="38" height="38" fill="white"/><rect x="22" y="134" width="24" height="24" fill="black"/><rect x="70" y="8" width="8" height="8" fill="black"/><rect x="86" y="8" width="8" height="8" fill="black"/><rect x="78" y="20" width="8" height="8" fill="black"/><rect x="70" y="32" width="8" height="8" fill="black"/><rect x="86" y="32" width="8" height="8" fill="black"/><rect x="78" y="44" width="8" height="8" fill="black"/><rect x="70" y="70" width="8" height="8" fill="black"/><rect x="86" y="70" width="8" height="8" fill="black"/><rect x="78" y="78" width="8" height="8" fill="black"/><rect x="70" y="86" width="8" height="8" fill="black"/><rect x="86" y="86" width="8" height="8" fill="black"/></svg>`
const QR_SRC = `data:image/svg+xml,${encodeURIComponent(QR_SVG)}`

export default function ReceivePage() {
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const [amount, setAmount] = useState('')
  const [copied, setCopied] = useState(false)

  const walletId = user?.walletId ?? 'TAPPAY-0000-0000-0000'

  useBackButton(() => navigate(-1))

  const copyId = () => {
    navigator.clipboard?.writeText(walletId).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: '0 24px' }}>
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 12 }}>
          <BackButton />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: 'var(--text)' }}>
            Receive Money
          </span>
        </div>

        {/* QR Card */}
        <div className="card" style={{ margin: '28px 0 20px', padding: '28px 24px', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-sub)', marginBottom: 20 }}>
            Show this QR or share your wallet ID
          </p>

          {/* QR code */}
          <div style={{ background: '#fff', padding: 16, borderRadius: 16, display: 'inline-block', boxShadow: 'var(--shadow-sm)', marginBottom: 20 }}>
            <img src={QR_SRC} width="180" height="180" alt="My QR code" />
          </div>

          {/* User name */}
          <p style={{ fontFamily: 'var(--font-head)', fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 16 }}>
            {user?.name ?? 'My Wallet'}
          </p>

          {/* Wallet ID */}
          <div style={{
            background: 'var(--surface-2)', borderRadius: 12, padding: '12px 16px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16,
          }}>
            <div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--text-dim)', marginBottom: 4 }}>Wallet ID</div>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)', letterSpacing: 1 }}>{walletId}</div>
            </div>
            <button
              onClick={copyId}
              style={{
                background: copied ? 'var(--primary)' : 'var(--surface)',
                border: '1.5px solid', borderColor: copied ? 'var(--primary)' : 'var(--border)',
                borderRadius: 8, padding: '6px 12px', cursor: 'pointer',
                fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700,
                color: copied ? '#fff' : 'var(--primary)', transition: 'all .2s',
              }}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>

          <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.6 }}>
            Ask the sender to scan your QR or enter your Wallet ID
          </p>
        </div>

        {/* Request amount */}
        <p style={{ fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 10 }}>
          Request Specific Amount
        </p>
        <div className="field-wrap" style={{ marginBottom: 16 }}>
          <span className="f-icon" style={{ fontFamily: 'var(--font-head)', fontSize: 16, fontWeight: 800, color: 'var(--text-dim)' }}>KES</span>
          <input
            type="number" inputMode="numeric" className="field-input"
            placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
            style={{ paddingLeft: 52, fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-head)' }}
          />
        </div>

        <LoadingButton disabled={!amount} onClick={() => {}} style={{ marginBottom: 48 }}>
          Generate Request Link
        </LoadingButton>
      </div>
    </div>
  )
}
