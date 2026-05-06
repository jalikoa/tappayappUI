import React, { type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'

// ── Page imports (lazy-loaded for performance) ──────────────────────────────
import { lazy, Suspense } from 'react'

const ServicePage       = lazy(() => import('../pages/ServicePage'))
const HomePage   = lazy(() => import('../pages/HomePage'))
const CoursesPage        = lazy(() => import('../pages/CoursesPage'))

// ── Loading fallback ────────────────────────────────────────────────────────

function PageLoader() {
  return (
    <div className="app-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--primary-dim)', borderTopColor: 'var(--primary)', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )
}

// ── Router ───────────────────────────────────────────────────────────────────

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route path={"/services"} element={<ServicePage />} />
          <Route path={"/"} element={<HomePage />} />
          <Route path={"/home"} element={<HomePage />} />
          <Route path={"/courses"} element={<CoursesPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
