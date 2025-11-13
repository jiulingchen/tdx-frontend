<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { DiscoveryConfig } from '@/modules/factor/composables/useMlFactorDiscovery'

interface Props {
  visible: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', config: DiscoveryConfig): void
}>()

const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => {
    if (!val) {
      emit('close')
    }
  }
})

// 表单数据
const formData = ref<DiscoveryConfig>({
  target_metric: 'ic',
  min_ic: 0.05,
  min_sharpe: 1.0,
  max_drawdown: -0.2,
  feature_engineering: {
    enabled: true,
    methods: ['polynomial', 'interaction']
  },
  model_selection: {
    enabled: true,
    models: ['linear', 'tree', 'neural_network']
  },
  search_strategy: 'bayesian',
  max_candidates: 100,
  max_iterations: 50,
  start_date: '',
  end_date: ''
})

// 表单验证规则
const rules = {
  min_ic: [
    { type: 'number', min: 0, max: 1, message: 'IC应在0-1之间', trigger: 'blur' }
  ],
  min_sharpe: [
    { type: 'number', min: 0, message: '夏普比率应大于0', trigger: 'blur' }
  ],
  max_candidates: [
    { type: 'number', min: 1, max: 1000, message: '候选数量应在1-1000之间', trigger: 'blur' }
  ],
  max_iterations: [
    { type: 'number', min: 1, max: 500, message: '迭代次数应在1-500之间', trigger: 'blur' }
  ]
}

const formRef = ref()

// 特征工程方法选项
const featureMethods = [
  { label: '多项式特征', value: 'polynomial' },
  { label: '交互特征', value: 'interaction' },
  { label: '变换特征', value: 'transformation' },
  { label: '降维特征', value: 'dimensionality_reduction' }
]

// 模型类型选项
const modelTypes = [
  { label: '线性模型', value: 'linear' },
  { label: '树模型', value: 'tree' },
  { label: '神经网络', value: 'neural_network' },
  { label: '集成模型', value: 'ensemble' },
  { label: '深度学习', value: 'deep_learning' }
]

// 搜索策略选项
const searchStrategies = [
  { label: '随机搜索', value: 'random' },
  { label: '网格搜索', value: 'grid' },
  { label: '贝叶斯优化', value: 'bayesian' },
  { label: '进化算法', value: 'evolutionary' }
]

function handleSubmit() {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      emit('submit', { ...formData.value })
    } else {
      ElMessage.warning('请完善表单信息')
    }
  })
}

function handleReset() {
  formRef.value?.resetFields()
  formData.value = {
    target_metric: 'ic',
    min_ic: 0.05,
    min_sharpe: 1.0,
    max_drawdown: -0.2,
    feature_engineering: {
      enabled: true,
      methods: ['polynomial', 'interaction']
    },
    model_selection: {
      enabled: true,
      models: ['linear', 'tree', 'neural_network']
    },
    search_strategy: 'bayesian',
    max_candidates: 100,
    max_iterations: 50,
    start_date: '',
    end_date: ''
  }
}

function handleClose() {
  handleReset()
  emit('close')
}
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="因子发现配置"
    width="700px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="140px"
      label-position="right"
    >
      <el-form-item label="目标指标" prop="target_metric">
        <el-select v-model="formData.target_metric" style="width: 100%">
          <el-option label="IC" value="ic" />
          <el-option label="收益率" value="return" />
          <el-option label="夏普比率" value="sharpe" />
          <el-option label="信息比率" value="ir" />
        </el-select>
      </el-form-item>

      <el-form-item label="最小IC" prop="min_ic">
        <el-input-number
          v-model="formData.min_ic"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最小夏普比率" prop="min_sharpe">
        <el-input-number
          v-model="formData.min_sharpe"
          :min="0"
          :step="0.1"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最大回撤" prop="max_drawdown">
        <el-input-number
          v-model="formData.max_drawdown"
          :min="-1"
          :max="0"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>

      <el-divider>特征工程</el-divider>

      <el-form-item label="启用特征工程">
        <el-switch v-model="formData.feature_engineering!.enabled" />
      </el-form-item>

      <el-form-item
        v-if="formData.feature_engineering!.enabled"
        label="特征工程方法"
        prop="feature_engineering.methods"
      >
        <el-select
          v-model="formData.feature_engineering!.methods"
          multiple
          style="width: 100%"
        >
          <el-option
            v-for="method in featureMethods"
            :key="method.value"
            :label="method.label"
            :value="method.value"
          />
        </el-select>
      </el-form-item>

      <el-divider>模型选择</el-divider>

      <el-form-item label="启用模型选择">
        <el-switch v-model="formData.model_selection!.enabled" />
      </el-form-item>

      <el-form-item
        v-if="formData.model_selection!.enabled"
        label="模型类型"
        prop="model_selection.models"
      >
        <el-select
          v-model="formData.model_selection!.models"
          multiple
          style="width: 100%"
        >
          <el-option
            v-for="model in modelTypes"
            :key="model.value"
            :label="model.label"
            :value="model.value"
          />
        </el-select>
      </el-form-item>

      <el-divider>搜索配置</el-divider>

      <el-form-item label="搜索策略" prop="search_strategy">
        <el-select v-model="formData.search_strategy" style="width: 100%">
          <el-option
            v-for="strategy in searchStrategies"
            :key="strategy.value"
            :label="strategy.label"
            :value="strategy.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="最大候选数" prop="max_candidates">
        <el-input-number
          v-model="formData.max_candidates"
          :min="1"
          :max="1000"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最大迭代次数" prop="max_iterations">
        <el-input-number
          v-model="formData.max_iterations"
          :min="1"
          :max="500"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="开始日期" prop="start_date">
        <el-date-picker
          v-model="formData.start_date"
          type="date"
          placeholder="选择开始日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="结束日期" prop="end_date">
        <el-date-picker
          v-model="formData.end_date"
          type="date"
          placeholder="选择结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          开始发现
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

