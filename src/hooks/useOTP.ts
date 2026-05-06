/**
 * useOTP
 *
 * Manages OTP input state, countdown timer, auto-submit, and resend logic.
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { OTP_LENGTH, OTP_RESEND_COOLDOWN } from '../utils/constants'

interface UseOTPReturn {
  otp: string[]
  inputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>
  countdown: number
  isComplete: boolean
  error: string
  setError: (err: string) => void
  handleChange: (idx: number, val: string) => void
  handleKeyDown: (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => void
  handlePaste: (e: React.ClipboardEvent) => void
  resetOtp: () => void
  resetCountdown: () => void
}

export function useOTP(
  onComplete: (code: string) => void,
  length = OTP_LENGTH
): UseOTPReturn {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(''))
  const [countdown, setCountdown] = useState(OTP_RESEND_COOLDOWN)
  const [error, setError] = useState('')
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (countdown <= 0) return
    const t = setInterval(() => setCountdown((c) => c - 1), 1000)
    return () => clearInterval(t)
  }, [countdown])

  const handleChange = useCallback(
    (idx: number, val: string) => {
      const digit = val.replace(/\D/g, '').slice(-1)
      const next = [...otp]
      next[idx] = digit
      setOtp(next)
      setError('')
      if (digit && idx < length - 1) {
        inputRefs.current[idx + 1]?.focus()
      }
      if (next.every((d) => d) && digit) {
        onComplete(next.join(''))
      }
    },
    [otp, length, onComplete]
  )

  const handleKeyDown = useCallback(
    (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
        inputRefs.current[idx - 1]?.focus()
      }
    },
    [otp]
  )

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
      if (!text) return
      const next = Array(length).fill('')
      text.split('').forEach((ch, i) => { next[i] = ch })
      setOtp(next)
      if (text.length === length) {
        onComplete(text)
      } else {
        inputRefs.current[text.length]?.focus()
      }
      e.preventDefault()
    },
    [length, onComplete]
  )

  const resetOtp = useCallback(() => {
    setOtp(Array(length).fill(''))
    setError('')
    setTimeout(() => inputRefs.current[0]?.focus(), 50)
  }, [length])

  const resetCountdown = useCallback(() => {
    setCountdown(OTP_RESEND_COOLDOWN)
    resetOtp()
  }, [resetOtp])

  return {
    otp,
    inputRefs,
    countdown,
    isComplete: otp.every((d) => d !== ''),
    error,
    setError,
    handleChange,
    handleKeyDown,
    handlePaste,
    resetOtp,
    resetCountdown,
  }
}
