<template>
  <div class="cb-component-card">
    <div class="cb-component-header">
      <div class="cb-header-left">
        <el-icon class="cb-header-icon"><Document /></el-icon>
        <div class="cb-header-text">
          <span class="cb-header-title">基础信息</span>
        </div>
      </div>
    </div>
    <div class="cb-component-content">
      <el-descriptions :column="2" border v-if="basicInfo">
        <el-descriptions-item label="转债代码">{{ basicInfo.symbol }}</el-descriptions-item>
        <el-descriptions-item label="转债名称">{{ basicInfo.name }}</el-descriptions-item>
        <el-descriptions-item label="正股代码">{{ basicInfo.underlyingSymbol }}</el-descriptions-item>
        <el-descriptions-item label="正股名称">{{ basicInfo.underlyingName }}</el-descriptions-item>
        <el-descriptions-item label="交易市场">
          <el-tag :type="basicInfo.market === 'SH' ? 'success' : 'warning'">
            {{ basicInfo.market === 'SH' ? '沪市' : '深市' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发行日期">{{ basicInfo.issueDate }}</el-descriptions-item>
        <el-descriptions-item label="到期日期">{{ basicInfo.maturityDate }}</el-descriptions-item>
        <el-descriptions-item label="发行价格">{{ basicInfo.issuePrice }}元</el-descriptions-item>
        <el-descriptions-item label="面值">{{ basicInfo.faceValue }}元</el-descriptions-item>
        <el-descriptions-item label="发行规模">{{ basicInfo.issueAmount }}亿元</el-descriptions-item>
        <el-descriptions-item label="转股价格">{{ basicInfo.conversionPrice }}元</el-descriptions-item>
        <el-descriptions-item label="转股比例">{{ basicInfo.conversionRatio }}</el-descriptions-item>
        <el-descriptions-item label="转股起始日">{{ basicInfo.conversionStartDate }}</el-descriptions-item>
        <el-descriptions-item label="转股截止日">{{ basicInfo.conversionEndDate }}</el-descriptions-item>
        <el-descriptions-item label="信用评级">{{ basicInfo.creditRating }}</el-descriptions-item>
        <el-descriptions-item label="评级机构">{{ basicInfo.ratingAgency }}</el-descriptions-item>
        <el-descriptions-item label="评级日期">{{ basicInfo.ratingDate }}</el-descriptions-item>
      </el-descriptions>
      <div v-else class="no-data">
        <el-empty description="暂无基础信息" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Document } from '@element-plus/icons-vue'
import { CbApiService } from '@/modules/cb/cbApiService'
import type { ConvertibleBondBasicInfo } from '@/modules/cb/types/cbTypes'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

const basicInfo = ref<ConvertibleBondBasicInfo | null>(null)
const loading = ref(false)

const fetchBasicInfo = async () => {
  if (!props.symbol || !props.market) return
  
  try {
    loading.value = true
    const response = await CbApiService.basicInfo.getBasicInfo({
      symbol: props.symbol,
      market: props.market
    })
    
    if (response.success && response.data) {
      basicInfo.value = response.data
    }
  } catch (error) {
    // 获取可转债基础信息失败，静默处理
  } finally {
    loading.value = false
  }
}

// 监听参数变化，重新获取数据
watch(() => [props.symbol, props.market], fetchBasicInfo, { immediate: true })
</script>

<style scoped>
@import '@/assets/styles/components/CbComponents.css';

.no-data {
  padding: 40px 0;
  text-align: center;
}
</style>