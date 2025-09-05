import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThemeStore } from '../theme'

describe('theme store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    } as any)
    // mock matchMedia
    vi.stubGlobal('window', Object.assign(window, {
      matchMedia: vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })
    }))
    document.body.className = ''
  })

  it('toggles theme between light and dark', () => {
    const theme = useThemeStore()
    theme.setTheme('light')
    expect(theme.currentTheme).toBe('light')
    theme.toggleTheme()
    expect(theme.currentTheme).toBe('dark')
  })

  it('applies css variables and body class', () => {
    const theme = useThemeStore()
    theme.setTheme('dark')
    theme.applyTheme()
    expect(document.body.classList.contains('dark')).toBe(true)
  })
}) 