import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BottomNav } from '../components/BottomNav'
import { TopBar } from '../components/UI'
import { useBackButton } from '../hooks/useBackButton'
import { format } from '../utils/format'
import type { Transaction } from '../types'

const ALL_TRANSACTIONS: Transaction[] = [
  { id: 1, name: 'Starbucks Coffee', category: 'Food & Drink', date: 'Dec 2, 2020', time: '3:02 PM', amount: -15.00, icon: '☕', type: 'debit', status: 'completed' },
  { id: 2, name: 'Salary Deposit',   category: 'Income',       date: 'Dec 1, 2020', time: '9:00 AM', amount: 12000,  icon: '💰', type: 'credit', status: 'completed' },
  { id: 3, name: 'Electricity Bill', category: 'Utilities',    date: 'Dec 1, 2020', time: '8:30 AM', amount: -2340,  icon: '⚡', type: 'debit', status: 'completed' },
  { id: 4, name: 'QR Payment',       category: 'Transfer',     date: 'Nov 30',      time: '2:14 PM', amount: -450,   icon: '📱', type: 'debit', status: 'completed' },
  { id: 5, name: 'Transfer Received',category: 'Transfer',     date: 'Nov 29',      time: '11:00 AM',amount: 3500,   icon: '💸', type: 'credit', status: 'completed' },
  { id: 6, name: 'Internet Bill',    category: 'Utilities',    date: 'Nov 28',      time: '7:00 PM', amount: -1200,  icon: '🌐', type: 'debit', status: 'completed' },
  { id: 7, name: 'Reload Phone',     category: 'Reload',       date: 'Nov 28',      time: '3:30 PM', amount: -100,   icon: '📞', type: 'debit', status: 'completed' },
  { id: 8, name: 'Top Up Wallet',    category: 'Top Up',       date: 'Nov 27',      time: '12:00 PM',amount: 5000,   icon: '➕', type: 'credit', status: 'completed' },
]

const FILTERS = ['All', 'Debit', 'Credit'] as const
type Filter = typeof FILTERS[number]

export default function HistoryPage() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Filter>('All')
  const [search, setSearch] = useState('')

  useBackButton(() => navigate(-1))

  const filtered = ALL_TRANSACTIONS.filter((tx) => {
    const matchFilter = filter === 'All' || tx.type === filter.toLowerCase()
    const matchSearch = !search || tx.name.toLowerCase().includes(search.toLowerCase()) || tx.category.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  return (
    <div className="app-shell">
      {/* Header */}
      <div style={{
        background: 'linear-gradient(160deg, #0d2e1e 0%, #1a6b4a 60%)',
        padding: '52px 20px 20px', flexShrink: 0,
      }}>
        <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 900, color: '#fff', margin: '0 0 16px' }}>
          Transaction History
        </h2>

        {/* Search */}
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,.6)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </span>
          <input
            type="text" placeholder="Search transactions..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%', height: 44, paddingLeft: 40, paddingRight: 16,
              borderRadius: 12, border: '1px solid rgba(255,255,255,.2)',
              background: 'rgba(255,255,255,.12)', color: '#fff',
              fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Filter pills */}
      <div style={{ display: 'flex', gap: 8, padding: '16px 20px 8px', flexShrink: 0 }}>
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{
            height: 34, paddingLeft: 16, paddingRight: 16, borderRadius: 99,
            border: filter === f ? 'none' : '1.5px solid var(--border)',
            background: filter === f ? 'var(--primary)' : 'transparent',
            fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700,
            color: filter === f ? '#fff' : 'var(--text-sub)', cursor: 'pointer',
            transition: 'all .2s',
          }}>
            {f}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="screen-scroll" style={{ padding: '0 20px' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-dim)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 14 }}>No transactions found</p>
          </div>
        ) : filtered.map((tx) => (
          <div key={tx.id} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '14px 0', borderBottom: '1px solid var(--border-light)',
          }}>
            <div style={{
              width: 46, height: 46, borderRadius: 14, flexShrink: 0,
              background: tx.type === 'credit' ? 'var(--primary-dim)' : 'var(--surface-2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
            }}>
              {tx.icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.name}</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-sub)', margin: 0 }}>{tx.category} · {tx.date}</p>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <p style={{ fontFamily: 'var(--font-head)', fontSize: 15, fontWeight: 800, color: tx.type === 'credit' ? 'var(--primary)' : 'var(--text)', margin: '0 0 2px' }}>
                {tx.type === 'credit' ? '+' : '-'}{format.currency(Math.abs(tx.amount))}
              </p>
              <span style={{ fontSize: 11, fontFamily: 'var(--font-body)', color: 'var(--text-dim)' }}>{tx.time}</span>
            </div>
          </div>
        ))}
        <div style={{ height: 88 }} />
      </div>

      <BottomNav />
    </div>
  )
}
