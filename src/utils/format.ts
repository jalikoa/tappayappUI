/**
 * Format Utilities
 */

export const format = {
  currency(amount: number, currency = 'KES'): string {
    return `${currency} ${amount.toLocaleString('en-KE', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`
  },

  phone(phone: string): string {
    // Mask middle digits: +254 7** *** 678
    const clean = phone.replace(/\D/g, '')
    if (clean.length < 7) return phone
    return phone.replace(/(\d{3})(\d+)(\d{3})$/, (_, a, m, b) => `${a}${'*'.repeat(m.length)}${b}`)
  },

  dateTime(dateStr: string, timeStr?: string): string {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    const d = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    return timeStr ? `${d} · ${timeStr}` : d
  },

  initials(name: string): string {
    return name
      .trim()
      .split(' ')
      .map((w) => w[0]?.toUpperCase() ?? '')
      .slice(0, 2)
      .join('')
  },

  countdown(seconds: number): string {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`
  },
}
