import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import DynamicParamsForm from '../DynamicParamsForm.vue'

describe('DynamicParamsForm', () => {
  const params = {
    period: { name: 'period', type: 'number', required: true, description: 'Period', default: 20 },
    useAdj: { name: 'useAdj', type: 'boolean', required: false, description: 'Use adjusted', default: true },
    mode: { name: 'mode', type: 'string', enum: ['fast', 'slow'], required: false, description: 'Mode', default: 'fast' },
    note: { name: 'note', type: 'string', required: false, description: 'Note', default: '' }
  }

  it('renders form fields correctly', () => {
    const wrapper = mount(DynamicParamsForm, { props: { params } })
    
    // Check if form elements exist (without specific name attributes)
    expect(wrapper.find('input[type="number"]').exists()).toBe(true)
    expect(wrapper.find('input[type="checkbox"]').exists()).toBe(true)
    expect(wrapper.find('select').exists()).toBe(true)
    expect(wrapper.find('input[type="text"]').exists()).toBe(true)
  })

  it('emits submit event with form data', async () => {
    const wrapper = mount(DynamicParamsForm, { props: { params } })
    
    // Wait for component to initialize
    await wrapper.vm.$nextTick()
    
    // Find inputs by type and set values
    await wrapper.find('input[type="number"]').setValue(20)
    await wrapper.find('input[type="checkbox"]').setValue(false)
    await wrapper.find('select').setValue('slow')
    await wrapper.find('input[type="text"]').setValue('Test note')
    
    await wrapper.find('form').trigger('submit')
    
    const payload = wrapper.emitted('submit')?.[0]?.[0] as any
    expect(payload.period).toBe(20)
    expect(payload.mode).toBe('slow')
  })

  it('validates required fields', async () => {
    const wrapper = mount(DynamicParamsForm, { props: { params } })
    
    // Wait for component to initialize
    await wrapper.vm.$nextTick()
    
    // Clear required field
    await wrapper.find('input[type="number"]').setValue('')
    
    await wrapper.find('form').trigger('submit')
    
    expect(wrapper.emitted('submit')).toBeFalsy()
  })
}) 