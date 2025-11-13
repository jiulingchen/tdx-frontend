<script setup lang="ts">
import { computed } from 'vue'
import type { Factor } from '@/modules/factor/types/factorModelTypes'

interface Props {
  factor: Factor | null
  visible: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'edit', factor: Factor): void
}>()

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => {
    if (!val) {
      emit('close')
    }
  }
})

function handleEdit() {
  if (props.factor) {
    emit('edit', props.factor)
  }
}
</script>

<template>
  <el-drawer
    v-model="drawerVisible"
    :title="factor ? `因子详情 - ${factor.name}` : '因子详情'"
    :size="700"
    :close-on-click-modal="false"
    destroy-on-close
    class="factor-detail-drawer"
  >
    <template #header>
      <div class="drawer-header">
        <h3>{{ factor?.name || '未选择因子' }}</h3>
        <p v-if="factor?.description" class="header-desc">{{ factor.description }}</p>
      </div>
    </template>

    <div v-if="factor" class="drawer-body">
      <!-- 基本信息 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">基本信息</span>
          </div>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="因子名称">{{ factor.name }}</el-descriptions-item>
          <el-descriptions-item label="版本">
            <el-tag type="info" size="small">{{ factor.version || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="分类">
            <el-tag size="small">{{ factor.category || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="子分类">
            <span>{{ factor.subcategory || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="作者">{{ factor.author || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag
              :type="factor.status === 'active' ? 'success' : factor.status === 'draft' ? 'warning' : 'info'"
              size="small"
              effect="dark"
            >
              {{ factor.status === 'active' ? '激活' : factor.status === 'draft' ? '草稿' : '停用' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ factor.created_at ? new Date(factor.created_at).toLocaleString('zh-CN') : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ factor.updated_at ? new Date(factor.updated_at).toLocaleString('zh-CN') : '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 因子参数 -->
      <el-card v-if="factor.parameters && factor.parameters.length > 0" shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">因子参数</span>
          </div>
        </template>
        <el-table :data="factor.parameters" border stripe>
          <el-table-column prop="name" label="参数名" width="150" />
          <el-table-column prop="type" label="类型" width="100">
            <template #default="{ row }">
              <el-tag size="small" type="info">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="default" label="默认值" width="120">
            <template #default="{ row }">
              <span>{{ row.default !== undefined ? String(row.default) : '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="required" label="必填" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="row.required ? 'danger' : 'info'" size="small">
                {{ row.required ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" show-overflow-tooltip />
        </el-table>
      </el-card>

      <!-- 描述信息 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">详细描述</span>
          </div>
        </template>
        <p class="description-content">{{ factor.description || '暂无描述' }}</p>
      </el-card>
    </div>

    <el-empty v-else description="请选择因子查看详情" />

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="drawerVisible = false">关闭</el-button>
        <el-button v-if="factor" type="primary" @click="handleEdit">
          编辑因子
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

.drawer-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.header-desc {
  margin: 0;
  font-size: 13px;
  color: var(--el-text-color-regular);
  line-height: 1.5;
}

.drawer-body {
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.description-content {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-wrap;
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
    gap: 16px;
  }
}
</style>

<style>
.factor-detail-drawer .el-drawer__body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  height: calc(100% - 60px);
}

.factor-detail-drawer .drawer-body {
  flex: 1;
  overflow-y: auto;
}
</style>

