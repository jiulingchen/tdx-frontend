import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import Home from '../Home.vue'

// 模拟i18n消息
const messages = {
  'zh-CN': {
    'home.welcome': '欢迎使用TDX交易系统',
    'home.description': '专业的量化交易平台',
    'home.totalStrategies': '策略总数',
    'home.activeStrategies': '活跃策略',
    'home.totalReturns': '总收益率',
    'home.systemStatus': '系统状态',
    'home.statusOnline': '在线',
    'home.quickActions': '快速操作',
    'home.createStrategy': '创建策略',
    'home.viewMarket': '查看市场',
    'home.runBacktest': '运行回测',
    'home.viewDocs': '查看文档',
    'home.currentLanguage': '当前语言'
  },
  'en-US': {
    'home.welcome': 'Welcome to TDX Trading System',
    'home.description': 'Professional Quantitative Trading Platform',
    'home.totalStrategies': 'Total Strategies',
    'home.activeStrategies': 'Active Strategies',
    'home.totalReturns': 'Total Returns',
    'home.systemStatus': 'System Status',
    'home.statusOnline': 'Online',
    'home.quickActions': 'Quick Actions',
    'home.createStrategy': 'Create Strategy',
    'home.viewMarket': 'View Market',
    'home.runBacktest': 'Run Backtest',
    'home.viewDocs': 'View Docs',
    'home.currentLanguage': 'Current Language'
  }
}

describe('Home.vue', () => {
  let i18n: any
  let pinia: any

  beforeEach(() => {
    // 创建Pinia实例
    pinia = createPinia()
    setActivePinia(pinia)

    // 创建i18n实例
    i18n = createI18n({
      legacy: false,
      locale: 'zh-CN',
      fallbackLocale: 'en-US',
      messages
    })

    // 模拟localStorage
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    } as any)

    // 模拟router
    vi.mock('vue-router', () => ({
      useRouter: () => ({
        push: vi.fn()
      })
    }))
  })

  it('renders welcome message in Chinese', () => {
    const wrapper = mount(Home, {
      global: {
        plugins: [pinia, i18n]
      }
    })

    expect(wrapper.find('h1').text()).toBe('欢迎使用TDX交易系统')
    expect(wrapper.find('.welcome-section p').text()).toBe('专业的量化交易平台')
  })

  it('renders statistics cards with correct labels', () => {
    const wrapper = mount(Home, {
      global: {
        plugins: [pinia, i18n]
      }
    })

    const statCards = wrapper.findAll('.stat-card h3')
    expect(statCards[0].text()).toBe('策略总数')
    expect(statCards[1].text()).toBe('活跃策略')
    expect(statCards[2].text()).toBe('总收益率')
    expect(statCards[3].text()).toBe('系统状态')
  })

  it('renders quick action buttons with correct labels', () => {
    const wrapper = mount(Home, {
      global: {
        plugins: [pinia, i18n]
      }
    })

    const actionButtons = wrapper.findAll('.action-buttons .el-button')
    expect(actionButtons[0].text()).toBe('创建策略')
    expect(actionButtons[1].text()).toBe('查看市场')
    expect(actionButtons[2].text()).toBe('运行回测')
    expect(actionButtons[3].text()).toBe('查看文档')
  })

  it('displays correct statistics values', () => {
    const wrapper = mount(Home, {
      global: {
        plugins: [pinia, i18n]
      }
    })

    const statValues = wrapper.findAll('.stat-value')
    expect(statValues[0].text()).toBe('12')
    expect(statValues[1].text()).toBe('8')
    expect(statValues[2].text()).toBe('15.6%')
    expect(statValues[3].text()).toBe('在线')
  })

  it('renders language switcher section', () => {
    const wrapper = mount(Home, {
      global: {
        plugins: [pinia, i18n]
      }
    })

    expect(wrapper.find('.language-switcher-section h3').text()).toBe('当前语言')
    expect(wrapper.findComponent({ name: 'LanguageSwitcher' })).toBeTruthy()
  })

  it('loads route messages on mount', () => {
    const mockLoadRouteMessages = vi.fn()
    const wrapper = mount(Home, {
      global: {
        plugins: [pinia, i18n],
        mocks: {
          useI18nStore: () => ({
            loadRouteMessagesForRoute: mockLoadRouteMessages
          })
        }
      }
    })

    expect(mockLoadRouteMessages).toHaveBeenCalledWith('home')
  })
}) 