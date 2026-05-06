/**
 * Validation Utilities
 */

export const validation = {
  phone(value: string): string | null {
    if (!value) return 'Phone number is required'
    if (value.replace(/\D/g, '').length < 7) return 'Enter a valid phone number'
    return null
  },

  password(value: string): string | null {
    if (!value) return 'Password is required'
    if (value.length < 8) return 'Password must be at least 8 characters'
    return null
  },

  passwordStrength(value: string): { score: number; label: string; color: string } {
    let score = 0
    if (value.length >= 8) score++
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++
    if (/[0-9]/.test(value)) score++
    if (/[^A-Za-z0-9]/.test(value)) score++
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
    const colors = ['', '#ef4444', '#f97316', '#22c55e', '#16a34a']
    return { score, label: labels[score] ?? '', color: colors[score] ?? '' }
  },

  confirmPassword(pw: string, confirm: string): string | null {
    if (pw !== confirm) return 'Passwords do not match'
    return null
  },

  name(value: string): string | null {
    if (!value.trim()) return 'Name is required'
    if (value.trim().length < 2) return 'Name is too short'
    return null
  },

  amount(value: string | number): string | null {
    const num = Number(value)
    if (!num || isNaN(num)) return 'Enter a valid amount'
    if (num <= 0) return 'Amount must be greater than 0'
    return null
  },

  otp(value: string, length = 6): string | null {
    if (!/^\d+$/.test(value)) return 'OTP must be digits only'
    if (value.length !== length) return `OTP must be ${length} digits`
    return null
  },
}
