import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { secureStorage, STORAGE_KEYS } from '../plugins/secureStorage'
import { useBackButton } from '../hooks/useBackButton'
import { ROUTES } from '../utils/constants'
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'

const SLIDES = [
  {
    title: 'Welcome to Tappay',
    sub: 'Your all-in-one digital wallet for fast, secure and seamless payments anywhere.',
    icon: (
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <circle cx="80" cy="80" r="60" fill="rgba(255,255,255,.08)"/>
        <rect x="36" y="56" width="88" height="56" rx="10" fill="rgba(255,255,255,.15)" stroke="rgba(255,255,255,.4)" strokeWidth="2"/>
        <rect x="36" y="68" width="88" height="14" fill="rgba(255,255,255,.2)"/>
        <circle cx="52" cy="88" r="6" fill="rgba(163,230,53,.8)"/>
        <rect x="66" y="85" width="40" height="6" rx="3" fill="rgba(255,255,255,.4)"/>
        <rect x="66" y="95" width="24" height="4" rx="2" fill="rgba(255,255,255,.2)"/>
        <path d="M110 44 L126 44 L121 56 L105 56 Z" fill="rgba(163,230,53,.5)"/>
        <circle cx="118" cy="44" r="8" fill="rgba(163,230,53,.7)"/>
        <path d="M116 44 L118 46 L122 42" stroke="#0d2e1e" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    title: 'Easy Transfers',
    sub: 'Send and receive money instantly. Top up your wallet and track every transaction in real-time.',
    icon: (
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <circle cx="80" cy="80" r="60" fill="rgba(255,255,255,.08)"/>
        <circle cx="52" cy="80" r="24" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.3)" strokeWidth="2"/>
        <circle cx="108" cy="80" r="24" fill="rgba(163,230,53,.15)" stroke="rgba(163,230,53,.4)" strokeWidth="2"/>
        <path d="M68 80 L92 80" stroke="rgba(255,255,255,.6)" strokeWidth="2.5" strokeDasharray="4 3"/>
        <path d="M86 74 L92 80 L86 86" stroke="rgba(163,230,53,.9)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M74 86 L68 80 L74 74" stroke="rgba(255,255,255,.7)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <text x="52" y="84" textAnchor="middle" fill="white" fontSize="11" fontWeight="700" fontFamily="Nunito">₹</text>
        <text x="108" y="84" textAnchor="middle" fill="#a3e635" fontSize="11" fontWeight="700" fontFamily="Nunito">$</text>
      </svg>
    ),
  },
  {
    title: "Let's Get Started",
    sub: 'Pay bills, scan QR codes, and manage all your finances from one powerful app.',
    icon: (
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <circle cx="80" cy="80" r="60" fill="rgba(255,255,255,.08)"/>
        <rect x="54" y="44" width="52" height="72" rx="8" fill="rgba(255,255,255,.15)" stroke="rgba(255,255,255,.35)" strokeWidth="2"/>
        <rect x="58" y="52" width="44" height="56" rx="4" fill="rgba(26,107,74,.6)"/>
        <rect x="66" y="60" width="10" height="10" rx="1" fill="rgba(255,255,255,.8)"/>
        <rect x="80" y="60" width="10" height="10" rx="1" fill="rgba(255,255,255,.8)"/>
        <rect x="66" y="74" width="10" height="10" rx="1" fill="rgba(255,255,255,.8)"/>
        <rect x="80" y="74" width="4" height="4" rx=".5" fill="rgba(163,230,53,.9)"/>
        <rect x="86" y="74" width="4" height="4" rx=".5" fill="rgba(163,230,53,.9)"/>
        <rect x="80" y="80" width="4" height="4" rx=".5" fill="rgba(163,230,53,.9)"/>
        <circle cx="116" cy="52" r="16" fill="rgba(163,230,53,.9)"/>
        <path d="M110 52 L114 56 L122 47" stroke="#0d2e1e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
]

export default function OnboardingPage() {
  const [slide, setSlide] = useState(0)
  const navigate = useNavigate()

  // Android back on first slide exits app; on later slides goes back a slide
  useBackButton(() => {
    if (slide > 0) {
      setSlide((s) => s - 1)
    } else if (Capacitor.isNativePlatform()) {
      App.exitApp()
    }
  })

  const next = () => {
    if (slide < SLIDES.length - 1) {
      setSlide((s) => s + 1)
    }
  }

  const finish = async () => {
    await secureStorage.set(STORAGE_KEYS.ONBOARDED, 'true')
    navigate(ROUTES.LOGIN)
  }

  const current = SLIDES[slide]

  return (
    <div className="app-shell" style={{ background: 'var(--bg)' }}>
      {/* Illustration area */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(160deg,#0f2d1e 0%,#1a6b4a 60%,#2d9e6a 100%)',
        minHeight: 0,
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at 60% 40%, rgba(163,230,53,.15) 0%, transparent 70%)',
        }} />
        <div key={slide} style={{ position: 'relative', zIndex: 1, animation: 'scaleIn .4s cubic-bezier(.22,1,.36,1)' }}>
          {current.icon}
        </div>
      </div>

      {/* Bottom card */}
      <div style={{
        background: 'var(--bg)', borderRadius: '28px 28px 0 0',
        padding: '32px 28px 48px', marginTop: -24, flexShrink: 0,
      }}>
        {/* Dots */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
          {SLIDES.map((_, i) => (
            <div key={i} style={{
              height: 8, borderRadius: 99,
              width: i === slide ? 24 : 8,
              background: i === slide ? 'var(--primary)' : 'var(--border)',
              transition: 'all .35s cubic-bezier(.22,1,.36,1)',
            }} />
          ))}
        </div>

        {/* Text */}
        <div key={`text-${slide}`} style={{ animation: 'slideUp .4s cubic-bezier(.22,1,.36,1)' }}>
          <h2 style={{
            fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 900,
            color: 'var(--text)', marginBottom: 12, textAlign: 'center',
          }}>
            {current.title}
          </h2>
          <p style={{
            fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--text-sub)',
            lineHeight: 1.6, textAlign: 'center', marginBottom: 32,
          }}>
            {current.sub}
          </p>
        </div>

        {/* Actions */}
        {slide < SLIDES.length - 1 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button className="btn btn-primary" onClick={next}>Next</button>
            <button
              className="btn btn-ghost"
              style={{ height: 44, fontSize: 14, color: 'var(--text-sub)' }}
              onClick={finish}
            >
              Skip
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button className="btn btn-primary" onClick={finish}>Get Started</button>
            <button
              className="btn btn-outline"
              style={{ height: 50 }}
              onClick={() => navigate(ROUTES.LOGIN)}
            >
              Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
