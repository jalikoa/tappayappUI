import React, { type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuthContext } from '../context/AuthContext'
import { ROUTES } from '../utils/constants'

// ── Page imports (lazy-loaded for performance) ──────────────────────────────
import { lazy, Suspense } from 'react'

const SplashPage       = lazy(() => import('../pages/SplashPage'))
const OnboardingPage   = lazy(() => import('../pages/OnboardingPage'))
const LoginPage        = lazy(() => import('../pages/LoginPage'))
const SignupPage        = lazy(() => import('../pages/SignupPage'))
const OTPPage          = lazy(() => import('../pages/OTPPage'))
const ForgotPassword   = lazy(() => import('../pages/ForgotPasswordPage'))
const ResetPassword    = lazy(() => import('../pages/ResetPasswordPage'))
const HomePage         = lazy(() => import('../pages/HomePage'))
const HistoryPage      = lazy(() => import('../pages/HistoryPage'))
const StatsPage        = lazy(() => import('../pages/StatsPage'))
const QRScanPage       = lazy(() => import('../pages/QRScanPage'))
const PaymentPage      = lazy(() => import('../pages/PaymentPage'))
const SendPage         = lazy(() => import('../pages/SendPage'))
const ReceivePage      = lazy(() => import('../pages/ReceivePage'))
const TopUpPage        = lazy(() => import('../pages/TopUpPage'))
const ProfilePage      = lazy(() => import('../pages/ProfilePage'))
const NotificationsPage = lazy(() => import('../pages/NotificationsPage'))
const SettingsPage     = lazy(() => import('../pages/SettingsPage'))

// ── Loading fallback ────────────────────────────────────────────────────────

function PageLoader() {
  return (
    <div className="app-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--primary-dim)', borderTopColor: 'var(--primary)', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )
}

// ── Protected route ─────────────────────────────────────────────────────────

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthContext()
  const location = useLocation()

  if (isLoading) return <PageLoader />
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }
  return <>{children}</>
}

// ── Public-only route (redirect logged-in users away from login/signup) ────

function PublicRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthContext()
  if (isLoading) return <PageLoader />
  if (isAuthenticated) return <Navigate to={ROUTES.HOME} replace />
  return <>{children}</>
}

// ── Router ───────────────────────────────────────────────────────────────────

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route path={ROUTES.SPLASH} element={<SplashPage />} />
          <Route path={ROUTES.ONBOARDING} element={<OnboardingPage />} />
          <Route path={ROUTES.OTP} element={<OTPPage />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />

          {/* Public-only (redirect if already logged in) */}
          <Route path={ROUTES.LOGIN} element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path={ROUTES.SIGNUP} element={<PublicRoute><SignupPage /></PublicRoute>} />

          {/* Protected */}
          <Route path={ROUTES.HOME} element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path={ROUTES.HISTORY} element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
          <Route path={ROUTES.STATS} element={<ProtectedRoute><StatsPage /></ProtectedRoute>} />
          <Route path={ROUTES.QR_SCAN} element={<ProtectedRoute><QRScanPage /></ProtectedRoute>} />
          <Route path={ROUTES.PAYMENT} element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
          <Route path={ROUTES.SEND} element={<ProtectedRoute><SendPage /></ProtectedRoute>} />
          <Route path={ROUTES.RECEIVE} element={<ProtectedRoute><ReceivePage /></ProtectedRoute>} />
          <Route path={ROUTES.TOPUP} element={<ProtectedRoute><TopUpPage /></ProtectedRoute>} />
          <Route path={ROUTES.PROFILE} element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path={ROUTES.NOTIFICATIONS} element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
          <Route path={ROUTES.SETTINGS} element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
