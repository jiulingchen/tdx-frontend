<script setup lang="ts">
import { computed, reactive, watch, toRaw } from 'vue'

interface FieldSchema {
  name: string
  type?: string
  required?: boolean
  description?: string
  default?: any
  enum?: any[]
}

const props = defineProps<{
  params?: Record<string, FieldSchema>
  modelValue?: Record<string, any>
}>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: Record<string, any>): void
  (e: 'submit', v: Record<string, any>): void
}>()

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
</script>

<template>
  <form class="dyn-form" @submit.prevent="onSubmit">
    <div v-for="[key, field] in fields" :key="key" class="row">
      <label class="label">
        <span>{{ key }}</span>
        <span v-if="field.required" class="req">*</span>
      </label>
      <div class="control">
        <select v-if="field.enum && field.enum.length" v-model="formState[key]">
          <option v-for="opt in field.enum" :key="String(opt)" :value="opt">{{ String(opt) }}</option>
        </select>
        <template v-else>
          <input v-if="(field.type || '').toLowerCase() === 'number' || (field.type || '').toLowerCase() === 'integer'" type="number" v-model.number="formState[key]" />
          <input v-else-if="(field.type || '').toLowerCase() === 'boolean'" type="checkbox" v-model="formState[key]" />
          <input v-else type="text" v-model="formState[key]" />
        </template>
        <div class="desc" v-if="field.description">{{ field.description }}</div>
        <div class="error" v-if="errors[key]">{{ errors[key] }}</div>
      </div>
    </div>
    <div class="actions">
      <button type="submit">提交参数</button>
    </div>
  </form>
</template>

<style scoped>
.dyn-form { display: flex; flex-direction: column; gap: 10px; }
.row { display: grid; grid-template-columns: 160px 1fr; gap: 10px; align-items: center; }
.label { font-weight: 600; }
.req { color: #d33; margin-left: 4px; }
.control input[type="text"], .control input[type="number"], .control select { width: 100%; padding: 6px 8px; border: 1px solid #ddd; border-radius: 6px; }
.desc { color: #888; font-size: 12px; margin-top: 4px; }
.error { color: #d33; font-size: 12px; margin-top: 4px; }
.actions { margin-top: 8px; }
</style> 