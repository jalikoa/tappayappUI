import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { secureStorage, STORAGE_KEYS } from '../plugins/secureStorage'
import { useAppSecurity } from '../hooks/useAppSecurity'
import { ROUTES } from '../utils/constants'
import '../styles/wpay.css'

export default function SplashPage() {
  const navigate = useNavigate()
  const { passed, isChecking } = useAppSecurity()

  useEffect(() => {
    if (isChecking) return

    if (!passed) {
      // Device failed security checks — show error and exit
      // In production: App.exitApp()
      console.error('[Security] Device failed security check')
      return
    }

    const timer = setTimeout(async () => {
      const onboarded = await secureStorage.get(STORAGE_KEYS.ONBOARDED)
      const tokenValid = await secureStorage.isTokenValid()
      if (tokenValid) {
        navigate(ROUTES.HOME, { replace: true })
      } else if (onboarded) {
        navigate(ROUTES.LOGIN, { replace: true })
      } else {
        navigate(ROUTES.ONBOARDING, { replace: true })
      }
    }, 2600)

    return () => clearTimeout(timer)
  }, [passed, isChecking, navigate])

  if (!isChecking && !passed) {
    return (
      <div className="app-shell" style={{ position: 'relative', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#0d2e1e 0%,#1a6b4a 45%,#22c55e 100%)' }} />
        <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', padding: '0 32px', color: '#fff' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Device Not Supported</h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, opacity: 0.8 }}>
            Tappay cannot run on rooted or compromised devices for your security.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Background gradient */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#0d2e1e 0%,#1a6b4a 45%,#22c55e 100%)' }} />

      {/* Decorative circles */}
      {[
        { w: 300, h: 300, top: -80, right: -80, opacity: 0.5 },
        { w: 200, h: 200, bottom: 100, left: -60, opacity: 0.3 },
        { w: 120, h: 120, bottom: 200, right: 40, opacity: 0.2 },
      ].map((c, i) => (
        <div key={i} style={{
          position: 'absolute', borderRadius: '50%',
          background: 'rgba(255,255,255,.06)',
          width: c.w, height: c.h,
          top: 'top' in c ? c.top : undefined,
          bottom: 'bottom' in c ? (c as { bottom: number }).bottom : undefined,
          left: 'left' in c ? (c as { left: number }).left : undefined,
          right: 'right' in c ? (c as { right: number }).right : undefined,
          opacity: c.opacity,
        }} />
      ))}

      {/* Content */}
      <div style={{
        position: 'relative', zIndex: 10, flex: 1,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 20,
      }}>
        {/* Logo ring */}
        <div style={{
          width: 120, height: 120, borderRadius: 30,
          background: 'rgba(255,255,255,.15)',
          backdropFilter: 'blur(12px)',
          border: '2px solid rgba(255,255,255,.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'scaleIn .6s cubic-bezier(.22,1,.36,1) both',
        }}>
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <rect x="8" y="20" width="48" height="32" rx="6" fill="white" fillOpacity=".9"/>
            <rect x="8" y="26" width="48" height="8" fill="white"/>
            <circle cx="18" cy="40" r="3" fill="rgba(26,107,74,.8)"/>
            <rect x="26" y="38" width="22" height="4" rx="2" fill="rgba(26,107,74,.4)"/>
            <path d="M42 14 L54 14 L50 22 L38 22 Z" fill="rgba(163,230,53,.5)"/>
            <circle cx="48" cy="14" r="8" fill="rgba(163,230,53,.8)"/>
            <path d="M46 14 L48 16 L52 12" stroke="#0d2e1e" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>

        {/* Text */}
        <div style={{ textAlign: 'center', animation: 'slideUp .6s cubic-bezier(.22,1,.36,1) .3s both' }}>
          <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 36, fontWeight: 900, color: '#fff', letterSpacing: -1, margin: 0 }}>
            Tappay
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 15, color: 'rgba(255,255,255,.75)', marginTop: 8 }}>
            Fast · Secure · Seamless
          </p>
        </div>

        {/* Loader bar */}
        <div style={{
          width: 48, height: 4, background: 'rgba(255,255,255,.2)',
          borderRadius: 99, overflow: 'hidden',
          animation: 'fadeIn .5s .5s both',
        }}>
          <div style={{
            height: '100%', background: '#fff', borderRadius: 99,
            animation: 'loaderFill 2.2s ease-in-out forwards .6s',
          }} />
        </div>
      </div>
    </div>
  )
}
