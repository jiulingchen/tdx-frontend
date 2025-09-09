import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import StrategyList from '../StrategyList.vue'

vi.mock('../../modules/strategy', () => ({
  strategyApi: {
    listDetail: vi.fn().mockResolvedValue({ items: [
      { name: 'Alpha1', is_builtin: true, description: 'builtin', tags: ['mom'] },
      { name: 'PluginA', is_builtin: false, description: 'plugin', tags: ['rev'] },
    ] }),
    reloadModels: vi.fn().mockResolvedValue({ ok: true }),
  }
}))

vi.mock('element-plus', () => ({
  ElMessage: { success: vi.fn(), error: vi.fn() }
}))

describe('StrategyList.vue', () => {
  const VirtualListStub = {
    props: ['data'],
    template: '<div class="virt-stub"><slot v-for="it in data" :item="it" /></div>'
  }
  const global = {
    stubs: {
      'router-link': { template: '<a><slot /></a>' },
      'el-skeleton': { template: '<div class="el-skeleton"><slot name="template" /></div>' },
      'el-skeleton-item': { template: '<div class="el-skeleton-item"></div>' },
      'el-virtual-list': VirtualListStub,
    }
  } as const

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('filters by builtin/plugin and keyword', async () => {
    const wrapper = mount(StrategyList, { global })
    await wrapper.vm.$nextTick()
    await Promise.resolve()
    await wrapper.vm.$nextTick()

    // initial both visible
    expect(wrapper.findAll('.card-header h3').map(h => h.text())).toEqual(['Alpha1', 'PluginA'])

    // only builtin
    await wrapper.find('input[type="checkbox"]').setValue(true)
    expect(wrapper.findAll('.card-header h3').map(h => h.text())).toEqual(['Alpha1'])

    // switch to only plugin
    await wrapper.findAll('input[type="checkbox"]').at(0)!.setValue(false)
    await wrapper.findAll('input[type="checkbox"]').at(1)!.setValue(true)
    expect(wrapper.findAll('.card-header h3').map(h => h.text())).toEqual(['PluginA'])

    // keyword filter
    await wrapper.find('.search').setValue('Alpha')
    expect(wrapper.findAll('.card-header h3').map(h => h.text())).toEqual([])
  })

  it('calls reload and then list on refresh', async () => {
    const { strategyApi } = await import('../../modules/strategy') as any
    const wrapper = mount(StrategyList, { global })
    await wrapper.vm.$nextTick()
    await Promise.resolve()
    await wrapper.vm.$nextTick()
    await wrapper.find('button').trigger('click')
    expect(strategyApi.reloadModels).toHaveBeenCalled()
    expect(strategyApi.listDetail).toHaveBeenCalledTimes(2) // initial + after refresh
  })

  it('shows skeleton during loading', async () => {
    const { strategyApi } = await import('../../modules/strategy') as any
    strategyApi.listDetail.mockImplementationOnce(() => new Promise((r) => setTimeout(() => r({ items: [] }), 50)))
    const wrapper = mount(StrategyList, { global })
    await wrapper.vm.$nextTick()
    // immediately after mount (while promise pending), loading skeleton visible
    expect(wrapper.find('.skeleton-list').exists()).toBe(true)
  })
}) 