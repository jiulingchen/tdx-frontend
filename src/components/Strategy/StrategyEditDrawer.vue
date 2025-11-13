<script setup lang="ts">
import { defineProps, defineEmits, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { StrategyInfo } from '@/modules/strategy/strategy'
import DynamicParamsForm from '@/components/DynamicParamsForm.vue'

const props = defineProps<{
  visible: boolean
  strategy: StrategyInfo | null
  modelValue: Record<string, any>
  running?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'update:modelValue', v: Record<string, any>): void
  (e: 'submit'): void
}>()

const paramsSchema = computed(() => props.strategy?.params || {})

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => {
    if (!val) {
      emit('close')
    }
  }
})

const handleSubmit = () => {
  if (!props.strategy) {
    ElMessage.warning('请先选择策略')
    return
  }
  emit('submit')
}

const handleClose = () => {
  emit('close')
}
</script>

<template>
  <el-drawer
    v-model="drawerVisible"
    :title="strategy ? `策略参数配置 - ${strategy.title || strategy.name}` : '策略参数配置'"
    :size="600"
    :close-on-click-modal="false"
    :close-on-press-escape="true"
    destroy-on-close
    class="strategy-edit-drawer"
  >
    <template #header>
      <div class="drawer-header">
        <div class="header-title">
          <h3>{{ strategy ? (strategy.title || strategy.name) : '未选择策略' }}</h3>
          <p v-if="strategy?.name && strategy.name !== strategy.title" class="header-id">
            ID: {{ strategy.name }}
          </p>
          <p v-if="strategy?.description" class="header-desc">
            {{ strategy.description }}
          </p>
        </div>
      </div>
    </template>

    <div class="drawer-body">
      <el-alert
        v-if="strategy"
        :title="`配置策略参数：${strategy.title || strategy.name}`"
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 20px"
      />

      <DynamicParamsForm
        v-if="strategy"
        :params="paramsSchema"
        :model-value="modelValue"
        @update:modelValue="$emit('update:modelValue', $event)"
        @submit="handleSubmit"
      />

      <el-empty v-else description="请选择策略" />
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          :loading="running"
          :disabled="!strategy"
          @click="handleSubmit"
        >
          {{ running ? '执行中...' : '执行/回测' }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<style scoped>
.drawer-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.header-title h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.header-id {
  margin: 4px 0 0 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  font-family: monospace;
}

.header-desc {
  margin: 8px 0 0 0;
  font-size: 13px;
  color: var(--el-text-color-regular);
  line-height: 1.5;
}

.drawer-body {
  padding: 20px 0;
  min-height: 200px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--el-border-color-lighter);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .drawer-body {
    padding: 16px 0;
  }
}
</style>

<style>
.strategy-edit-drawer .el-drawer__body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  height: calc(100% - 60px);
}

.strategy-edit-drawer .drawer-body {
  flex: 1;
  overflow-y: auto;
}
</style>
