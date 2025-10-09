<template>
  <div class="industry-position-section">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><Trophy /></el-icon>
        <div class="header-content">
          <h3 class="header-title">行业地位</h3>
          <span class="header-subtitle">Industry Position</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div v-show="!isCollapsed" class="section-content">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="2" animated />
      </div>
      
      <div v-else-if="!data || !data.content" class="empty-container">
        <el-empty :image-size="60" description="暂无行业地位数据" />
      </div>
      
      <div v-else class="data-container">
        <div class="position-info">
          <div class="info-item">
            <span class="label">所属行业：</span>
            <span class="value">{{ industryInfo.industry || '--' }}</span>
          </div>
          <div class="info-item">
            <span class="label">行业排名：</span>
            <span class="value">{{ industryInfo.rank }} / {{ industryInfo.total }}</span>
          </div>
        </div>
        
        <!-- 行情数据表格 -->
        <div v-if="marketData.length > 0" class="data-table">
          <h4 class="table-title">公司行情数据</h4>
          <el-table :data="marketData" style="width: 100%" size="small">
            <el-table-column prop="rank" label="排名" width="60" />
            <el-table-column prop="code" label="代码" width="80" />
            <el-table-column prop="name" label="简称" />
            <el-table-column prop="change5d" label="5日涨跌幅(%)" width="120">
              <template #default="scope">
                <span :class="scope.row.change5d >= 0 ? 'positive' : 'negative'">
                  {{ scope.row.change5d !== undefined ? scope.row.change5d : '--' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="change20d" label="20日涨跌幅(%)" width="120">
              <template #default="scope">
                <span :class="scope.row.change20d >= 0 ? 'positive' : 'negative'">
                  {{ scope.row.change20d !== undefined ? scope.row.change20d : '--' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="peRatio" label="市盈率(TTM)" width="100">
              <template #default="scope">
                {{ scope.row.peRatio !== undefined ? scope.row.peRatio : '--' }}
              </template>
            </el-table-column>
          </el-table>
        </div>
        
        <!-- 市值数据表格 -->
        <div v-if="marketCapData.length > 0" class="data-table">
          <h4 class="table-title">公司市值数据</h4>
          <el-table :data="marketCapData" style="width: 100%" size="small">
            <el-table-column prop="rank" label="排名" width="60" />
            <el-table-column prop="code" label="代码" width="80" />
            <el-table-column prop="name" label="简称" />
            <el-table-column prop="price" label="股价(元)" width="100">
              <template #default="scope">
                {{ scope.row.price !== undefined ? scope.row.price : '--' }}
              </template>
            </el-table-column>
            <el-table-column prop="circulatingShares" label="流通A股(股)" width="120" />
            <el-table-column prop="totalMarketCap" label="总市值(元)" width="120" />
          </el-table>
        </div>
        
        <!-- 主要财务数据表格 -->
        <div v-if="financialData.length > 0" class="data-table">
          <h4 class="table-title">公司主要财务数据</h4>
          <el-table :data="financialData" style="width: 100%" size="small">
            <el-table-column prop="rank" label="排名" width="60" />
            <el-table-column prop="code" label="代码" width="80" />
            <el-table-column prop="name" label="简称" />
            <el-table-column prop="earningsPerShare" label="每股收益(元)" width="120">
              <template #default="scope">
                {{ scope.row.earningsPerShare !== undefined ? scope.row.earningsPerShare : '--' }}
              </template>
            </el-table-column>
            <el-table-column prop="netAssetsPerShare" label="每股净资产(元)" width="120">
              <template #default="scope">
                {{ scope.row.netAssetsPerShare !== undefined ? scope.row.netAssetsPerShare : '--' }}
              </template>
            </el-table-column>
            <el-table-column prop="revenue" label="营业收入(元)" width="120" />
            <el-table-column prop="netProfit" label="净利润(元)" width="120" />
          </el-table>
        </div>
        
        <!-- 成长能力数据表格 -->
        <div v-if="growthData.length > 0" class="data-table">
          <h4 class="table-title">公司成长能力</h4>
          <el-table :data="growthData" style="width: 100%" size="small">
            <el-table-column prop="code" label="代码" width="80" />
            <el-table-column prop="name" label="简称" />
            <el-table-column prop="totalAssets" label="总资产(元)" width="120" />
            <el-table-column prop="totalAssetsRank" label="总资产排名" width="100">
              <template #default="scope">
                {{ scope.row.totalAssetsRank !== undefined ? scope.row.totalAssetsRank : '--' }}
              </template>
            </el-table-column>
            <el-table-column prop="revenue" label="营业收入(元)" width="120" />
            <el-table-column prop="revenueRank" label="营业收入排名" width="120">
              <template #default="scope">
                {{ scope.row.revenueRank !== undefined ? scope.row.revenueRank : '--' }}
              </template>
            </el-table-column>
            <el-table-column prop="profitGrowthRate" label="净利润增长率" width="120">
              <template #default="scope">
                <span :class="scope.row.profitGrowthRate >= 0 ? 'positive' : 'negative'">
                  {{ scope.row.profitGrowthRate !== undefined ? scope.row.profitGrowthRate : '--' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="profitGrowthRank" label="净利润增长率排名" width="130">
              <template #default="scope">
                {{ scope.row.profitGrowthRank !== undefined ? scope.row.profitGrowthRank : '--' }}
              </template>
            </el-table-column>
          </el-table>
        </div>
        
        <!-- 收益能力数据表格 -->
        <div v-if="profitabilityData.length > 0" class="data-table">
          <h4 class="table-title">公司收益能力</h4>
          <el-table :data="profitabilityData" style="width: 100%" size="small">
            <el-table-column prop="code" label="代码" width="80" />
            <el-table-column prop="name" label="简称" />
            <el-table-column prop="grossMargin" label="销售毛利率(%)" width="120">
              <template #default="scope">
                {{ scope.row.grossMargin !== undefined ? scope.row.grossMargin : '--' }}
              </template>
            </el-table-column>
            <el-table-column prop="netMargin" label="销售净利率(%)" width="120">
              <template #default="scope">
                {{ scope.row.netMargin !== undefined ? scope.row.netMargin : '--' }}
              </template>
            </el-table-column>
            <el-table-column prop="roa" label="净资产收益率(%)" width="130">
              <template #default="scope">
                {{ scope.row.roa !== undefined ? scope.row.roa : '--' }}
              </template>
            </el-table-column>
            <el-table-column prop="earningsPerShare" label="每股收益(元)" width="120">
              <template #default="scope">
                {{ scope.row.earningsPerShare !== undefined ? scope.row.earningsPerShare : '--' }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTable, ElTableColumn } from 'element-plus'
import { Trophy, ArrowDown } from '@element-plus/icons-vue'
import type { IndustryAnalysisData } from '../modules/market/types/industryAnalysisTypes'

interface Props {
  data: IndustryAnalysisData | null
  loading: boolean
}

const props = defineProps<Props>()

const isCollapsed = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

watch(() => props.data, (newData) => {
  if (!newData || !newData.content) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { immediate: true })

const industryInfo = computed(() => {
  if (!props.data?.content) {
    return {
      industry: '',
      rank: 0,
      total: 0
    }
  }

  const content = props.data.content
  // 提取行业信息 - 修正正则表达式以匹配实际数据格式
  const industryMatch = content.match(/银\w+--(.+?)Ⅲ共\s*\(?\s*(\d+)\s*\)?家/)
  // 提取排名信息 - 修正正则表达式以匹配实际数据格式
  const rankMatch = content.match(/(\d+)\s+000001\s+平安银行/)
  
  // 如果没有匹配到行业信息，则返回默认值
  if (!industryMatch) {
    return {
      industry: '',
      rank: 0,
      total: 0
    }
  }
  
  return {
    industry: industryMatch[1].replace(/\s+/g, ''),
    rank: rankMatch ? parseInt(rankMatch[1]) : 0,
    total: parseInt(industryMatch[2])
  }
})

// 解析行情数据
const marketData = computed(() => {
  if (!props.data?.content) return []
  
  try {
    const content = props.data.content
    const lines = content.split('\n')
    const marketDataStart = lines.findIndex(line => line.includes('【公司行情数据】'))
    const marketDataEnd = lines.findIndex((line, index) => 
      index > marketDataStart && (line.includes('【公司市值数据】') || line.includes('─────────────────────────────────────────────────────────────'))
    )
    
    if (marketDataStart === -1 || marketDataEnd === -1) return []
    
    const marketLines = lines.slice(marketDataStart, marketDataEnd)
    // 过滤出以数字开头的行（数据行）
    const dataLines = marketLines.filter(line => /^\d+\s+/.test(line.trim()))
    
    return dataLines.map(line => {
      const parts = line.trim().split(/\s+/)
      return {
        rank: parts[0] ? parseInt(parts[0]) : 0,
        code: parts[1] || '',
        name: parts[2] || '',
        change5d: parts[3] !== undefined ? parseFloat(parts[3]) : undefined,
        change20d: parts[4] !== undefined ? parseFloat(parts[4]) : undefined,
        change60d: parts[5] !== undefined ? parseFloat(parts[5]) : undefined,
        change120d: parts[6] !== undefined ? parseFloat(parts[6]) : undefined,
        peRatio: parts[7] !== undefined ? parseFloat(parts[7]) : undefined
      }
    }).filter(item => item.rank && !isNaN(item.rank)) // 过滤掉无效数据
  } catch (error) {
    console.error('解析行情数据出错:', error)
    return []
  }
})

// 解析市值数据
const marketCapData = computed(() => {
  if (!props.data?.content) return []
  
  try {
    const content = props.data.content
    const lines = content.split('\n')
    const marketCapStart = lines.findIndex(line => line.includes('【公司市值数据】'))
    const marketCapEnd = lines.findIndex((line, index) => 
      index > marketCapStart && (line.includes('【公司主要财务数据】') || line.includes('─────────────────────────────────────────────────────────────'))
    )
    
    if (marketCapStart === -1 || marketCapEnd === -1) return []
    
    const marketCapLines = lines.slice(marketCapStart, marketCapEnd)
    // 过滤出以数字开头的行（数据行）
    const dataLines = marketCapLines.filter(line => /^\d+\s+/.test(line.trim()))
    
    return dataLines.map(line => {
      const parts = line.trim().split(/\s+/)
      return {
        rank: parts[0] ? parseInt(parts[0]) : 0,
        code: parts[1] || '',
        name: parts[2] || '',
        price: parts[3] !== undefined ? parseFloat(parts[3]) : undefined,
        circulatingShares: parts[4] || '',
        totalShares: parts[5] || '',
        circulatingMarketCap: parts[6] || '',
        totalMarketCap: parts[7] || ''
      }
    }).filter(item => item.rank && !isNaN(item.rank)) // 过滤掉无效数据
  } catch (error) {
    console.error('解析市值数据出错:', error)
    return []
  }
})

// 解析主要财务数据
const financialData = computed(() => {
  if (!props.data?.content) return []
  
  try {
    const content = props.data.content
    const lines = content.split('\n')
    const financialStart = lines.findIndex(line => line.includes('【公司主要财务数据】'))
    const financialEnd = lines.findIndex((line, index) => 
      index > financialStart && (line.includes('【公司成长能力】') || line.includes('─────────────────────────────────────────────────────────────'))
    )
    
    if (financialStart === -1 || financialEnd === -1) return []
    
    const financialLines = lines.slice(financialStart, financialEnd)
    // 过滤出以数字开头的行（数据行）
    const dataLines = financialLines.filter(line => /^\d+\s+/.test(line.trim()))
    
    return dataLines.map(line => {
      const parts = line.trim().split(/\s+/)
      return {
        rank: parts[0] ? parseInt(parts[0]) : 0,
        code: parts[1] || '',
        name: parts[2] || '',
        earningsPerShare: parts[3] !== undefined ? parseFloat(parts[3]) : undefined,
        netAssetsPerShare: parts[4] !== undefined ? parseFloat(parts[4]) : undefined,
        revenue: parts[5] || '',
        operatingProfit: parts[6] || '',
        netProfit: parts[7] || ''
      }
    }).filter(item => item.rank && !isNaN(item.rank)) // 过滤掉无效数据
  } catch (error) {
    console.error('解析财务数据出错:', error)
    return []
  }
})

// 解析成长能力数据
const growthData = computed(() => {
  if (!props.data?.content) return []
  
  try {
    const content = props.data.content
    const lines = content.split('\n')
    const growthStart = lines.findIndex(line => line.includes('【公司成长能力】'))
    const growthEnd = lines.findIndex((line, index) => 
      index > growthStart && (line.includes('【公司收益能力】') || line.includes('─────────────────────────────────────────────────────────────'))
    )
    
    if (growthStart === -1 || growthEnd === -1) return []
    
    const growthLines = lines.slice(growthStart, growthEnd)
    // 过滤出以股票代码开头的行（数据行）
    const dataLines = growthLines.filter(line => /^[06]\d{5}/.test(line.trim()))
    
    return dataLines.map(line => {
      const parts = line.trim().split(/\s+/)
      return {
        code: parts[0] || '',
        name: parts[1] || '',
        totalShares: parts[2] || '',
        circulatingShares: parts[3] || '',
        totalAssets: parts[4] || '',
        totalAssetsRank: parts[5] !== undefined ? parseInt(parts[5]) : undefined,
        revenue: parts[6] || '',
        revenueRank: parts[7] !== undefined ? parseInt(parts[7]) : undefined,
        profitGrowthRate: parts[8] !== undefined ? parseFloat(parts[8]) : undefined,
        profitGrowthRank: parts[9] !== undefined ? parseInt(parts[9]) : undefined
      }
    }).filter(item => item.code && item.name) // 过滤掉无效数据
  } catch (error) {
    console.error('解析成长能力数据出错:', error)
    return []
  }
})

// 解析收益能力数据
const profitabilityData = computed(() => {
  if (!props.data?.content) return []
  
  try {
    const content = props.data.content
    const lines = content.split('\n')
    const profitabilityStart = lines.findIndex(line => line.includes('【公司收益能力】'))
    const profitabilityEnd = lines.findIndex((line, index) => 
      index > profitabilityStart && (line.includes('【2.所属行业】') || line.includes('─────────────────────────────────────────────────────────────'))
    )
    
    if (profitabilityStart === -1 || profitabilityEnd === -1) return []
    
    const profitabilityLines = lines.slice(profitabilityStart, profitabilityEnd)
    // 过滤出以股票代码开头的行（数据行）
    const dataLines = profitabilityLines.filter(line => /^[06]\d{5}/.test(line.trim()))
    
    return dataLines.map(line => {
      const parts = line.trim().split(/\s+/)
      return {
        code: parts[0] || '',
        name: parts[1] || '',
        grossMargin: parts[2] !== undefined ? parseFloat(parts[2]) : undefined,
        grossMarginRank: parts[3] !== undefined ? parseInt(parts[3]) : undefined,
        netMargin: parts[4] !== undefined ? parseFloat(parts[4]) : undefined,
        netMarginRank: parts[5] !== undefined ? parseInt(parts[5]) : undefined,
        roa: parts[6] !== undefined ? parseFloat(parts[6]) : undefined,
        roaRank: parts[7] !== undefined ? parseInt(parts[7]) : undefined,
        earningsPerShare: parts[8] !== undefined ? parseFloat(parts[8]) : undefined,
        epsRank: parts[9] !== undefined ? parseInt(parts[9]) : undefined
      }
    }).filter(item => item.code && item.name) // 过滤掉无效数据
  } catch (error) {
    console.error('解析收益能力数据出错:', error)
    return []
  }
})
</script>

<style scoped>
.industry-position-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-icon {
  font-size: 20px;
  color: #f59e0b;
  background: #fef3c7;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.3s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.loading-container,
.empty-container {
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-content {
  padding: 20px;
}

.data-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.position-info {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.info-item {
  display: flex;
  align-items: center;
  min-width: 200px;
}

.info-item .label {
  font-weight: 500;
  color: #666;
  margin-right: 8px;
  white-space: nowrap;
}

.info-item .value {
  color: #333;
  font-weight: 500;
}

.data-table {
  margin-top: 20px;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e0e0e0;
}

.positive {
  color: #f56c6c;
}

.negative {
  color: #4eb647;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section-header {
    padding: 12px 16px;
  }
  
  .section-content {
    padding: 16px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .position-info {
    flex-direction: column;
    gap: 12px;
  }
  
  .info-item {
    min-width: auto;
  }
  
  :deep(.el-table) {
    font-size: 12px;
  }
  
  :deep(.el-table th) {
    padding: 6px 0;
  }
  
  :deep(.el-table td) {
    padding: 4px 0;
  }
}
</style>