export function sanitizeInput(input: unknown, maxLength = 1000): string {
  if (typeof input !== 'string') return ''
  return input.replace(/[<>]/g, '').trim().substring(0, maxLength)
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
