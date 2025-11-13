<template>
  <div class="factor-construction-section">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>因子构造与标准化</span>
        </div>
      </template>

      <el-form :model="form" label-width="120px">
        <!-- 因子选择 -->
        <el-form-item label="选择因子" required>
          <el-select
            v-model="form.factorName"
            placeholder="请选择因子"
            filterable
            style="width: 100%"
            @change="handleFactorChange"
          >
            <el-option
              v-for="factor in factors"
              :key="factor.id || factor.name"
              :label="`${factor.name} - ${factor.description}`"
              :value="factor.name"
            />
          </el-select>
        </el-form-item>

        <!-- 因子参数 -->
        <el-form-item
          v-for="param in selectedFactor?.parameters || []"
          :key="param.name"
          :label="param.name"
          :required="param.required"
        >
          <el-input
            v-if="param.type === 'string'"
            v-model="form.parameters[param.name]"
            :placeholder="param.description"
          />
          <el-input-number
            v-else-if="param.type === 'number'"
            v-model="form.parameters[param.name]"
            :min="param.min"
            :max="param.max"
            :placeholder="param.description"
            style="width: 100%"
          />
          <el-switch
            v-else-if="param.type === 'boolean'"
            v-model="form.parameters[param.name]"
          />
          <el-select
            v-else-if="param.type === 'select'"
            v-model="form.parameters[param.name]"
            :placeholder="param.description"
            style="width: 100%"
          >
            <el-option
              v-for="option in param.options"
              :key="option"
              :label="option"
              :value="option"
            />
          </el-select>
        </el-form-item>

        <!-- 标准化配置 -->
        <el-divider>标准化配置</el-divider>
        
        <el-form-item label="标准化方法">
          <el-radio-group v-model="form.normalization">
            <el-radio label="zscore">Z-Score标准化</el-radio>
            <el-radio label="minmax">Min-Max标准化</el-radio>
            <el-radio label="rank">排序标准化</el-radio>
            <el-radio label="none">不标准化</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 操作按钮 -->
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleConstruct">
            构造因子
          </el-button>
          <el-button :loading="loading" @click="handleStandardize" :disabled="!form.factorName">
            标准化因子
          </el-button>
          <el-button :loading="loading" @click="handleCompute" :disabled="!form.factorName">
            计算因子值
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { Factor, FactorConstructionConfig, FactorStandardizationConfig } from '@/modules/factor'

interface Props {
  loading: boolean
  factors: Factor[]
  selectedFactor: Factor | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'construct', config: FactorConstructionConfig): void
  (e: 'standardize', factorName: string, config: FactorStandardizationConfig): void
  (e: 'compute', params: any): void
  (e: 'select-factor', factorName: string): void
}>()

const form = ref<{
  factorName: string
  parameters: Record<string, any>
  normalization: 'zscore' | 'minmax' | 'rank' | 'none'
}>({
  factorName: '',
  parameters: {},
  normalization: 'zscore'
})

// 监听选中的因子变化，初始化参数
watch(() => props.selectedFactor, (factor) => {
  if (factor) {
    form.value.factorName = factor.name
    // 初始化参数默认值
    if (factor.parameters) {
      factor.parameters.forEach(param => {
        if (form.value.parameters[param.name] === undefined) {
          form.value.parameters[param.name] = param.default
        }
      })
    }
  }
}, { immediate: true })

const handleFactorChange = (factorName: string) => {
  emit('select-factor', factorName)
}

const handleConstruct = () => {
  if (!form.value.factorName) {
    ElMessage.warning('请选择因子')
    return
  }
  
  const config: FactorConstructionConfig = {
    factorName: form.value.factorName,
    parameters: form.value.parameters,
    normalization: form.value.normalization === 'none' ? undefined : form.value.normalization
  }
  
  emit('construct', config)
}

const handleStandardize = () => {
  if (!form.value.factorName) {
    ElMessage.warning('请选择因子')
    return
  }
  
  const config: FactorStandardizationConfig = {
    method: form.value.normalization === 'none' ? 'zscore' : form.value.normalization
  }
  
  emit('standardize', form.value.factorName, config)
}

const handleCompute = () => {
  if (!form.value.factorName) {
    ElMessage.warning('请选择因子')
    return
  }
  
  emit('compute', {
    factorName: form.value.factorName,
    parameters: form.value.parameters
  })
}
</script>

<style scoped>
.factor-construction-section {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>


