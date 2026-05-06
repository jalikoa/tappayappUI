import { useState, useEffect } from 'react'
import { runSecurityChecks, type SecurityCheckResult } from '../plugins/appSecurity'

interface UseAppSecurityReturn {
  securityResult: SecurityCheckResult | null
  isChecking: boolean
  passed: boolean
}

export function useAppSecurity(): UseAppSecurityReturn {
  const [securityResult, setSecurityResult] = useState<SecurityCheckResult | null>(null)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    runSecurityChecks().then((result) => {
      setSecurityResult(result)
      setIsChecking(false)
    })
  }, [])

  return {
    securityResult,
    isChecking,
    passed: securityResult?.passed ?? false,
  }
}
