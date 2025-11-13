<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { SelectionConfig } from '@/modules/factor/composables/useFactorSelection'
import type { Factor } from '@/modules/factor/types/factorModelTypes'

interface Props {
  visible: boolean
  factors: Factor[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', config: SelectionConfig): void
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
const formData = ref<SelectionConfig>({
  method: 'multi_objective',
  candidate_factors: [],
  min_ic: 0.05,
  min_ir: 0.3,
  min_sharpe: 1.0,
  max_drawdown: -0.2,
  max_correlation: 0.7,
  max_factors: 10,
  stability_weight: 0.5,
  return_weight: 0.5,
  objective: 'balanced',
  start_date: '',
  end_date: ''
})

// 因子选项
const factorOptions = computed(() => {
  return props.factors.map(f => ({
    label: f.name,
    value: f.name
  }))
})

// 表单验证规则
const rules = {
  method: [
    { required: true, message: '请选择选择方法', trigger: 'change' }
  ],
  min_ic: [
    { type: 'number', min: 0, max: 1, message: 'IC应在0-1之间', trigger: 'blur' }
  ],
  min_ir: [
    { type: 'number', min: 0, message: 'IR应大于0', trigger: 'blur' }
  ],
  max_factors: [
    { type: 'number', min: 1, max: 50, message: '最大因子数应在1-50之间', trigger: 'blur' }
  ],
  stability_weight: [
    { type: 'number', min: 0, max: 1, message: '稳定性权重应在0-1之间', trigger: 'blur' }
  ],
  return_weight: [
    { type: 'number', min: 0, max: 1, message: '收益权重应在0-1之间', trigger: 'blur' }
  ]
}

const formRef = ref()

// 权重总和验证
const weightSum = computed(() => {
  return (formData.value.stability_weight || 0) + (formData.value.return_weight || 0)
})

function validateWeights() {
  if (Math.abs(weightSum.value - 1.0) > 0.01) {
    ElMessage.warning('稳定性权重和收益权重之和应等于1')
    return false
  }
  return true
}

function handleSubmit() {
  if (!validateWeights()) {
    return
  }
  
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
    method: 'multi_objective',
    candidate_factors: [],
    min_ic: 0.05,
    min_ir: 0.3,
    min_sharpe: 1.0,
    max_drawdown: -0.2,
    max_correlation: 0.7,
    max_factors: 10,
    stability_weight: 0.5,
    return_weight: 0.5,
    objective: 'balanced',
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
    title="因子选择配置"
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
      <el-form-item label="选择方法" prop="method">
        <el-select v-model="formData.method" style="width: 100%">
          <el-option label="贪心选择" value="greedy" />
          <el-option label="最优子集" value="optimal_subset" />
          <el-option label="去冗余" value="redundancy_removal" />
          <el-option label="多目标优化" value="multi_objective" />
        </el-select>
      </el-form-item>

      <el-form-item label="候选因子" prop="candidate_factors">
        <el-select
          v-model="formData.candidate_factors"
          multiple
          filterable
          placeholder="选择候选因子（留空表示使用所有因子）"
          style="width: 100%"
        >
          <el-option
            v-for="option in factorOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <div class="form-tip">留空表示使用所有因子作为候选</div>
      </el-form-item>

      <el-divider>性能阈值</el-divider>

      <el-form-item label="最小IC" prop="min_ic">
        <el-input-number
          v-model="formData.min_ic"
          :min="0"
          :max="1"
          :step="0.01"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最小IR" prop="min_ir">
        <el-input-number
          v-model="formData.min_ir"
          :min="0"
          :step="0.1"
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

      <el-divider>选择约束</el-divider>

      <el-form-item label="最大相关性" prop="max_correlation">
        <el-input-number
          v-model="formData.max_correlation"
          :min="0"
          :max="1"
          :step="0.1"
          style="width: 100%"
        />
        <div class="form-tip">因子之间的最大相关性阈值</div>
      </el-form-item>

      <el-form-item label="最大因子数" prop="max_factors">
        <el-input-number
          v-model="formData.max_factors"
          :min="1"
          :max="50"
          style="width: 100%"
        />
      </el-form-item>

      <el-divider>权重配置</el-divider>

      <el-form-item label="稳定性权重" prop="stability_weight">
        <el-input-number
          v-model="formData.stability_weight"
          :min="0"
          :max="1"
          :step="0.1"
          style="width: 100%"
        />
        <div class="form-tip">当前总和: {{ weightSum.toFixed(2) }}</div>
      </el-form-item>

      <el-form-item label="收益权重" prop="return_weight">
        <el-input-number
          v-model="formData.return_weight"
          :min="0"
          :max="1"
          :step="0.1"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="优化目标" prop="objective">
        <el-select v-model="formData.objective" style="width: 100%">
          <el-option label="最大化收益" value="maximize_return" />
          <el-option label="最大化夏普比率" value="maximize_sharpe" />
          <el-option label="最小化风险" value="minimize_risk" />
          <el-option label="平衡" value="balanced" />
        </el-select>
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
          开始选择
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


