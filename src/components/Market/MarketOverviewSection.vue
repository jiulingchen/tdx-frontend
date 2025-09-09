<template>
  <el-card class="market-overview" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><DataBoard /></el-icon>
          <span class="header-title">市场概览</span>
        </div>
        <RefreshButton @click="handleRefresh" />
      </div>
    </template>
    
    <div class="overview-grid">
      <OverviewItem
        type="sz"
        title="深市股票"
        :value="overview.szCount || 0"
        description="深圳证券交易所"
      />
      
      <OverviewItem
        type="sh"
        title="沪市股票"
        :value="overview.shCount || 0"
        description="上海证券交易所"
      />
      
      <OverviewItem
        type="volume"
        title="今日成交"
        :value="formatVolume(overview.totalVolume || 0)"
        description="总成交量"
      />
      
      <OverviewItem
        type="amount"
        title="成交金额"
        :value="formatAmount(overview.totalAmount || 0)"
        description="总成交额"
      />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { useMarketOverviewSection } from '../../modules/market/MarketOverviewSection'
import '@/assets/styles/market/MarketOverviewSection.css'
import { 
  DataBoard
} from '@element-plus/icons-vue'
import OverviewItem from './MarketOverviewSection/OverviewItem.vue'
import RefreshButton from './MarketOverviewSection/RefreshButton.vue'

const props = defineProps<{
  overview: {
    szCount: number
    shCount: number
    totalVolume: number
    totalAmount: number
  }
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

// 使用组合式函数
const { handleRefresh, formatVolume, formatAmount } = useMarketOverviewSection(emit)
</script>

<style scoped>
/* 市场概览 */
.market-overview {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  position: relative;
  overflow: hidden;
}

.market-overview::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.card-header {
  margin-bottom: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8);
}

.header-icon {
  font-size: 22px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-top: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .overview-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}

@media (max-width: 480px) {
  .overview-grid {
    gap: 16px;
  }
}
</style>