import { computed, reactive, watch, toRaw } from 'vue'

interface FieldSchema {
  name: string
  type?: string
  required?: boolean
  description?: string
  default?: any
  enum?: any[]
}

// 更新 emit 函数的类型定义，使其兼容 Vue 的 emit 类型
export function useDynamicParamsForm(
  props: { params?: Record<string, FieldSchema>; modelValue?: Record<string, any> }, 
  emit: (event: 'update:modelValue' | 'submit' | 'change', ...args: any[]) => void
) {
  const fields = computed<[string, FieldSchema][]>(() => Object.entries(props.params || {}))

  const formState = reactive<Record<string, any>>({})
  const errors = reactive<Record<string, string>>({})

  // initialize defaults
  const initFromProps = () => {
    const next: Record<string, any> = {}
    for (const [key, field] of fields.value) {
      if (props.modelValue && key in props.modelValue!) {
        next[key] = (props.modelValue as any)[key]
      } else if (field.default !== undefined) {
        next[key] = field.default
      } else if ((field.type || '').toLowerCase() === 'boolean') {
        next[key] = false
      } else if ((field.type || '').toLowerCase() === 'number' || (field.type || '').toLowerCase() === 'integer') {
        next[key] = 0
      } else {
        next[key] = ''
      }
    }
    Object.assign(formState, next)
    clearErrors()
    emit('update:modelValue', { ...toRaw(formState) })
  }

  // 监听表单状态变化并触发 change 事件
  watch(
    () => formState,
    (newVal) => {
      emit('change', { ...toRaw(newVal) })
    },
    { deep: true }
  )

  watch(() => props.params, initFromProps, { immediate: true })
  watch(() => props.modelValue, (v) => {
    if (!v) return
    for (const k of Object.keys(v)) formState[k] = (v as any)[k]
  })

  function clearErrors() {
    for (const k of Object.keys(errors)) delete errors[k]
  }

  function validate(): boolean {
    clearErrors()
    for (const [key, field] of fields.value) {
      const t = (field.type || '').toLowerCase()
      const val = formState[key]
      if (field.required) {
        const isEmpty = val === undefined || val === null || (typeof val === 'string' && val.trim() === '')
        if (isEmpty) {
          errors[key] = '必填项'
          continue
        }
      }
      if (t === 'number' || t === 'integer') {
        if (val !== '' && typeof val !== 'number') {
          errors[key] = '必须为数字'
          continue
        }
      }
      if (t === 'boolean') {
        if (typeof val !== 'boolean') {
          errors[key] = '必须为布尔值'
          continue
        }
      }
      if (field.enum && field.enum.length) {
        if (!field.enum.includes(val)) {
          errors[key] = '不在可选项内'
          continue
        }
      }
    }
    return Object.keys(errors).length === 0
  }

  const onSubmit = () => {
    if (!validate()) return
    emit('submit', { ...toRaw(formState) })
  }

  return {
    fields,
    formState,
    errors,
    clearErrors,
    validate,
    onSubmit
  }
}