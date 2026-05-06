import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBackButton } from '../hooks/useBackButton'
import { BackButton } from '../components/UI'
import { ROUTES } from '../utils/constants'
import { Capacitor } from '@capacitor/core'

type ScanTab = 'scan' | 'nfc'

export default function QRScanPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<ScanTab>('scan')
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState('')

  useBackButton(() => {
    stopScan()
    navigate(-1)
  })

  // On native: start camera immediately
  useEffect(() => {
    if (Capacitor.isNativePlatform() && tab === 'scan') startScan()
    return () => stopScan()
  }, [tab])

  const startScan = async () => {
    setScanning(true)
    // In production with @capacitor-community/barcode-scanner:
    // await BarcodeScanner.checkPermission({ force: true })
    // document.querySelector('body')?.classList.add('scanner-active')
    // const result = await BarcodeScanner.startScan()
    // if (result.hasContent) handleScanResult(result.content)
  }

  const stopScan = () => {
    setScanning(false)
    // In production:
    // BarcodeScanner.stopScan()
    // document.querySelector('body')?.classList.remove('scanner-active')
  }

  const handleScanResult = (content: string) => {
    setResult(content)
    stopScan()
    // Navigate to payment with QR data
    navigate(ROUTES.PAYMENT, { state: { qrData: content } })
  }

  // Demo: simulate a scan
  const demoScan = () => {
    setTimeout(() => handleScanResult('TAPPAY-QR-STARBUCKS-15USD'), 1500)
  }

  return (
    <div className="app-shell" style={{ background: '#000' }}>
      {/* Camera / scan area */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>

        {tab === 'scan' ? (
          <>
            {/* Dim overlay */}
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.55)' }} />

            {/* QR Frame */}
            <div style={{ position: 'absolute', width: 240, height: 240, boxShadow: '0 0 0 4000px rgba(0,0,0,.55)', borderRadius: 20 }}>
              {/* Corners */}
              {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
                <div key={c} style={{
                  position: 'absolute', width: 28, height: 28,
                  top: c.includes('t') ? -1 : undefined,
                  bottom: c.includes('b') ? -1 : undefined,
                  left: c.includes('l') ? -1 : undefined,
                  right: c.includes('r') ? -1 : undefined,
                  borderTop: c.includes('t') ? '3px solid #22c55e' : undefined,
                  borderBottom: c.includes('b') ? '3px solid #22c55e' : undefined,
                  borderLeft: c.includes('l') ? '3px solid #22c55e' : undefined,
                  borderRight: c.includes('r') ? '3px solid #22c55e' : undefined,
                  borderRadius: c === 'tl' ? '3px 0 0 0' : c === 'tr' ? '0 3px 0 0' : c === 'bl' ? '0 0 0 3px' : '0 0 3px 0',
                }} />
              ))}
              {/* Scan line */}
              <div style={{
                position: 'absolute', left: 4, right: 4, height: 2,
                background: 'linear-gradient(90deg,transparent,#22c55e,#a3e635,#22c55e,transparent)',
                top: 0, animation: 'scanLine 2.2s ease-in-out infinite', borderRadius: 1,
                boxShadow: '0 0 10px 2px rgba(34,197,94,.5)',
              }} />
            </div>

            {/* Instructions */}
            <p style={{ position: 'absolute', bottom: '30%', fontFamily: 'var(--font-body)', fontSize: 14, color: 'rgba(255,255,255,.8)', textAlign: 'center' }}>
              Align QR code within the frame
            </p>

            {/* Demo button for browser */}
            {!Capacitor.isNativePlatform() && (
              <button
                onClick={demoScan}
                style={{
                  position: 'absolute', bottom: '20%',
                  background: 'var(--primary)', color: '#fff',
                  border: 'none', borderRadius: 12, padding: '12px 24px',
                  fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                }}
              >
                Simulate Scan (Demo)
              </button>
            )}
          </>
        ) : (
          /* NFC tab */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '0 32px' }}>
            {/* Two phones animation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              {[1, 2].map((n) => (
                <div key={n} style={{ width: 70, height: 120, borderRadius: 14, background: 'linear-gradient(160deg,#1a6b4a,#22c55e)', border: '2px solid rgba(255,255,255,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2">
                    <path d="M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z"/><circle cx="12" cy="18" r="1"/>
                  </svg>
                  {/* Pulse rings */}
                  {[1, 2].map((r) => (
                    <div key={r} style={{
                      position: 'absolute', borderRadius: '50%', border: '2px solid rgba(34,197,94,.6)',
                      width: 60 + r * 30, height: 60 + r * 30,
                      animation: `nfcPulse 1.8s ease-out ${r * 0.4}s infinite`,
                    }} />
                  ))}
                </div>
              ))}
            </div>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ fontFamily: 'var(--font-head)', fontSize: 18, fontWeight: 800, color: '#fff', marginBottom: 8 }}>
                Tap to Pay via NFC
              </h3>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'rgba(255,255,255,.7)', lineHeight: 1.6 }}>
                Hold your phone close to the payment terminal
              </p>
            </div>
          </div>
        )}

        {/* Top nav overlay */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '52px 20px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <BackButton dark onClick={() => { stopScan(); navigate(-1) }} />
          <span style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 800, color: '#fff' }}>
            {tab === 'scan' ? 'Scan to Pay' : 'NFC Pay'}
          </span>
          <div style={{ width: 38 }} />
        </div>
      </div>

      {/* Bottom tab switcher */}
      <div style={{ background: 'var(--surface)', padding: '16px 20px 32px', flexShrink: 0 }}>
        <div style={{ display: 'flex', background: 'var(--surface-2)', borderRadius: 14, padding: 4, marginBottom: 16 }}>
          {(['scan', 'nfc'] as ScanTab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, height: 40, borderRadius: 10,
              border: 'none', cursor: 'pointer',
              background: tab === t ? 'var(--primary)' : 'transparent',
              fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700,
              color: tab === t ? '#fff' : 'var(--text-sub)',
              transition: 'all .2s', textTransform: 'uppercase',
            }}>
              {t === 'scan' ? '📷 QR Scan' : '📡 NFC'}
            </button>
          ))}
        </div>
        <p style={{ textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-sub)' }}>
          {tab === 'scan' ? 'Point camera at a QR code to pay' : 'Bring device near payment terminal'}
        </p>
      </div>
    </div>
  )
}
