<template>
  <div class="query-button-wrapper">
    <label class="form-label">&nbsp;</label>
    <el-button
      type="primary"
      size="large"
      :loading="loading"
      :disabled="disabled"
      @click="onClick"
      class="query-button"
    >
      {{ text }}
    </el-button>
  </div>
</template>

<script setup lang="ts">
// 直接解构props，避免未使用警告
const { loading = false, disabled = false, text = '查询' } = defineProps<{
  loading?: boolean
  disabled?: boolean
  text?: string
}>()

const emit = defineEmits<{
  (e: 'click'): void
}>()

const onClick = () => {
  emit('click')
}
</script>

<style scoped>
.query-button-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-weight: 600;
  color: #667eea;
  font-size: 14px;
  letter-spacing: 0.3px;
  visibility: hidden;
}

.query-button {
  height: 42px;
  padding: 0 28px;
  font-weight: 600;
  font-size: 15px;
  letter-spacing: 0.5px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.3);
  transition: all 0.3s ease;
  align-self: flex-end;
}

.query-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.query-button:active {
  transform: translateY(0);
}

.query-button:disabled {
  background: #c0c4cc;
  box-shadow: none;
  transform: none;
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .form-label {
    font-size: 13px;
  }
  
  .query-button {
    height: 40px;
    padding: 0 24px;
    font-size: 14px;
  }
}
</style>