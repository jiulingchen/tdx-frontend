<template>
  <el-card class="market-overview" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><DataBoard /></el-icon>
          <span class="header-title">市场概览</span>
        </div>
        <el-button size="small" type="info" plain @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </div>
    </template>
    
    <div class="overview-grid">
      <div class="overview-item sz-item">
        <div class="item-icon">
          <el-icon><TrendCharts /></el-icon>
        </div>
        <div class="item-content">
          <div class="item-title">深市股票</div>
          <div class="item-value">{{ overview.szCount || 0 }}</div>
          <div class="item-desc">深圳证券交易所</div>
        </div>
      </div>
      
      <div class="overview-item sh-item">
        <div class="item-icon">
          <el-icon><TrendCharts /></el-icon>
        </div>
        <div class="item-content">
          <div class="item-title">沪市股票</div>
          <div class="item-value">{{ overview.shCount || 0 }}</div>
          <div class="item-desc">上海证券交易所</div>
        </div>
      </div>
      
      <div class="overview-item volume-item">
        <div class="item-icon">
          <el-icon><DataAnalysis /></el-icon>
        </div>
        <div class="item-content">
          <div class="item-title">今日成交</div>
          <div class="item-value">{{ formatVolume(overview.totalVolume || 0) }}</div>
          <div class="item-desc">总成交量</div>
        </div>
      </div>
      
      <div class="overview-item amount-item">
        <div class="item-icon">
          <el-icon><Money /></el-icon>
        </div>
        <div class="item-content">
          <div class="item-title">成交金额</div>
          <div class="item-value">{{ formatAmount(overview.totalAmount || 0) }}</div>
          <div class="item-desc">总成交额</div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { useMarketOverviewSection } from './MarketOverviewSection'
import './MarketOverviewSection.css'
import { 
  DataBoard, 
  Refresh, 
  TrendCharts, 
  DataAnalysis, 
  Money 
} from '@element-plus/icons-vue'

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

.overview-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 28px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 18px;
  border: 1px solid rgba(228, 231, 237, 0.8);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.overview-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 6px;
  height: 100%;
  background: var(--item-color);
  border-radius: 18px 0 0 18px;
}

.overview-item:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
}

.sz-item {
  --item-color: #67c23a;
}

.sh-item {
  --item-color: #e6a23c;
}

.volume-item {
  --item-color: #409eff;
}

.amount-item {
  --item-color: #f56c6c;
}

.item-icon {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: var(--item-color);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 26px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.item-icon:hover {
  transform: scale(1.1);
}

.item-content {
  flex: 1;
}

.item-title {
  font-size: 15px;
  color: #909399;
  margin-bottom: 8px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

.item-value {
  font-size: 32px;
  font-weight: 800;
  color: #2c3e50;
  margin-bottom: 6px;
  letter-spacing: -0.5px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.item-desc {
  font-size: 13px;
  color: #c0c4cc;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .overview-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .overview-item {
    padding: 24px;
  }
  
  .item-icon {
    width: 54px;
    height: 54px;
    font-size: 24px;
  }
  
  .item-value {
    font-size: 28px;
  }
  
  .item-title {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .overview-grid {
    gap: 16px;
  }
  
  .overview-item {
    padding: 20px;
    gap: 16px;
  }
  
  .item-icon {
    width: 48px;
    height: 48px;
    font-size: 22px;
  }
  
  .item-value {
    font-size: 24px;
  }
  
  .item-title {
    font-size: 13px;
  }
  
  .item-desc {
    font-size: 12px;
  }
}
</style>