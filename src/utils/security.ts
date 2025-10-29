const SAFE_FILENAME_REGEX = /[^a-zA-Z0-9._-]+/g

export function sanitizeHTML(input: string): string {
  if (!input) return ''
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function sanitizeFilename(name: string, fallback = 'download'): string {
  const base = (name || fallback).trim().replace(SAFE_FILENAME_REGEX, '_') || fallback
  return base.slice(0, 128)
}

export function redactSensitive(text: string | undefined): string {
  if (!text) return ''
  return String(text)
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1***')
    .replace(/(api[_-]?key\s*[:=]\s*)[A-Za-z0-9._-]+/gi, '$1***')
    .replace(/(password\s*[:=]\s*)[^\s]+/gi, '$1***')
}

export function readCsrfToken(): string | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)
  return m ? decodeURIComponent(m[1] || '') : null
} 