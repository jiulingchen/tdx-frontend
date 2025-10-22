<template>
  <div class="market-page">
    <div class="page-header-wrapper">
      <el-page-header>
        <template #content>
          <div class="page-header-content">
            <div class="header-wrapper">
              <div class="icon-wrapper">
                <el-icon class="page-icon"><Coin /></el-icon>
                <div class="pulse-ring"></div>
                <div class="pulse-ring-inner"></div>
              </div>
              <div class="title-wrapper">
                <h1 class="page-title">可转债数据服务</h1>
                <p class="page-subtitle">实时行情 · 深度分析 · 智能监控</p>
                <div class="header-stats">
                  <el-tag type="success" effect="dark" size="small">实时数据</el-tag>
                  <el-tag type="primary" effect="dark" size="small">深度分析</el-tag>
                  <el-tag type="warning" effect="dark" size="small">智能预警</el-tag>
                </div>
              </div>
            </div>
          </div>
        </template>
      </el-page-header>
    </div>

    <div class="market-content">
      <div class="market-grid">
        <!-- 可转债市场概览 -->
        <FinancialOverviewSection 
          :overview="marketOverview"
          type="cb"
          @refresh="refreshMarketOverview"
        />
        
        <!-- 可转债列表 -->
        <CbListSection
          v-model:list-market="listMarket"
          :loading="cbListLoading"
          :items="cbListItems"
          :page="cbListPage"
          :page-size="cbListPageSize"
          :total="cbListTotal"
          @fetch-list="handleFetchCbList"
          @page-change="handleCbListPageChange"
          @size-change="handleCbListSizeChange"
          @search="handleCbListSearch"
          @refresh="handleCbListRefresh"
          @view-details="handleViewCbDetails"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { Coin } from '@element-plus/icons-vue'
import FinancialOverviewSection from '@/components/Market/FinancialOverviewSection.vue'
import CbListSection from '@/components/Cb/CbListSection.vue'
import { useConvertibleBond } from '@/modules/cb/useConvertibleBond'

// 使用可转债组合式函数
const {
  // 市场概览相关
  overview: marketOverview,
  fetchMarketOverview,
  
  // 列表相关
  cbListLoading,
  cbListItems,
  cbListPage,
  cbListPageSize,
  cbListTotal,
  listMarket,
  handleFetchCbList,
  handleCbListPageChange,
  handleCbListSizeChange,
  handleCbListSearch,
  handleCbListRefresh,
  handleViewCbDetails
} = useConvertibleBond()

// 刷新市场概览
const refreshMarketOverview = () => {
  fetchMarketOverview()
}

// 组件挂载时初始化数据
onMounted(() => {
  fetchMarketOverview()
  handleFetchCbList()
})
</script>

<style scoped>
@import '@/assets/styles/views/Market.css';

.page-header-wrapper::before {
  background: linear-gradient(90deg, #67c23a, #85ce61, #a7e991);
}

.page-icon {
  color: #67c23a;
  background: linear-gradient(135deg, rgba(103, 194, 58, 0.15) 0%, rgba(133, 206, 97, 0.15) 100%);
}

.pulse-ring {
  border: 3px solid rgba(103, 194, 58, 0.5);
}

.pulse-ring-inner {
  border: 3px solid rgba(133, 206, 97, 0.3);
}
</style>
```