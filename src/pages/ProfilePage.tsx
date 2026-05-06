import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useBackButton } from '../hooks/useBackButton'
import { useBiometrics } from '../hooks/useBiometrics'
import { BottomNav } from '../components/BottomNav'
import { format } from '../utils/format'
import { ROUTES } from '../utils/constants'

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <label className="wp-toggle" onClick={onChange}>
      <input type="checkbox" checked={checked} readOnly />
      <div className="wp-toggle-track" />
      <div className="wp-toggle-thumb" />
    </label>
  )
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, logout } = useAuthContext()
  const { theme, toggleTheme } = useTheme()
  const { available: bioAvailable } = useBiometrics()
  const [biometric, setBiometric] = useState(user?.biometricEnabled ?? false)
  const [twoFA, setTwoFA] = useState(user?.twoFAEnabled ?? true)
  const [loginNotifs, setLoginNotifs] = useState(true)

  useBackButton(() => navigate(-1))

  const handleLogout = async () => {
    await logout()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  const menuSections = [
    {
      title: 'Account',
      items: [
        { icon: '👤', label: 'Edit Profile',       action: () => {} },
        { icon: '🔔', label: 'Notifications',       action: () => navigate(ROUTES.NOTIFICATIONS) },
        { icon: '⚙️', label: 'Settings',            action: () => navigate(ROUTES.SETTINGS) },
      ],
    },
    {
      title: 'Security',
      items: [
        { icon: '🔑', label: 'Change Password',    action: () => navigate(ROUTES.FORGOT_PASSWORD) },
        { icon: '📜', label: 'Privacy Policy',     action: () => {} },
        { icon: '📋', label: 'Terms of Service',   action: () => {} },
      ],
    },
  ]

  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: '0 20px' }}>
        {/* Header */}
        <div style={{ paddingTop: 52, paddingBottom: 20 }}>
          <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 900, color: 'var(--text)', marginBottom: 20 }}>
            Profile
          </h2>

          {/* Avatar + info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <div style={{
              width: 88, height: 88, borderRadius: '50%', padding: 3, flexShrink: 0,
              background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            }}>
              <div style={{
                width: '100%', height: '100%', borderRadius: '50%',
                background: 'var(--primary-dim)', border: '3px solid var(--bg)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-head)', fontSize: 32, fontWeight: 900, color: 'var(--primary)',
              }}>
                {user ? format.initials(user.name) : 'U'}
              </div>
            </div>
            <div>
              <h3 style={{ fontFamily: 'var(--font-head)', fontSize: 18, fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>
                {user?.name ?? 'User'}
              </h3>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-sub)', margin: '0 0 6px' }}>
                {user?.phone ?? '+000 000 000'}
              </p>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px',
                borderRadius: 99, background: 'var(--primary-dim)', fontSize: 11, fontWeight: 700,
                fontFamily: 'var(--font-head)', color: 'var(--primary)',
              }}>
                ✓ Verified
              </span>
            </div>
          </div>
        </div>

        {/* Security toggles */}
        <div style={{ background: 'var(--surface)', borderRadius: 18, overflow: 'hidden', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)', marginBottom: 16 }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--primary-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👆</div>
              <div>
                <p style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: 0 }}>Biometric Login</p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-sub)', margin: 0 }}>
                  {bioAvailable ? 'Fingerprint / Face ID' : 'Not available on this device'}
                </p>
              </div>
            </div>
            <Toggle checked={biometric && bioAvailable} onChange={() => bioAvailable && setBiometric((p) => !p)} />
          </div>

          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(59,130,246,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🔐</div>
              <div>
                <p style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: 0 }}>2-Factor Auth</p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-sub)', margin: 0 }}>OTP on every login</p>
              </div>
            </div>
            <Toggle checked={twoFA} onChange={() => setTwoFA((p) => !p)} />
          </div>

          <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: theme === 'dark' ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                {theme === 'dark' ? '🌙' : '☀️'}
              </div>
              <p style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: 0 }}>Dark Mode</p>
            </div>
            <Toggle checked={theme === 'dark'} onChange={toggleTheme} />
          </div>
        </div>

        {/* Menu sections */}
        {menuSections.map((section) => (
          <div key={section.title} style={{ marginBottom: 16 }}>
            <p style={{ fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 8, marginLeft: 4 }}>
              {section.title}
            </p>
            <div style={{ background: 'var(--surface)', borderRadius: 18, overflow: 'hidden', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
              {section.items.map((item, i) => (
                <button
                  key={i}
                  onClick={item.action}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 14,
                    padding: '15px 18px', background: 'none', border: 'none', cursor: 'pointer',
                    borderBottom: i < section.items.length - 1 ? '1px solid var(--border-light)' : 'none',
                    textAlign: 'left', transition: 'background .12s',
                  }}
                >
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                    {item.icon}
                  </div>
                  <span style={{ flex: 1, fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{item.label}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="2" strokeLinecap="round">
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Logout */}
        <button
          onClick={handleLogout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 14,
            padding: '15px 18px', background: 'var(--red-dim)',
            border: '1px solid rgba(239,68,68,.15)', borderRadius: 18, cursor: 'pointer',
            marginBottom: 20,
          }}
        >
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(239,68,68,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
            🚪
          </div>
          <span style={{ flex: 1, fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--red)', textAlign: 'left' }}>
            Sign Out
          </span>
        </button>

        <div style={{ height: 88 }} />
      </div>

      <BottomNav />
    </div>
  )
}
