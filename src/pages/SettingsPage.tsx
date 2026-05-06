import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBackButton } from '../hooks/useBackButton'
import { TopBar } from '../components/UI'

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <label className="wp-toggle" onClick={onChange}>
      <input type="checkbox" checked={checked} readOnly />
      <div className="wp-toggle-track" />
      <div className="wp-toggle-thumb" />
    </label>
  )
}

export default function SettingsPage() {
  const navigate = useNavigate()
  const [pushEnabled, setPushEnabled] = useState(true)
  const [txAlerts, setTxAlerts] = useState(true)
  const [promoAlerts, setPromoAlerts] = useState(false)
  const [screenshotProtect, setScreenshotProtect] = useState(true)
  const [appLock, setAppLock] = useState(true)

  useBackButton(() => navigate(-1))

  const settingSections = [
    {
      title: 'Notifications',
      items: [
        { label: 'Push Notifications', sub: 'Receive app notifications', value: pushEnabled, toggle: () => setPushEnabled((p) => !p) },
        { label: 'Transaction Alerts', sub: 'Notify on every payment', value: txAlerts, toggle: () => setTxAlerts((p) => !p) },
        { label: 'Promotions', sub: 'Offers and deals', value: promoAlerts, toggle: () => setPromoAlerts((p) => !p) },
      ],
    },
    {
      title: 'Security',
      items: [
        { label: 'Screenshot Protection', sub: 'Block screenshots on sensitive screens', value: screenshotProtect, toggle: () => setScreenshotProtect((p) => !p) },
        { label: 'App Lock', sub: 'Require auth on app resume', value: appLock, toggle: () => setAppLock((p) => !p) },
      ],
    },
  ]

  return (
    <div className="app-shell">
      <TopBar title="Settings" />
      <div className="screen-scroll" style={{ padding: '16px 20px 0' }}>
        {settingSections.map((section) => (
          <div key={section.title} style={{ marginBottom: 20 }}>
            <p style={{ fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 8, marginLeft: 4 }}>
              {section.title}
            </p>
            <div style={{ background: 'var(--surface)', borderRadius: 18, overflow: 'hidden', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
              {section.items.map((item, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '15px 18px',
                  borderBottom: i < section.items.length - 1 ? '1px solid var(--border-light)' : 'none',
                }}>
                  <div>
                    <p style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 2px' }}>{item.label}</p>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-sub)', margin: 0 }}>{item.sub}</p>
                  </div>
                  <Toggle checked={item.value} onChange={item.toggle} />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* App info */}
        <div style={{ textAlign: 'center', padding: '20px 0 40px' }}>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-dim)', margin: 0 }}>
            Tappay v1.0.0 · Build 2025.1
          </p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-dim)', margin: '4px 0 0' }}>
            © 2025 Tappay. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
