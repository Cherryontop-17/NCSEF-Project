/** Anonymous participant codes: 3 letters + 4 digits, no vowels so no words form. */
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'

export function generateParticipantCode(): string {
  const arr = new Uint32Array(7)
  crypto.getRandomValues(arr)
  let out = ''
  for (let i = 0; i < 3; i++) out += LETTERS[arr[i] % LETTERS.length]
  out += '-'
  for (let i = 3; i < 7; i++) out += String(arr[i] % 10)
  return out
}

export function normalizeCode(raw: string): string {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (s.length === 7) return `${s.slice(0, 3)}-${s.slice(3)}`
  return s
}

export function isValidCode(code: string): boolean {
  return /^[A-Z]{3}-\d{4}$/.test(code)
}

export function newId(): string {
  return crypto.randomUUID()
}
