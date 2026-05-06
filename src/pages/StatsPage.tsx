import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BottomNav } from '../components/BottomNav'
import { useBackButton } from '../hooks/useBackButton'
import { format } from '../utils/format'

const DATA_7 = [
  { day: 'Mon', send: 1800, recv: 2000 },
  { day: 'Tue', send: 2050, recv: 2600 },
  { day: 'Wed', send: 3800, recv: 4350 },
  { day: 'Thu', send: 4200, recv: 3850 },
  { day: 'Fri', send: 3600, recv: 1400 },
  { day: 'Sat', send: 1950, recv: 700  },
  { day: 'Sun', send: 3250, recv: 0    },
]

const RANGES = ['Last 7 Days', 'Last 30 Days', 'Last 3 Months'] as const
type Range = typeof RANGES[number]

const CATEGORIES = [
  { label: 'Food & Drink', pct: 35, color: 'var(--primary)', icon: '☕' },
  { label: 'Utilities',    pct: 28, color: 'var(--blue)',    icon: '⚡' },
  { label: 'Transfer',     pct: 22, color: 'var(--accent)',  icon: '💸' },
  { label: 'Other',        pct: 15, color: 'var(--amber)',   icon: '📦' },
]

function BarChart({ data, maxH = 120 }: { data: typeof DATA_7; maxH?: number }) {
  const [animated, setAnimated] = useState(false)
  useEffect(() => { setTimeout(() => setAnimated(true), 100) }, [])
  const maxVal = 5000

  return (
    <div style={{ position: 'relative', padding: '0 4px' }}>
      {/* Y labels */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 24, width: 32, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {[5000, 4000, 3000, 2000, 1000, 0].map((v) => (
          <span key={v} style={{ fontSize: 9, color: 'var(--text-dim)', fontFamily: 'var(--font-body)' }}>
            {v >= 1000 ? `${v / 1000}K` : v}
          </span>
        ))}
      </div>

      <div style={{ marginLeft: 36, position: 'relative' }}>
        {/* Grid lines */}
        {[5000, 4000, 3000, 2000, 1000].map((v) => (
          <div key={v} style={{ position: 'absolute', left: 0, right: 0, top: `${(1 - v / maxVal) * maxH}px`, height: 1, background: 'var(--border-light)' }} />
        ))}

        {/* Bars */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: maxH }}>
          {data.map((d, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', gap: 2, alignItems: 'flex-end', justifyContent: 'center' }}>
              <div style={{ flex: 1, height: animated ? `${(d.send / maxVal) * maxH}px` : '0px', background: 'var(--primary)', borderRadius: '3px 3px 0 0', transition: `height .6s cubic-bezier(.22,1,.36,1) ${i * 0.06}s`, minWidth: 8, maxWidth: 18 }} />
              <div style={{ flex: 1, height: animated ? `${(d.recv / maxVal) * maxH}px` : '0px', background: 'var(--accent)', borderRadius: '3px 3px 0 0', transition: `height .6s cubic-bezier(.22,1,.36,1) ${i * 0.06 + 0.03}s`, minWidth: 8, maxWidth: 18 }} />
            </div>
          ))}
        </div>

        {/* X labels */}
        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
          {data.map((d, i) => (
            <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 10, color: 'var(--text-dim)', fontFamily: 'var(--font-head)', fontWeight: 600 }}>
              {d.day}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function StatsPage() {
  const [range, setRange] = useState<Range>('Last 7 Days')
  useBackButton(() => {})

  const totalSend = DATA_7.reduce((s, d) => s + d.send, 0)
  const totalRecv = DATA_7.reduce((s, d) => s + d.recv, 0)

  return (
    <div className="app-shell">
      <div style={{ background: 'linear-gradient(160deg, #0d2e1e 0%, #1a6b4a 60%)', padding: '52px 20px 20px', flexShrink: 0 }}>
        <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 900, color: '#fff', margin: 0 }}>Statistics</h2>
      </div>

      <div className="screen-scroll" style={{ padding: '20px 20px 0' }}>
        {/* Range pills */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto', paddingBottom: 2 }}>
          {RANGES.map((r) => (
            <button key={r} onClick={() => setRange(r)} style={{
              height: 32, padding: '0 14px', borderRadius: 99, whiteSpace: 'nowrap',
              border: range === r ? 'none' : '1.5px solid var(--border)',
              background: range === r ? 'var(--primary)' : 'transparent',
              fontFamily: 'var(--font-head)', fontSize: 12, fontWeight: 700,
              color: range === r ? '#fff' : 'var(--text-sub)', cursor: 'pointer', flexShrink: 0,
            }}>
              {r}
            </button>
          ))}
        </div>

        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Total Sent', amount: totalSend, color: 'var(--primary)', icon: '↑' },
            { label: 'Total Received', amount: totalRecv, color: 'var(--blue)', icon: '↓' },
          ].map((s) => (
            <div key={s.label} className="card" style={{ padding: '16px' }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: s.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8, fontWeight: 800, color: s.color }}>
                {s.icon}
              </div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--text-sub)', margin: '0 0 4px' }}>{s.label}</p>
              <p style={{ fontFamily: 'var(--font-head)', fontSize: 16, fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                {format.currency(s.amount)}
              </p>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div className="card" style={{ padding: '20px', marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h4 style={{ fontFamily: 'var(--font-head)', fontSize: 15, fontWeight: 800, color: 'var(--text)', margin: 0 }}>Activity</h4>
            <div style={{ display: 'flex', gap: 12 }}>
              {[{ label: 'Sent', color: 'var(--primary)' }, { label: 'Received', color: 'var(--accent)' }].map((l) => (
                <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 99, background: l.color }} />
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--text-sub)' }}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>
          <BarChart data={DATA_7} />
        </div>

        {/* Category breakdown */}
        <div className="card" style={{ padding: '20px', marginBottom: 20 }}>
          <h4 style={{ fontFamily: 'var(--font-head)', fontSize: 15, fontWeight: 800, color: 'var(--text)', margin: '0 0 16px' }}>Spending by Category</h4>
          {CATEGORIES.map((c) => (
            <div key={c.label} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>{c.icon}</span>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text)' }}>{c.label}</span>
                </div>
                <span style={{ fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{c.pct}%</span>
              </div>
              <div style={{ height: 6, borderRadius: 99, background: 'var(--border)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${c.pct}%`, background: c.color, borderRadius: 99, transition: 'width .8s cubic-bezier(.22,1,.36,1)' }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ height: 88 }} />
      </div>

      <BottomNav />
    </div>
  )
}
