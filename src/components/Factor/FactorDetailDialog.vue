<template>
  <el-dialog
    v-model="dialogVisible"
    :title="factor ? `因子详情 - ${factor.name}` : '因子详情'"
    width="800px"
    :before-close="handleClose"
  >
    <div v-if="factor" class="factor-detail">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="因子名称">{{ factor.name }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ factor.category }}</el-descriptions-item>
        <el-descriptions-item label="版本">{{ factor.version }}</el-descriptions-item>
        <el-descriptions-item label="作者">{{ factor.author }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag
            :type="factor.status === 'active' ? 'success' : factor.status === 'draft' ? 'warning' : 'info'"
            size="small"
          >
            {{ factor.status === 'active' ? '激活' : factor.status === 'draft' ? '草稿' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formattedCreatedAt }}</el-descriptions-item>
        <el-descriptions-item label="更新时间" :span="2">{{ formattedUpdatedAt }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ factor.description }}</el-descriptions-item>
      </el-descriptions>

      <!-- 因子参数 -->
      <el-divider>因子参数</el-divider>
      <el-table :data="factor.parameters" style="width: 100%">
        <el-table-column prop="name" label="参数名" />
        <el-table-column prop="type" label="类型" />
        <el-table-column prop="default" label="默认值" />
        <el-table-column prop="required" label="必填">
          <template #default="{ row }">
            <el-tag :type="row.required ? 'danger' : 'info'" size="small">
              {{ row.required ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
      </el-table>
    </div>
    <el-empty v-else description="暂无因子信息" />

    <template #footer>
      <el-button @click="handleClose">关闭</el-button>
      <el-button type="primary" @click="handleEdit">编辑</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { Factor } from '@/modules/factor'

interface Props {
  visible: boolean
  factor: Factor | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'update', factorName: string, factor: Partial<Factor>): void
}>()

const dialogVisible = ref(props.visible)

const pad = (value: number) => value.toString().padStart(2, '0')

const formatDateTime = (value?: string) => {
  if (!value) return '--'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  const yyyy = date.getFullYear()
  const MM = pad(date.getMonth() + 1)
  const dd = pad(date.getDate())
  const HH = pad(date.getHours())
  const mm = pad(date.getMinutes())
  const ss = pad(date.getSeconds())
  return `${yyyy}-${MM}-${dd} ${HH}:${mm}:${ss}`
}

const formattedCreatedAt = computed(() => formatDateTime(props.factor?.created_at))
const formattedUpdatedAt = computed(() => formatDateTime(props.factor?.updated_at))

watch(() => props.visible, (val) => {
  dialogVisible.value = val
})

watch(dialogVisible, (val) => {
  emit('update:visible', val)
})

const handleClose = () => {
  dialogVisible.value = false
}

const handleEdit = () => {
  if (props.factor) {
    emit('update', props.factor.name, props.factor)
  }
  dialogVisible.value = false
}
</script>

<style scoped>
.factor-detail {
  padding: 20px 0;
}
</style>


