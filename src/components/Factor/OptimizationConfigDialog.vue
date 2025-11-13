<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { OptimizationConfig, OptimizationTask } from '@/modules/factor/composables/useMultiFactorOptimizer'
import type { Factor } from '@/modules/factor/types/factorModelTypes'

interface Props {
  visible: boolean
  task?: OptimizationTask | null
  factors: Factor[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', config: OptimizationConfig): void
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
const formData = ref<OptimizationConfig>({
  name: '',
  description: '',
  factors: [],
  objective: 'maximize_sharpe',
  constraints: {
    min_total_weight: 0.8,
    max_total_weight: 1.0,
    target_return: undefined,
    target_volatility: undefined,
    max_single_factor_weight: 0.3,
    max_sector_exposure: 0.5
  },
  optimization_method: 'gradient_descent',
  parameters: {
    max_iterations: 1000,
    tolerance: 0.0001,
    learning_rate: 0.01
  }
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

// 优化目标选项
const objectiveOptions = [
  { label: '最大化夏普比率', value: 'maximize_sharpe' },
  { label: '最小化波动率', value: 'minimize_volatility' },
  { label: '最大化收益', value: 'maximize_return' },
  { label: '最小化VaR', value: 'minimize_var' },
  { label: '自定义', value: 'custom' }
]

// 优化方法选项
const methodOptions = [
  { label: '梯度下降', value: 'gradient_descent' },
  { label: '遗传算法', value: 'genetic_algorithm' },
  { label: '粒子群', value: 'particle_swarm' },
  { label: '模拟退火', value: 'simulated_annealing' },
  { label: '贝叶斯优化', value: 'bayesian_optimization' }
]

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入任务名称', trigger: 'blur' }
  ],
  factors: [
    { required: true, message: '请至少选择一个因子', trigger: 'change' }
  ]
}

const formRef = ref()

// 监听任务变化，用于编辑模式
watch(() => props.task, (task) => {
  if (task) {
    formData.value = {
      name: task.name,
      description: task.description || '',
      factors: task.factors,
      objective: task.objective,
      constraints: { ...task.constraints },
      optimization_method: task.optimization_method,
      parameters: {
        max_iterations: 1000,
        tolerance: 0.0001,
        learning_rate: 0.01
      }
    }
    selectedFactors.value = task.factors.map(f => f.factor_name)
  } else {
    resetForm()
  }
}, { immediate: true })

function handleFactorChange() {
  formData.value.factors = selectedFactors.value.map(factorName => ({
    factor_name: factorName,
    initial_weight: undefined,
    min_weight: 0,
    max_weight: 1
  }))
}

function handleMethodChange() {
  // 根据优化方法调整参数
  if (formData.value.optimization_method === 'genetic_algorithm') {
    formData.value.parameters = {
      max_iterations: 100,
      population_size: 50,
      mutation_rate: 0.1
    }
  } else if (formData.value.optimization_method === 'particle_swarm') {
    formData.value.parameters = {
      max_iterations: 200,
      population_size: 30
    }
  } else if (formData.value.optimization_method === 'simulated_annealing') {
    formData.value.parameters = {
      max_iterations: 500,
      tolerance: 0.001
    }
  } else if (formData.value.optimization_method === 'bayesian_optimization') {
    formData.value.parameters = {
      max_iterations: 50,
      tolerance: 0.01
    }
  } else {
    formData.value.parameters = {
      max_iterations: 1000,
      tolerance: 0.0001,
      learning_rate: 0.01
    }
  }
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
    objective: 'maximize_sharpe',
    constraints: {
      min_total_weight: 0.8,
      max_total_weight: 1.0,
      target_return: undefined,
      target_volatility: undefined,
      max_single_factor_weight: 0.3,
      max_sector_exposure: 0.5
    },
    optimization_method: 'gradient_descent',
    parameters: {
      max_iterations: 1000,
      tolerance: 0.0001,
      learning_rate: 0.01
    }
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
    :title="task ? '编辑优化任务' : '新建优化任务'"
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
      <el-form-item label="任务名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入任务名称" />
      </el-form-item>

      <el-form-item label="任务描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入任务描述（可选）"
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

      <el-divider>优化目标</el-divider>

      <el-form-item label="优化目标">
        <el-select v-model="formData.objective" style="width: 100%">
          <el-option
            v-for="option in objectiveOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-divider>约束条件</el-divider>

      <el-form-item label="最小总权重">
        <el-input-number
          v-model="formData.constraints.min_total_weight"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最大总权重">
        <el-input-number
          v-model="formData.constraints.max_total_weight"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="目标收益率">
        <el-input-number
          v-model="formData.constraints.target_return"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
          placeholder="可选"
        />
      </el-form-item>

      <el-form-item label="目标波动率">
        <el-input-number
          v-model="formData.constraints.target_volatility"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
          placeholder="可选"
        />
      </el-form-item>

      <el-form-item label="单因子最大权重">
        <el-input-number
          v-model="formData.constraints.max_single_factor_weight"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最大行业暴露">
        <el-input-number
          v-model="formData.constraints.max_sector_exposure"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>

      <el-divider>优化方法</el-divider>

      <el-form-item label="优化方法">
        <el-select v-model="formData.optimization_method" style="width: 100%" @change="handleMethodChange">
          <el-option
            v-for="option in methodOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-divider>优化参数</el-divider>

      <el-form-item label="最大迭代次数">
        <el-input-number
          v-model="formData.parameters!.max_iterations"
          :min="1"
          :max="10000"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="收敛容差">
        <el-input-number
          v-model="formData.parameters!.tolerance"
          :min="0"
          :max="1"
          :step="0.0001"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item v-if="formData.optimization_method === 'gradient_descent'" label="学习率">
        <el-input-number
          v-model="formData.parameters!.learning_rate"
          :min="0"
          :max="1"
          :step="0.001"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item v-if="formData.optimization_method === 'genetic_algorithm' || formData.optimization_method === 'particle_swarm'" label="种群大小">
        <el-input-number
          v-model="formData.parameters!.population_size"
          :min="10"
          :max="200"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item v-if="formData.optimization_method === 'genetic_algorithm'" label="变异率">
        <el-input-number
          v-model="formData.parameters!.mutation_rate"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          {{ task ? '保存' : '开始优化' }}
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

