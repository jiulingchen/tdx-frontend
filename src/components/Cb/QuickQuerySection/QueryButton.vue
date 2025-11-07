<template>
  <div class="query-button-container">
    <label class="form-label">&nbsp;</label>
    <el-button
      type="primary"
      size="large"
      @click="handleClick"
      :loading="loading"
      :disabled="disabled"
      class="query-button"
    >
      <el-icon><Search /></el-icon>
      {{ text }}
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useQueryButton } from '@/modules/market/QuickQuerySection/queryButton'

const props = withDefaults(defineProps<{
  loading?: boolean
  disabled?: boolean
  text?: string
}>(), {
  loading: false,
  disabled: false,
  text: '查询报价'
})

const emit = defineEmits<{
  (e: 'click'): void
}>()

const { handleClick } = useQueryButton(props, emit)
</script>

<style scoped>
.query-button-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-weight: 500;
  color: #606266;
  font-size: 14px;
  visibility: hidden;
}

.query-button {
  width: 100%;
  height: 42px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .query-button {
    height: 38px;
  }
}
</style>