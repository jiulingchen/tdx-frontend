<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { Factor } from '@/modules/factor/types/factorModelTypes'
import type { FactorQualityAssessmentParams } from '@/modules/factor/composables/useFactorQuality'

interface Props {
  visible: boolean
  factors: Factor[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', params: FactorQualityAssessmentParams): void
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
const formData = ref<FactorQualityAssessmentParams>({
  factor_name: '',
  start_date: '',
  end_date: '',
  lookback_window: 252,
  look_ahead_days: 1,
  universe: []
})

// 股票池文本（用于 textarea）
const universeText = computed({
  get: () => formData.value.universe?.join(',') || '',
  set: (val: string) => {
    if (val && val.trim()) {
      formData.value.universe = val.split(',').map(s => s.trim()).filter(s => s)
    } else {
      formData.value.universe = []
    }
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
  factor_name: [
    { required: true, message: '请选择因子', trigger: 'change' }
  ],
  lookback_window: [
    { required: true, message: '请输入回看窗口', trigger: 'blur' },
    { type: 'number', min: 1, max: 1000, message: '回看窗口应在1-1000之间', trigger: 'blur' }
  ],
  look_ahead_days: [
    { required: true, message: '请输入前瞻天数', trigger: 'blur' },
    { type: 'number', min: 1, max: 30, message: '前瞻天数应在1-30之间', trigger: 'blur' }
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
    factor_name: '',
    start_date: '',
    end_date: '',
    lookback_window: 252,
    look_ahead_days: 1,
    universe: []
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
    title="因子质量评估配置"
    width="600px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="120px"
      label-position="right"
    >
      <el-form-item label="选择因子" prop="factor_name">
        <el-select
          v-model="formData.factor_name"
          placeholder="请选择要评估的因子"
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

      <el-form-item label="回看窗口" prop="lookback_window">
        <el-input-number
          v-model="formData.lookback_window"
          :min="1"
          :max="1000"
          placeholder="交易日数量，默认252"
          style="width: 100%"
        />
        <div class="form-tip">用于计算滚动窗口的交易日数量</div>
      </el-form-item>

      <el-form-item label="前瞻天数" prop="look_ahead_days">
        <el-input-number
          v-model="formData.look_ahead_days"
          :min="1"
          :max="30"
          placeholder="前瞻检验天数，默认1"
          style="width: 100%"
        />
        <div class="form-tip">用于前瞻性检验，避免未来信息泄露</div>
      </el-form-item>

      <el-form-item label="股票池">
        <el-input
          v-model="universeText"
          type="textarea"
          :rows="3"
          placeholder="输入股票代码，用逗号分隔，留空表示全市场"
        />
        <div class="form-tip">例如：000001.SZ,000002.SZ,600000.SH</div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          开始评估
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

