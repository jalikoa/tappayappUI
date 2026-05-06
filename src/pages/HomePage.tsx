import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useBackButton } from '../hooks/useBackButton'
import { getBalance, getTransactions } from '../services/payment.service'
import { BottomNav } from '../components/BottomNav'
import { format } from '../utils/format'
import { ROUTES } from '../utils/constants'
import type { Transaction } from '../types'
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'

const QUICK_ACTIONS = [
  { label: 'Send',    route: ROUTES.SEND,    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> },
  { label: 'Receive', route: ROUTES.RECEIVE, icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><polyline points="8 17 12 21 16 17"/><line x1="12" y1="21" x2="12" y2="3"/></svg> },
  { label: 'Top Up',  route: ROUTES.TOPUP,   icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> },
  { label: 'Pay',     route: ROUTES.PAYMENT, icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg> },
]

// Mock recent transactions (replace with API data)
const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 1, name: 'Starbucks Coffee', category: 'Food & Drink', date: 'Dec 2, 2020', time: '3:02 PM', amount: -15.00, icon: '☕', type: 'debit', status: 'completed' },
  { id: 2, name: 'Salary Deposit',   category: 'Income',       date: 'Dec 1, 2020', time: '9:00 AM', amount: 12000,  icon: '💰', type: 'credit', status: 'completed' },
  { id: 3, name: 'Electricity Bill', category: 'Utilities',    date: 'Dec 1, 2020', time: '8:30 AM', amount: -2340,  icon: '⚡', type: 'debit', status: 'completed' },
  { id: 4, name: 'QR Payment',       category: 'Transfer',     date: 'Nov 30',      time: '2:14 PM', amount: -450,   icon: '📱', type: 'debit', status: 'completed' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const { user, logout } = useAuthContext()
  const { theme, toggleTheme } = useTheme()
  const [balance, setBalance] = useState<number>(user?.balance ?? 0)
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS)
  const [balanceVisible, setBalanceVisible] = useState(true)

  // Exit app on back press from home
  useBackButton(() => {
    if (Capacitor.isNativePlatform()) App.exitApp()
  })

  useEffect(() => {
    getBalance().then((res) => {
      if (res.success && res.data) setBalance(res.data.balance)
    }).catch(() => {/* use mock */})

    getTransactions(1, 4).then((res) => {
      if (res.success && res.data) setTransactions(res.data)
    }).catch(() => {/* use mock */})
  }, [])

  const now = new Date()
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening'

  return (
    <div className="app-shell">
      {/* Hero header */}
      <div style={{
        background: 'linear-gradient(160deg, #0d2e1e 0%, #1a6b4a 50%, #2d9e6a 100%)',
        padding: '0 20px 24px',
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        {/* Decorative rings */}
        {[{ w: 220, h: 220, top: -80, right: -40 }, { w: 140, h: 140, top: 40, right: 60 }].map((c, i) => (
          <div key={i} style={{
            position: 'absolute', borderRadius: '50%', border: '1px solid rgba(255,255,255,.08)',
            width: c.w, height: c.h, top: c.top, right: c.right,
          }} />
        ))}

        {/* Status bar row */}
        <div style={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: '#fff' }}>
            {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {/* Notification bell */}
            <button
              style={{ background: 'rgba(255,255,255,.15)', border: '1px solid rgba(255,255,255,.2)', borderRadius: 10, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              onClick={() => navigate(ROUTES.NOTIFICATIONS)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
              </svg>
            </button>
            {/* Theme toggle */}
            <button
              style={{ background: 'rgba(255,255,255,.15)', border: '1px solid rgba(255,255,255,.2)', borderRadius: 10, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              onClick={toggleTheme}
            >
              {theme === 'light'
                ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>
                : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
              }
            </button>
          </div>
        </div>

        {/* Greeting */}
        <div style={{ marginTop: 4, marginBottom: 20, position: 'relative', zIndex: 2 }}>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'rgba(255,255,255,.7)', margin: 0 }}>{greeting} 👋</p>
          <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 20, fontWeight: 800, color: '#fff', margin: '2px 0 0' }}>
            {user?.name ?? 'User'}
          </h2>
        </div>

        {/* Balance card */}
        <div style={{
          background: 'rgba(255,255,255,.1)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,.18)',
          borderRadius: 24,
          padding: '20px 22px',
          position: 'relative', zIndex: 2,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(255,255,255,.7)', margin: '0 0 6px' }}>
                Total Balance
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h3 style={{ fontFamily: 'var(--font-head)', fontSize: 28, fontWeight: 900, color: '#fff', margin: 0, letterSpacing: -0.5 }}>
                  {balanceVisible ? format.currency(balance) : '••••••'}
                </h3>
                <button
                  onClick={() => setBalanceVisible((v) => !v)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2" strokeLinecap="round">
                    {balanceVisible
                      ? <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                      : <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
                    }
                  </svg>
                </button>
              </div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(255,255,255,.6)', margin: '4px 0 0' }}>
                Wallet ID: {user?.walletId ?? 'TAPPAY-0000'}
              </p>
            </div>
            <div style={{ background: 'rgba(163,230,53,.25)', border: '1px solid rgba(163,230,53,.4)', borderRadius: 12, padding: '6px 12px' }}>
              <span style={{ fontFamily: 'var(--font-head)', fontSize: 11, fontWeight: 800, color: '#a3e635' }}>VERIFIED</span>
            </div>
          </div>

          {/* Quick action row */}
          <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            {QUICK_ACTIONS.map((a) => (
              <button
                key={a.label}
                onClick={() => navigate(a.route)}
                style={{
                  flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  background: 'rgba(255,255,255,.15)', backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,.2)', borderRadius: 16,
                  padding: '12px 8px', cursor: 'pointer', transition: 'all .2s',
                }}
              >
                {a.icon}
                <span style={{ fontFamily: 'var(--font-head)', fontSize: 11, fontWeight: 700, color: '#fff' }}>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="screen-scroll" style={{ padding: '20px 20px 0' }}>
        {/* Promo banner */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-dark) 100%)',
          borderRadius: 20, padding: '18px 20px', marginBottom: 24,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <p style={{ fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.8)', margin: '0 0 4px' }}>Special Offer</p>
            <h4 style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 900, color: '#fff', margin: 0 }}>Zero fees this week!</h4>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(255,255,255,.7)', margin: '4px 0 0' }}>On all transfers above KES 500</p>
          </div>
          <div style={{ fontSize: 40 }}>🎉</div>
        </div>

        {/* Recent transactions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ fontFamily: 'var(--font-head)', fontSize: 16, fontWeight: 800, color: 'var(--text)', margin: 0 }}>Recent Transactions</h3>
          <button
            style={{ background: 'none', border: 'none', fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: 'var(--primary)', cursor: 'pointer' }}
            onClick={() => navigate(ROUTES.HISTORY)}
          >
            See All
          </button>
        </div>

        {transactions.map((tx) => (
          <div key={tx.id} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '14px 0', borderBottom: '1px solid var(--border-light)',
          }}>
            <div style={{
              width: 46, height: 46, borderRadius: 14, flexShrink: 0,
              background: tx.type === 'credit' ? 'var(--primary-dim)' : 'var(--surface-2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22,
            }}>
              {tx.icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {tx.name}
              </p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-sub)', margin: 0 }}>
                {tx.date} · {tx.time}
              </p>
            </div>
            <p style={{
              fontFamily: 'var(--font-head)', fontSize: 15, fontWeight: 800,
              color: tx.type === 'credit' ? 'var(--primary)' : 'var(--text)',
              margin: 0, flexShrink: 0,
            }}>
              {tx.type === 'credit' ? '+' : '-'}{format.currency(Math.abs(tx.amount))}
            </p>
          </div>
        ))}

        <div style={{ height: 88 }} /> {/* nav bar padding */}
      </div>

      <BottomNav />
    </div>
  )
}
