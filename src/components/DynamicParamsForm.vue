<script setup lang="ts">
import {defineEmits, defineProps} from 'vue'
import {useDynamicParamsForm} from '@/modules/ui/DynamicParamsForm'
import '@/assets/styles/components/DynamicParamsForm.css'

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

// 修改 emit 定义以解决类型不匹配问题
const emit = defineEmits(['update:modelValue', 'submit', 'change'])

// 使用组合式函数
const {
  fields,
  formState,
  errors,
  clearErrors,
  validate,
  onSubmit
} = useDynamicParamsForm(props, emit)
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
