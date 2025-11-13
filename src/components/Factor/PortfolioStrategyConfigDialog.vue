<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { PortfolioStrategyConfig, FactorPortfolioStrategy } from '@/modules/factor/composables/useFactorPortfolioStrategy'
import type { Factor } from '@/modules/factor/types/factorModelTypes'

interface Props {
  visible: boolean
  strategy?: FactorPortfolioStrategy | null
  factors: Factor[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', config: PortfolioStrategyConfig): void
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
const formData = ref<PortfolioStrategyConfig>({
  name: '',
  description: '',
  factors: [],
  optimization_method: 'equal_weight',
  constraints: {
    min_weight: 0,
    max_weight: 1,
    max_factor_count: 10,
    target_volatility: undefined,
    target_return: undefined
  },
  risk_control: {
    enabled: true,
    max_single_factor_weight: 0.3,
    max_sector_exposure: 0.5,
    var_limit: 0.05
  },
  rebalance_frequency: 'monthly'
})

// 选中的因子
const selectedFactors = ref<string[]>([])

// 因子选项
const factorOptions = computed(() => {
  return props.factors.map(f => ({
    label: f.name,
    value: f.name
  }))
})

// 优化方法选项
const optimizationMethods = [
  { label: '等权重', value: 'equal_weight' },
  { label: '风险平价', value: 'risk_parity' },
  { label: '均值方差', value: 'mean_variance' },
  { label: 'Black-Litterman', value: 'black_litterman' },
  { label: '自定义', value: 'custom' }
]

// 再平衡频率选项
const rebalanceFrequencies = [
  { label: '每日', value: 'daily' },
  { label: '每周', value: 'weekly' },
  { label: '每月', value: 'monthly' },
  { label: '每季度', value: 'quarterly' },
  { label: '不自动再平衡', value: 'none' }
]

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入策略名称', trigger: 'blur' }
  ],
  factors: [
    { required: true, message: '请至少选择一个因子', trigger: 'change' }
  ]
}

const formRef = ref()

// 监听策略变化，用于编辑模式
watch(() => props.strategy, (strategy) => {
  if (strategy) {
    formData.value = {
      name: strategy.name,
      description: strategy.description || '',
      factors: strategy.factors.map(f => ({
        factor_name: f.factor_name,
        initial_weight: f.weight
      })),
      optimization_method: 'equal_weight',
      constraints: {
        min_weight: 0,
        max_weight: 1,
        max_factor_count: strategy.factors.length
      },
      risk_control: {
        enabled: true,
        max_single_factor_weight: 0.3,
        max_sector_exposure: 0.5,
        var_limit: 0.05
      },
      rebalance_frequency: 'monthly'
    }
    selectedFactors.value = strategy.factors.map(f => f.factor_name)
  } else {
    resetForm()
  }
}, { immediate: true })

function handleFactorChange() {
  formData.value.factors = selectedFactors.value.map(factorName => ({
    factor_name: factorName,
    initial_weight: undefined
  }))
}

function handleSubmit() {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      if (selectedFactors.value.length === 0) {
        ElMessage.warning('请至少选择一个因子')
        return
      }
      emit('submit', { ...formData.value })
    } else {
      ElMessage.warning('请完善表单信息')
    }
  })
}

function resetForm() {
  formData.value = {
    name: '',
    description: '',
    factors: [],
    optimization_method: 'equal_weight',
    constraints: {
      min_weight: 0,
      max_weight: 1,
      max_factor_count: 10,
      target_volatility: undefined,
      target_return: undefined
    },
    risk_control: {
      enabled: true,
      max_single_factor_weight: 0.3,
      max_sector_exposure: 0.5,
      var_limit: 0.05
    },
    rebalance_frequency: 'monthly'
  }
  selectedFactors.value = []
}

function handleClose() {
  resetForm()
  emit('close')
}
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    :title="strategy ? '编辑策略' : '新建策略'"
    width="800px"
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
      <el-form-item label="策略名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入策略名称" />
      </el-form-item>

      <el-form-item label="策略描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入策略描述（可选）"
        />
      </el-form-item>

      <el-form-item label="选择因子" prop="factors">
        <el-select
          v-model="selectedFactors"
          placeholder="请选择因子"
          multiple
          filterable
          style="width: 100%"
          @change="handleFactorChange"
        >
          <el-option
            v-for="option in factorOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <div class="form-tip">已选择 {{ selectedFactors.length }} 个因子</div>
      </el-form-item>

      <el-divider>优化方法</el-divider>

      <el-form-item label="优化方法">
        <el-select v-model="formData.optimization_method" style="width: 100%">
          <el-option
            v-for="method in optimizationMethods"
            :key="method.value"
            :label="method.label"
            :value="method.value"
          />
        </el-select>
      </el-form-item>

      <el-divider>约束条件</el-divider>

      <el-form-item label="最小权重">
        <el-input-number
          v-model="formData.constraints!.min_weight"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最大权重">
        <el-input-number
          v-model="formData.constraints!.max_weight"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最大因子数量">
        <el-input-number
          v-model="formData.constraints!.max_factor_count"
          :min="1"
          :max="50"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="目标波动率">
        <el-input-number
          v-model="formData.constraints!.target_volatility"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
          placeholder="可选"
        />
      </el-form-item>

      <el-form-item label="目标收益率">
        <el-input-number
          v-model="formData.constraints!.target_return"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
          placeholder="可选"
        />
      </el-form-item>

      <el-divider>风险控制</el-divider>

      <el-form-item label="启用风险控制">
        <el-switch v-model="formData.risk_control!.enabled" />
      </el-form-item>

      <template v-if="formData.risk_control!.enabled">
        <el-form-item label="单因子最大权重">
          <el-input-number
            v-model="formData.risk_control!.max_single_factor_weight"
            :min="0"
            :max="1"
            :step="0.01"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="最大行业暴露">
          <el-input-number
            v-model="formData.risk_control!.max_sector_exposure"
            :min="0"
            :max="1"
            :step="0.01"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="VaR限制">
          <el-input-number
            v-model="formData.risk_control!.var_limit"
            :min="0"
            :max="1"
            :step="0.01"
            style="width: 100%"
          />
        </el-form-item>
      </template>

      <el-divider>再平衡设置</el-divider>

      <el-form-item label="再平衡频率">
        <el-select v-model="formData.rebalance_frequency" style="width: 100%">
          <el-option
            v-for="freq in rebalanceFrequencies"
            :key="freq.value"
            :label="freq.label"
            :value="freq.value"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          {{ strategy ? '保存' : '创建' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.form-tip {
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.5;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

