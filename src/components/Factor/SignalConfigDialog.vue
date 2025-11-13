<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { SignalConfig } from '@/modules/factor/composables/useFactorSignal'
import type { Factor } from '@/modules/factor/types/factorModelTypes'

interface Props {
  visible: boolean
  factors: Factor[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', config: SignalConfig): void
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
const formData = ref<SignalConfig>({
  signal_name: '',
  factor_name: '',
  denoising: {
    enabled: true,
    method: 'moving_average',
    window_size: 5
  },
  normalization: {
    enabled: true,
    method: 'z_score'
  },
  latency_control: {
    enabled: true,
    max_latency_ms: 1000,
    priority: 'medium'
  },
  output: {
    enabled: true,
    format: 'json',
    destination: '',
    frequency: 'realtime'
  },
  thresholds: {
    min_value: -10,
    max_value: 10,
    min_confidence: 0.5
  }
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
  signal_name: [
    { required: true, message: '请输入信号名称', trigger: 'blur' }
  ],
  factor_name: [
    { required: true, message: '请选择因子', trigger: 'change' }
  ]
}

const formRef = ref()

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
    signal_name: '',
    factor_name: '',
    denoising: {
      enabled: true,
      method: 'moving_average',
      window_size: 5
    },
    normalization: {
      enabled: true,
      method: 'z_score'
    },
    latency_control: {
      enabled: true,
      max_latency_ms: 1000,
      priority: 'medium'
    },
    output: {
      enabled: true,
      format: 'json',
      destination: '',
      frequency: 'realtime'
    },
    thresholds: {
      min_value: -10,
      max_value: 10,
      min_confidence: 0.5
    }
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
    title="信号生成配置"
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
      <el-form-item label="信号名称" prop="signal_name">
        <el-input v-model="formData.signal_name" placeholder="请输入信号名称" />
      </el-form-item>

      <el-form-item label="选择因子" prop="factor_name">
        <el-select
          v-model="formData.factor_name"
          placeholder="请选择因子"
          filterable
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

      <el-divider>去噪配置</el-divider>

      <el-form-item label="启用去噪">
        <el-switch v-model="formData.denoising!.enabled" />
      </el-form-item>

      <template v-if="formData.denoising!.enabled">
        <el-form-item label="去噪方法">
          <el-select v-model="formData.denoising!.method" style="width: 100%">
            <el-option label="移动平均" value="moving_average" />
            <el-option label="卡尔曼滤波" value="kalman_filter" />
            <el-option label="小波变换" value="wavelet" />
            <el-option label="无" value="none" />
          </el-select>
        </el-form-item>

        <el-form-item label="窗口大小">
          <el-input-number
            v-model="formData.denoising!.window_size"
            :min="1"
            :max="100"
            style="width: 100%"
          />
          <div class="form-tip">用于移动平均的窗口大小</div>
        </el-form-item>
      </template>

      <el-divider>标准化配置</el-divider>

      <el-form-item label="启用标准化">
        <el-switch v-model="formData.normalization!.enabled" />
      </el-form-item>

      <template v-if="formData.normalization!.enabled">
        <el-form-item label="标准化方法">
          <el-select v-model="formData.normalization!.method" style="width: 100%">
            <el-option label="Z-Score" value="z_score" />
            <el-option label="Min-Max" value="min_max" />
            <el-option label="排序" value="rank" />
            <el-option label="无" value="none" />
          </el-select>
        </el-form-item>
      </template>

      <el-divider>延迟控制</el-divider>

      <el-form-item label="启用延迟控制">
        <el-switch v-model="formData.latency_control!.enabled" />
      </el-form-item>

      <template v-if="formData.latency_control!.enabled">
        <el-form-item label="最大延迟(ms)">
          <el-input-number
            v-model="formData.latency_control!.max_latency_ms"
            :min="1"
            :max="10000"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="优先级">
          <el-select v-model="formData.latency_control!.priority" style="width: 100%">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
          </el-select>
        </el-form-item>
      </template>

      <el-divider>输出配置</el-divider>

      <el-form-item label="启用输出">
        <el-switch v-model="formData.output!.enabled" />
      </el-form-item>

      <template v-if="formData.output!.enabled">
        <el-form-item label="输出格式">
          <el-select v-model="formData.output!.format" style="width: 100%">
            <el-option label="JSON" value="json" />
            <el-option label="CSV" value="csv" />
            <el-option label="Binary" value="binary" />
          </el-select>
        </el-form-item>

        <el-form-item label="输出频率">
          <el-select v-model="formData.output!.frequency" style="width: 100%">
            <el-option label="实时" value="realtime" />
            <el-option label="每日" value="daily" />
            <el-option label="每周" value="weekly" />
          </el-select>
        </el-form-item>

        <el-form-item label="输出目标">
          <el-input v-model="formData.output!.destination" placeholder="输出目标地址（可选）" />
        </el-form-item>
      </template>

      <el-divider>阈值配置</el-divider>

      <el-form-item label="最小值">
        <el-input-number
          v-model="formData.thresholds!.min_value"
          :step="0.1"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最大值">
        <el-input-number
          v-model="formData.thresholds!.max_value"
          :step="0.1"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="最小置信度">
        <el-input-number
          v-model="formData.thresholds!.min_confidence"
          :min="0"
          :max="1"
          :step="0.1"
          style="width: 100%"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          开始生成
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


