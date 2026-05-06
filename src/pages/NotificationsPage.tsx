import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBackButton } from '../hooks/useBackButton'
import { TopBar } from '../components/UI'

const NOTIFICATIONS = [
  { id: 1, title: 'Payment Received',     body: 'Bob Kariuki sent you KES 500',      time: '2 min ago',   icon: '💸', unread: true },
  { id: 2, title: 'Salary Deposit',       body: 'KES 12,000 has been credited',       time: '2 hrs ago',   icon: '💰', unread: true },
  { id: 3, title: 'Bill Payment Success', body: 'Electricity bill of KES 2,340 paid', time: 'Yesterday',   icon: '✅', unread: false },
  { id: 4, title: 'Security Alert',       body: 'New login from Nairobi, KE',         time: '2 days ago',  icon: '🔐', unread: false },
  { id: 5, title: 'Promo: Zero Fees',     body: 'Transfers above KES 500 are free',   time: '3 days ago',  icon: '🎉', unread: false },
]

export default function NotificationsPage() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState(NOTIFICATIONS)

  useBackButton(() => navigate(-1))

  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  const unreadCount = notifications.filter((n) => n.unread).length

  return (
    <div className="app-shell">
      <TopBar
        title="Notifications"
        right={
          unreadCount > 0 ? (
            <button
              onClick={markAllRead}
              style={{ background: 'none', border: 'none', fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700, color: 'var(--primary)', cursor: 'pointer' }}
            >
              Mark all read
            </button>
          ) : undefined
        }
      />

      <div className="screen-scroll" style={{ padding: '0 20px' }}>
        {notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-dim)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔔</div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 14 }}>No notifications</p>
          </div>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, unread: false } : x))}
              style={{
                width: '100%', display: 'flex', alignItems: 'flex-start', gap: 14,
                padding: '14px 0', borderBottom: '1px solid var(--border-light)',
                background: n.unread ? 'transparent' : 'transparent',
                border: 'none', cursor: 'pointer', textAlign: 'left', position: 'relative',
              }}
            >
              {/* Unread dot */}
              {n.unread && (
                <div style={{ position: 'absolute', top: 20, right: 0, width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)' }} />
              )}
              <div style={{
                width: 46, height: 46, borderRadius: 14, flexShrink: 0,
                background: n.unread ? 'var(--primary-dim)' : 'var(--surface-2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
              }}>
                {n.icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: n.unread ? 800 : 600, color: 'var(--text)', margin: '0 0 2px' }}>
                  {n.title}
                </p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-sub)', margin: '0 0 4px', lineHeight: 1.4 }}>
                  {n.body}
                </p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--text-dim)', margin: 0 }}>
                  {n.time}
                </p>
              </div>
            </button>
          ))
        )}
        <div style={{ height: 40 }} />
      </div>
    </div>
  )
}
