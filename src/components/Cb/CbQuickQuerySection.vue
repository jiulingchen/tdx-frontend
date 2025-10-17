<template>
  <div class="cb-component-card">
    <div class="cb-component-header">
      <div class="cb-header-left">
        <el-icon class="cb-header-icon"><Search /></el-icon>
        <div class="cb-header-text">
          <span class="cb-header-title">快速查询</span>
        </div>
      </div>
    </div>
    <div class="cb-component-content">
      <el-form :model="form" label-position="left" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="转债代码">
              <CbSelect
                v-model="form.symbol"
                :market="form.market"
                placeholder="请输入转债代码或名称"
                @select="onCbSelect"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="交易市场">
              <el-select v-model="form.market" placeholder="请选择市场" style="width: 100%">
                <el-option label="全部市场" value="ALL"></el-option>
                <el-option label="沪市 (SH)" value="SH"></el-option>
                <el-option label="深市 (SZ)" value="SZ"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <div class="button-group">
              <el-button type="primary" @click="handleQuery">
                <el-icon><Search /></el-icon>
                查询
              </el-button>
              <el-button @click="handleClear">
                <el-icon><Delete /></el-icon>
                清空
              </el-button>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import { Search, Delete } from '@element-plus/icons-vue'
import CbSelect from './CbSelect.vue'
import type { CbItem } from '@/modules/cb/CbSelect'

const props = defineProps<{
  querySymbol?: string
  queryMarket?: 'SH' | 'SZ' | 'ALL'
}>()

const emit = defineEmits<{
  (e: 'update:querySymbol', value: string): void
  (e: 'update:queryMarket', value: 'SH' | 'SZ' | 'ALL'): void
  (e: 'query'): void
  (e: 'clear'): void
}>()

const form = reactive({
  symbol: props.querySymbol || '',
  market: (props.queryMarket || 'SH') as 'SH' | 'SZ' | 'ALL'
})

// 处理可转债选择
const onCbSelect = (item: CbItem | null) => {
  if (item) {
    // 当选择了某个可转债时，自动触发查询
    handleQuery()
  }
}

// 监听props变化
watch(() => props.querySymbol, (newVal) => {
  form.symbol = newVal || ''
})

watch(() => props.queryMarket, (newVal) => {
  form.market = (newVal || 'SH') as 'SH' | 'SZ' | 'ALL'
})

// 处理查询
const handleQuery = () => {
  emit('update:querySymbol', form.symbol)
  // 当市场为ALL时，传递SH作为默认市场给父组件
  emit('update:queryMarket', form.market === 'ALL' ? 'SH' : form.market)
  emit('query')
}

// 处理清空
const handleClear = () => {
  form.symbol = ''
  form.market = 'SH'
  emit('update:querySymbol', '')
  emit('update:queryMarket', 'SH')
  emit('clear')
}
</script>

<style scoped>
@import '@/assets/styles/components/CbComponents.css';

.button-group {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  align-items: center;
  height: 100%;
}

@media (max-width: 768px) {
  .button-group {
    justify-content: center;
    margin-top: 15px;
  }

  .el-col {
    margin-bottom: 15px;
  }
}
</style>