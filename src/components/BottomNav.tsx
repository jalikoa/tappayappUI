import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { ROUTES } from '../utils/constants'

const NAV_ITEMS = [
  {
    id: 'home',
    label: 'Home',
    route: ROUTES.HOME,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
  },
  {
    id: 'stats',
    label: 'Stats',
    route: ROUTES.STATS,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
  },
  { id: 'scan', label: '', route: ROUTES.QR_SCAN, isCenter: true },
  {
    id: 'history',
    label: 'History',
    route: ROUTES.HISTORY,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
  },
  {
    id: 'profile',
    label: 'Profile',
    route: ROUTES.PROFILE,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
]

export function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <nav className="nav-bar">
      {NAV_ITEMS.map((item) =>
        item.isCenter ? (
          <button
            key={item.id}
            className="nav-center-btn"
            onClick={() => navigate(item.route)}
            aria-label="Scan QR"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
              <path d="M14 14h2v2h-2z M18 14h2 M14 18h2 M18 18h2 M18 22v-2 M22 18h-2"/>
            </svg>
          </button>
        ) : (
          <button
            key={item.id}
            className={`nav-item${location.pathname === item.route ? ' active' : ''}`}
            onClick={() => navigate(item.route)}
            style={{ color: location.pathname === item.route ? 'var(--primary)' : 'var(--text-dim)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        )
      )}
    </nav>
  )
}
