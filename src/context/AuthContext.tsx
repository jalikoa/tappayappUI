import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react'
import { getStoredUser, logout as logoutService } from '../services/auth.service'
import { secureStorage } from '../plugins/secureStorage'
import type { AuthUser, AuthState } from '../types'

// ── Context shape ───────────────────────────────────────────────────────────

interface AuthContextValue extends AuthState {
  setUser: (user: AuthUser) => void
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

// ── Provider ────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Restore session on mount
  useEffect(() => {
    async function restoreSession() {
      try {
        const tokenValid = await secureStorage.isTokenValid()
        if (tokenValid) {
          const stored = await getStoredUser()
          if (stored) setUserState(stored)
        }
      } catch {
        // Silent — user will be redirected to login
      } finally {
        setIsLoading(false)
      }
    }
    restoreSession()
  }, [])

  // Listen for session expiry from the API interceptor
  useEffect(() => {
    const handler = () => {
      setUserState(null)
    }
    window.addEventListener('tappay:session-expired', handler)
    return () => window.removeEventListener('tappay:session-expired', handler)
  }, [])

  const setUser = useCallback((u: AuthUser) => {
    setUserState(u)
  }, [])

  const logout = useCallback(async () => {
    await logoutService()
    setUserState(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const stored = await getStoredUser()
    if (stored) setUserState(stored)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens: null, // tokens live only in secure storage
        isAuthenticated: !!user,
        isLoading,
        setUser,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider')
  return ctx
}
