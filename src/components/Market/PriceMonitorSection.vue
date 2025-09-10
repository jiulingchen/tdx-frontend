<template>
  <el-card class="price-monitor" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Monitor /></el-icon>
          <span class="header-title">价格监控</span>
        </div>
        <div class="header-actions">
          <AddSymbolButton @click="addSymbol" />
          <RefreshAllButton :loading="refreshing" @click="refreshAll" />
        </div>
      </div>
    </template>

    <!-- 添加监控表单 -->
    <el-dialog
      v-model="showAddForm"
      title="添加监控标的"
      width="420px"
      :before-close="cancelAdd"
      center
    >
      <el-form label-width="80px" :model="formModel" ref="formRef">
        <el-form-item label="股票代码" prop="symbol" :rules="[{ required: true, message: '请输入股票代码', trigger: 'blur' }]">
          <StockSelect 
            v-model="formModel.symbol" 
            :market="formModel.market"
            placeholder="搜索股票代码/名称"
            @select="onStockSelect"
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
          <el-button @click="cancelAdd">取消</el-button>
          <el-button type="primary" @click="handleAddSymbol">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 监控列表 -->
    <MonitorList 
      :monitored-symbols="monitoredSymbols"
      :auto-refresh-interval="10000"
      @add-symbol="addSymbol"
      @remove-symbol="removeSymbol"
    />
  </el-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePriceMonitorSection } from '../../modules/market/PriceMonitorSection'
import StockSelect from '../StockSelect.vue'
import '@/assets/styles/market/PriceMonitorSection.css'
import { 
  Monitor
} from '@element-plus/icons-vue'
import AddSymbolButton from './PriceMonitorSection/AddSymbolButton.vue'
import RefreshAllButton from './PriceMonitorSection/RefreshAllButton.vue'
import MonitorList from './PriceMonitorSection/MonitorList.vue'

// 使用组合式函数
const {
  // 响应式状态
  showAddForm,
  newSymbol,
  newMarket,
  refreshing,
  monitoredSymbols,
  
  // 方法
  addSymbol,
  addSymbolToList,
  cancelAdd,
  removeSymbol,
  refreshAll
} = usePriceMonitorSection()

// 表单引用和模型
const formRef = ref()
const formModel = ref({
  symbol: '',
  market: 'SZ' as 'SH' | 'SZ'
})

// 处理股票选择事件
const onStockSelect = (item: any) => {
  if (item && item.market) {
    formModel.value.market = item.market
  }
}

// 处理添加监控标的
const handleAddSymbol = async () => {
  if (formRef.value) {
    try {
      await formRef.value.validate()
      // 更新newSymbol和newMarket的值
      newSymbol.value = formModel.value.symbol
      // 类型检查确保值是 'SH' | 'SZ' 中的一个
      const market = formModel.value.market
      if (market === 'SH' || market === 'SZ') {
        newMarket.value = market
      } else {
        // 如果不是有效值，使用默认值 'SZ'
        newMarket.value = 'SZ'
      }
      addSymbolToList()
    } catch (error) {
      console.log('表单验证失败:', error)
    }
  }
}
</script>