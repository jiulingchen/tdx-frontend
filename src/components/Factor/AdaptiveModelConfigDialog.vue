<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { AdaptiveModelConfig } from '@/modules/factor/composables/useAdaptiveModel'
import type { Factor } from '@/modules/factor/types/factorModelTypes'

interface Props {
  visible: boolean
  factors: Factor[]
  model?: any // 编辑时的模型数据
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', config: AdaptiveModelConfig): void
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
const formData = ref<AdaptiveModelConfig>({
  name: '',
  factors: [],
  update_frequency: 'daily',
  market_state_detection: {
    enabled: true,
    method: 'hybrid',
    thresholds: {
      volatility_high: 0.3,
      volatility_low: 0.1,
      trend_bull: 0.1,
      trend_bear: -0.1
    }
  },
  weight_adjustment: {
    enabled: true,
    method: 'adaptive',
    sensitivity: 0.5
  },
  rebalancing: {
    enabled: true,
    threshold: 0.05,
    min_weight: 0.01,
    max_weight: 0.3
  },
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
  name: [
    { required: true, message: '请输入模型名称', trigger: 'blur' }
  ],
  factors: [
    { required: true, type: 'array', min: 1, message: '请至少选择一个因子', trigger: 'change' }
  ]
}

const formRef = ref()

// 如果是编辑模式，初始化表单数据
if (props.model) {
  formData.value = {
    name: props.model.name || '',
    factors: props.model.factors?.map((f: any) => f.factor_name) || [],
    update_frequency: props.model.update_frequency || 'daily',
    market_state_detection: props.model.market_state_detection || {
      enabled: true,
      method: 'hybrid',
      thresholds: {
        volatility_high: 0.3,
        volatility_low: 0.1,
        trend_bull: 0.1,
        trend_bear: -0.1
      }
    },
    weight_adjustment: props.model.weight_adjustment || {
      enabled: true,
      method: 'adaptive',
      sensitivity: 0.5
    },
    rebalancing: props.model.rebalancing || {
      enabled: true,
      threshold: 0.05,
      min_weight: 0.01,
      max_weight: 0.3
    },
    start_date: props.model.start_date || '',
    end_date: props.model.end_date || ''
  }
}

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
    name: '',
    factors: [],
    update_frequency: 'daily',
    market_state_detection: {
      enabled: true,
      method: 'hybrid',
      thresholds: {
        volatility_high: 0.3,
        volatility_low: 0.1,
        trend_bull: 0.1,
        trend_bear: -0.1
      }
    },
    weight_adjustment: {
      enabled: true,
      method: 'adaptive',
      sensitivity: 0.5
    },
    rebalancing: {
      enabled: true,
      threshold: 0.05,
      min_weight: 0.01,
      max_weight: 0.3
    },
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
    :title="model ? '编辑模型配置' : '创建自适应模型'"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="160px"
      label-position="right"
    >
      <el-form-item label="模型名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入模型名称" />
      </el-form-item>

      <el-form-item label="选择因子" prop="factors">
        <el-select
          v-model="formData.factors"
          multiple
          filterable
          placeholder="选择因子"
          style="width: 100%"
        >
          <el-option
            v-for="option in factorOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="更新频率" prop="update_frequency">
        <el-select v-model="formData.update_frequency" style="width: 100%">
          <el-option label="每日" value="daily" />
          <el-option label="每周" value="weekly" />
          <el-option label="每月" value="monthly" />
        </el-select>
      </el-form-item>

      <el-divider>市场状态检测</el-divider>

      <el-form-item label="启用市场状态检测">
        <el-switch v-model="formData.market_state_detection!.enabled" />
      </el-form-item>

      <template v-if="formData.market_state_detection!.enabled">
        <el-form-item label="检测方法">
          <el-select v-model="formData.market_state_detection!.method" style="width: 100%">
            <el-option label="波动率" value="volatility" />
            <el-option label="趋势" value="trend" />
            <el-option label="混合" value="hybrid" />
          </el-select>
        </el-form-item>

        <el-form-item label="高波动率阈值">
          <el-input-number
            v-model="formData.market_state_detection!.thresholds!.volatility_high"
            :min="0"
            :max="1"
            :step="0.1"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="低波动率阈值">
          <el-input-number
            v-model="formData.market_state_detection!.thresholds!.volatility_low"
            :min="0"
            :max="1"
            :step="0.1"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="牛市趋势阈值">
          <el-input-number
            v-model="formData.market_state_detection!.thresholds!.trend_bull"
            :min="-1"
            :max="1"
            :step="0.1"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="熊市趋势阈值">
          <el-input-number
            v-model="formData.market_state_detection!.thresholds!.trend_bear"
            :min="-1"
            :max="1"
            :step="0.1"
            style="width: 100%"
          />
        </el-form-item>
      </template>

      <el-divider>权重调整</el-divider>

      <el-form-item label="启用权重调整">
        <el-switch v-model="formData.weight_adjustment!.enabled" />
      </el-form-item>

      <template v-if="formData.weight_adjustment!.enabled">
        <el-form-item label="调整方法">
          <el-select v-model="formData.weight_adjustment!.method" style="width: 100%">
            <el-option label="线性" value="linear" />
            <el-option label="指数" value="exponential" />
            <el-option label="自适应" value="adaptive" />
          </el-select>
        </el-form-item>

        <el-form-item label="敏感度">
          <el-input-number
            v-model="formData.weight_adjustment!.sensitivity"
            :min="0"
            :max="1"
            :step="0.1"
            style="width: 100%"
          />
          <div class="form-tip">敏感度越高，权重调整越频繁</div>
        </el-form-item>
      </template>

      <el-divider>再平衡</el-divider>

      <el-form-item label="启用再平衡">
        <el-switch v-model="formData.rebalancing!.enabled" />
      </el-form-item>

      <template v-if="formData.rebalancing!.enabled">
        <el-form-item label="变化阈值">
          <el-input-number
            v-model="formData.rebalancing!.threshold"
            :min="0"
            :max="1"
            :step="0.01"
            style="width: 100%"
          />
          <div class="form-tip">权重变化超过此阈值时触发再平衡</div>
        </el-form-item>

        <el-form-item label="最小权重">
          <el-input-number
            v-model="formData.rebalancing!.min_weight"
            :min="0"
            :max="1"
            :step="0.01"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="最大权重">
          <el-input-number
            v-model="formData.rebalancing!.max_weight"
            :min="0"
            :max="1"
            :step="0.01"
            style="width: 100%"
          />
        </el-form-item>
      </template>

      <el-form-item label="开始日期">
        <el-date-picker
          v-model="formData.start_date"
          type="date"
          placeholder="选择开始日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="结束日期">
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
          {{ model ? '保存' : '创建' }}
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


