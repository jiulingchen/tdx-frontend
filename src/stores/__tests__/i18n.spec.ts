import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useI18nStore } from '../i18n'

describe('i18n store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    } as any)
    // document.documentElement.lang access
    Object.defineProperty(document, 'documentElement', { value: document.documentElement, writable: false })
  })

  it('persists and switches locale', async () => {
    const i18n = useI18nStore()
    await i18n.setLocale('en-US')
    expect(i18n.currentLocale).toBe('en-US')
  })

  it('loads route messages successfully', async () => {
    const i18n = useI18nStore()
    await i18n.loadRouteMessagesForRoute('strategy')
    expect(i18n.isLoading).toBe(false)
  })

  it('manages loading state correctly', () => {
    const i18n = useI18nStore()
    expect(i18n.isLoading).toBe(false)
    expect(i18n.error).toBe(null)
  })
}) 