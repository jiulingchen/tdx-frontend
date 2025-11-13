<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { PipelineConfig } from '@/modules/factor/composables/useIntelligentDiscovery'

interface Props {
  visible: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', config: PipelineConfig): void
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
const formData = ref<PipelineConfig>({
  name: '',
  discovery: {
    enabled: true,
    methods: ['ml', 'genetic'],
    max_candidates: 100,
    max_iterations: 50
  },
  evaluation: {
    enabled: true,
    metrics: ['ic', 'ir', 'sharpe', 'return'],
    min_score: 0.5
  },
  validation: {
    enabled: true,
    out_of_sample: true,
    walk_forward: true,
    min_periods: 20
  },
  deployment: {
    enabled: true,
    auto_deploy: false,
    min_score: 0.7
  },
  start_date: '',
  end_date: ''
})

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入流水线名称', trigger: 'blur' }
  ]
}

const formRef = ref()

// 发现方法选项
const discoveryMethods = [
  { label: '机器学习', value: 'ml' },
  { label: '遗传算法', value: 'genetic' },
  { label: '强化学习', value: 'reinforcement' },
  { label: '进化算法', value: 'evolutionary' }
]

// 评估指标选项
const evaluationMetrics = [
  { label: 'IC', value: 'ic' },
  { label: 'IR', value: 'ir' },
  { label: '夏普比率', value: 'sharpe' },
  { label: '收益率', value: 'return' },
  { label: '最大回撤', value: 'drawdown' }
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
    name: '',
    discovery: {
      enabled: true,
      methods: ['ml', 'genetic'],
      max_candidates: 100,
      max_iterations: 50
    },
    evaluation: {
      enabled: true,
      metrics: ['ic', 'ir', 'sharpe', 'return'],
      min_score: 0.5
    },
    validation: {
      enabled: true,
      out_of_sample: true,
      walk_forward: true,
      min_periods: 20
    },
    deployment: {
      enabled: true,
      auto_deploy: false,
      min_score: 0.7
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
    title="创建发现流水线"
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
      <el-form-item label="流水线名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入流水线名称" />
      </el-form-item>

      <el-divider>发现阶段</el-divider>

      <el-form-item label="启用发现">
        <el-switch v-model="formData.discovery!.enabled" />
      </el-form-item>

      <template v-if="formData.discovery!.enabled">
        <el-form-item label="发现方法">
          <el-select
            v-model="formData.discovery!.methods"
            multiple
            style="width: 100%"
          >
            <el-option
              v-for="method in discoveryMethods"
              :key="method.value"
              :label="method.label"
              :value="method.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="最大候选数">
          <el-input-number
            v-model="formData.discovery!.max_candidates"
            :min="1"
            :max="1000"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="最大迭代次数">
          <el-input-number
            v-model="formData.discovery!.max_iterations"
            :min="1"
            :max="500"
            style="width: 100%"
          />
        </el-form-item>
      </template>

      <el-divider>评估阶段</el-divider>

      <el-form-item label="启用评估">
        <el-switch v-model="formData.evaluation!.enabled" />
      </el-form-item>

      <template v-if="formData.evaluation!.enabled">
        <el-form-item label="评估指标">
          <el-select
            v-model="formData.evaluation!.metrics"
            multiple
            style="width: 100%"
          >
            <el-option
              v-for="metric in evaluationMetrics"
              :key="metric.value"
              :label="metric.label"
              :value="metric.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="最小得分">
          <el-input-number
            v-model="formData.evaluation!.min_score"
            :min="0"
            :max="1"
            :step="0.1"
            style="width: 100%"
          />
        </el-form-item>
      </template>

      <el-divider>验证阶段</el-divider>

      <el-form-item label="启用验证">
        <el-switch v-model="formData.validation!.enabled" />
      </el-form-item>

      <template v-if="formData.validation!.enabled">
        <el-form-item label="样本外验证">
          <el-switch v-model="formData.validation!.out_of_sample" />
        </el-form-item>

        <el-form-item label="滚动窗口验证">
          <el-switch v-model="formData.validation!.walk_forward" />
        </el-form-item>

        <el-form-item label="最小验证期数">
          <el-input-number
            v-model="formData.validation!.min_periods"
            :min="1"
            :max="100"
            style="width: 100%"
          />
        </el-form-item>
      </template>

      <el-divider>部署阶段</el-divider>

      <el-form-item label="启用部署">
        <el-switch v-model="formData.deployment!.enabled" />
      </el-form-item>

      <template v-if="formData.deployment!.enabled">
        <el-form-item label="自动部署">
          <el-switch v-model="formData.deployment!.auto_deploy" />
          <div class="form-tip">验证通过后自动部署到因子库</div>
        </el-form-item>

        <el-form-item label="最小部署得分">
          <el-input-number
            v-model="formData.deployment!.min_score"
            :min="0"
            :max="1"
            :step="0.1"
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
          创建流水线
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


