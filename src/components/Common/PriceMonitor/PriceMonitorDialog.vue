<template>
  <el-dialog
    v-model="dialogVisible"
    title="添加监控标的"
    width="420px"
    :before-close="handleCancel"
    center
  >
    <el-form label-width="80px" :model="formModel" ref="formRef">
      <el-form-item label="代码" prop="symbol" :rules="[{ required: true, message: '请输入代码', trigger: 'blur' }]">
        <!-- 根据模式选择不同的选择组件 -->
        <StockSelect
          v-if="!isCbMode && !isEtfMode"
          v-model="formModel.symbol"
          :market="formModel.market"
          placeholder="搜索代码/名称"
          @select="onStockSelect"
        />
        <CbSelect
          v-else-if="isCbMode"
          v-model="formModel.symbol"
          :market="formModel.market"
          placeholder="搜索可转债代码/名称"
          @select="onCbSelect"
        />
        <EtfSelect
          v-else-if="isEtfMode"
          v-model="formModel.symbol"
          :market="formModel.market"
          placeholder="搜索ETF代码/名称"
          @select="onEtfSelect"
        />
      </el-form-item>
      <el-form-item label="市场" prop="market" :rules="[{ required: true, message: '请选择市场', trigger: 'change' }]">
        <el-radio-group v-model="formModel.market">
          <el-radio label="SZ" border size="small">深市</el-radio>
          <el-radio label="SH" border size="small">沪市</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import StockSelect from '@/components/StockSelect.vue'
import CbSelect from '@/components/CbSelect.vue'
import EtfSelect from '@/components/Etf/EtfSelect.vue'

const props = defineProps<{
  visible: boolean
  symbol: string
  market: 'SH' | 'SZ'
  isCbMode?: boolean // 添加可转债模式标志
  isEtfMode?: boolean // 添加ETF模式标志
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'update:symbol', value: string): void
  (e: 'update:market', value: 'SH' | 'SZ'): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

// 表单引用和模型
const formRef = ref()
const formModel = ref({
  symbol: props.symbol,
  market: props.market
})

// 创建一个本地响应式变量来处理 dialog 的可见性
const dialogVisible = ref(props.visible)

// 监听 props.visible 的变化
watch(() => props.visible, (newVal) => {
  dialogVisible.value = newVal
  if (newVal) {
    formModel.value = {
      symbol: props.symbol,
      market: props.market
    }
  }
})

// 监听 dialogVisible 的变化并发出事件
watch(dialogVisible, (newVal) => {
  emit('update:visible', newVal)
})

// 处理股票选择事件
const onStockSelect = (item: any) => {
  if (item && item.market) {
    formModel.value.market = item.market
  }
}

// 处理可转债选择事件
const onCbSelect = (item: any) => {
  if (item && item.market) {
    formModel.value.market = item.market
  }
}

// 处理ETF选择事件
const onEtfSelect = (item: any) => {
  if (item && item.market) {
    formModel.value.market = item.market
  }
}

// 处理取消
const handleCancel = () => {
  dialogVisible.value = false
  emit('cancel')
}

// 处理确认
const handleConfirm = async () => {
  if (formRef.value) {
    try {
      await formRef.value.validate()
      // 更新父组件的值
      emit('update:symbol', formModel.value.symbol)
      emit('update:market', formModel.value.market)
      dialogVisible.value = false
      emit('confirm')
    } catch (error) {
      // 表单验证失败
    }
  }
}
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>