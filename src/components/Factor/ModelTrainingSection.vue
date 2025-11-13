<template>
  <div class="model-training-section">
    <el-row :gutter="20">
      <!-- 左侧：模型配置 -->
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span>模型训练配置</span>
          </template>

          <el-form :model="trainingForm" label-width="120px">
            <el-form-item label="模型名称" required>
              <el-input v-model="trainingForm.modelName" placeholder="请输入模型名称" />
            </el-form-item>

            <el-form-item label="选择因子" required>
              <el-select
                v-model="trainingForm.factors"
                multiple
                placeholder="请选择因子"
                style="width: 100%"
              >
                <el-option
                  v-for="factor in factors"
                  :key="factor.id || factor.name"
                  :label="factor.name"
                  :value="factor.name"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="训练方法" required>
              <el-select v-model="trainingForm.method" placeholder="请选择训练方法" style="width: 100%">
                <el-option label="线性回归" value="linear" />
                <el-option label="Ridge回归" value="ridge" />
                <el-option label="Lasso回归" value="lasso" />
                <el-option label="Elastic Net" value="elastic_net" />
                <el-option label="随机森林" value="random_forest" />
                <el-option label="XGBoost" value="xgboost" />
                <el-option label="神经网络" value="neural_network" />
              </el-select>
            </el-form-item>

            <el-form-item label="训练开始日期" required>
              <el-date-picker
                v-model="trainingForm.trainStartDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>

            <el-form-item label="训练结束日期" required>
              <el-date-picker
                v-model="trainingForm.trainEndDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="loading" @click="handleTrain">
                开始训练
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 右侧：训练任务列表 -->
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span>训练任务</span>
          </template>

          <el-table :data="trainingTasks" style="width: 100%">
            <el-table-column prop="modelId" label="模型ID" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag
                  :type="row.status === 'completed' ? 'success' : row.status === 'failed' ? 'danger' : 'warning'"
                  size="small"
                >
                  {{ row.status === 'completed' ? '完成' : row.status === 'failed' ? '失败' : '训练中' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="progress" label="进度" width="150">
              <template #default="{ row }">
                <el-progress :percentage="row.progress" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="handleCheckStatus(row.modelId)">
                  查看状态
                </el-button>
                <el-button link type="primary" size="small" @click="handleEvaluate(row.modelId)">
                  评估
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 模型列表 -->
    <el-card shadow="never" style="margin-top: 20px;">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span>模型列表</span>
          <el-button size="small" @click="handleRefreshModels">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <el-table 
        :data="normalizedModels" 
        :loading="loading"
        style="width: 100%"
        empty-text="暂无模型数据"
      >
        <el-table-column prop="name" label="模型名称" min-width="180" />
        <el-table-column prop="type" label="类型" width="160">
          <template #default="{ row }">
            <el-tag size="small">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="module" label="模块" min-width="220" show-overflow-tooltip />
        <el-table-column prop="class" label="类名" min-width="200" show-overflow-tooltip />
        <el-table-column prop="description" label="描述" min-width="260" show-overflow-tooltip />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewModel(row.name)">
              查看
            </el-button>
            <el-button link type="primary" size="small" @click="handleEvaluate(row.name)">
              评估
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import type { Factor, ModelTrainingConfig } from '@/modules/factor'

interface Props {
  loading: boolean
  factors: Factor[]
  models: any[]
  trainingTasks: any[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'train', config: ModelTrainingConfig): void
  (e: 'evaluate', modelId: string, params?: any): void
  (e: 'check-status', modelId: string): void
  (e: 'load-models', params?: any): void
}>()

const trainingForm = ref<Partial<ModelTrainingConfig>>({
  modelName: '',
  factors: [],
  method: 'linear',
  trainStartDate: '',
  trainEndDate: '',
  parameters: {}
})

// 方法标签映射
const getMethodLabel = (method: string) => {
  const methodMap: Record<string, string> = {
    linear: '线性回归',
    ridge: 'Ridge回归',
    lasso: 'Lasso回归',
    elastic_net: 'Elastic Net',
    random_forest: '随机森林',
    xgboost: 'XGBoost',
    neural_network: '神经网络'
  }
  return methodMap[method] || method
}

// 格式化日期
const formatDate = (date: string | Date | null | undefined) => {
  if (!date) return '-'
  try {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return String(date)
  }
}

// 刷新模型列表
const handleRefreshModels = () => {
  emit('load-models')
}

const handleTrain = () => {
  if (!trainingForm.value.modelName) {
    ElMessage.warning('请输入模型名称')
    return
  }
  if (!trainingForm.value.factors || trainingForm.value.factors.length === 0) {
    ElMessage.warning('请选择至少一个因子')
    return
  }
  if (!trainingForm.value.trainStartDate || !trainingForm.value.trainEndDate) {
    ElMessage.warning('请选择训练日期范围')
    return
  }
  
  const config: ModelTrainingConfig = {
    modelName: trainingForm.value.modelName,
    factors: trainingForm.value.factors as string[],
    target: 'return', // 默认目标变量
    method: trainingForm.value.method || 'linear',
    parameters: trainingForm.value.parameters || {},
    trainStartDate: typeof trainingForm.value.trainStartDate === 'string' 
      ? trainingForm.value.trainStartDate 
      : (trainingForm.value.trainStartDate as any)?.toISOString()?.split('T')[0] || '',
    trainEndDate: typeof trainingForm.value.trainEndDate === 'string'
      ? trainingForm.value.trainEndDate
      : (trainingForm.value.trainEndDate as any)?.toISOString()?.split('T')[0] || ''
  }
  
  emit('train', config)
}

const handleEvaluate = (modelId: string) => {
  emit('evaluate', modelId)
}

const handleCheckStatus = (modelId: string) => {
  emit('check-status', modelId)
}

const handleViewModel = (modelId: string) => {
  // 可以打开模型详情对话框
  ElMessage.info('查看模型详情功能待实现')
}

// 将后端返回的“可用模型模板”列表标准化为表格展示结构
const normalizedModels = computed(() => {
  const list = Array.isArray(props.models) ? props.models : []
  return list.map((m: any) => ({
    name: m?.name ?? '-',
    type: m?.type ?? '-',
    module: m?.module ?? '-',
    class: m?.class ?? '-',
    description: m?.description ?? '-'
  }))
})

onMounted(() => {
  emit('load-models')
})
</script>

<style scoped>
.model-training-section {
  padding: 20px;
}
</style>

