import { useState, useEffect, useCallback } from 'react'
import {
  checkBiometricAvailability,
  verifyBiometric,
  type BiometricType,
} from '../plugins/biometrics'

interface UseBiometricsReturn {
  available: boolean
  biometryType: BiometricType
  isVerifying: boolean
  verify: (reason?: string) => Promise<boolean>
}

export function useBiometrics(): UseBiometricsReturn {
  const [available, setAvailable] = useState(false)
  const [biometryType, setBiometryType] = useState<BiometricType>('none')
  const [isVerifying, setIsVerifying] = useState(false)

  useEffect(() => {
    checkBiometricAvailability().then((res) => {
      setAvailable(res.available)
      setBiometryType(res.biometryType)
    })
  }, [])

  const verify = useCallback(async (reason?: string): Promise<boolean> => {
    setIsVerifying(true)
    try {
      const result = await verifyBiometric(reason)
      return result.verified
    } finally {
      setIsVerifying(false)
    }
  }, [])

  return { available, biometryType, isVerifying, verify }
}
