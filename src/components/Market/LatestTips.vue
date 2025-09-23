<template>
  <el-card class="latest-tips-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span>{{ basicInfo.companyName || '公司基本信息' }}</span>
        <div>
          <el-tag size="small" v-if="symbol">{{ symbol }} · {{ market }}</el-tag>
          <el-button size="small" type="primary" @click="refresh" :loading="loading" style="margin-left:8px;">刷新</el-button>
        </div>
      </div>
    </template>
    <el-tabs v-model="activeTab" class="latest-tips-tabs" @tab-change="handleTabChange">
      <!-- 最新提示 Tab -->
      <el-tab-pane label="最新提示" name="latestTips">
        <div class="tips-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <template v-else>
            <div class="tips-modules">
              <!-- 最新提醒 -->
              <LatestReminder
                :data="latestReminderData"
                :importance="latestReminderImportance"
                :date="latestReminderDate"
                :source="latestReminderSource"
                :original-content="latestReminderOriginal"
                class="module-item"
              />
              
              <!-- 机构持股变化 -->
              <InstitutionalHoldings
                :data="institutionalHoldingsData"
                :importance="institutionalHoldingsImportance"
                :date="institutionalHoldingsDate"
                :source="institutionalHoldingsSource"
                :original-content="institutionalHoldingsOriginal"
                class="module-item"
              />
              
              <!-- 概念板块 -->
              <ConceptSectors
                :data="conceptSectorsData"
                :importance="conceptSectorsImportance"
                :date="conceptSectorsDate"
                :source="conceptSectorsSource"
                :original-content="conceptSectorsOriginal"
                class="module-item"
              />
              
              <!-- 风险提示 -->
              <RiskWarning
                :data="riskWarningData"
                :importance="riskWarningImportance"
                :date="riskWarningDate"
                :source="riskWarningSource"
                :original-content="riskWarningOriginal"
                class="module-item"
              />
            </div>
            
            <!-- 其他提示信息 -->
            <template v-if="tipsData && tipsData.length > 0">
              <el-divider />
              <el-collapse v-model="activeCollapseItems" accordion>
                <el-collapse-item 
                  v-for="(tip, index) in tipsData" 
                  :key="index" 
                  :name="index"
                  :title="tip.title || `提示 ${index + 1}`"
                >
                  <div class="tip-content">
                    <p>{{ tip.content }}</p>
                    <div class="tip-meta">
                      <el-tag type="info" size="small">{{ tip.date }}</el-tag>
                    </div>
                  </div>
                </el-collapse-item>
              </el-collapse>
            </template>
            
          </template>
        </div>
      </el-tab-pane>
      
      <!-- 公司概况 Tab -->
      <el-tab-pane label="公司概况" name="companyProfile">
        <CompanyProfileSection 
          :symbol="symbol" 
          :market="market"
        />
      </el-tab-pane>
      
      <!-- 财务分析 Tab -->
      <el-tab-pane label="财务分析" name="financialAnalysis">
        <div class="financial-analysis-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="财务分析数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 股本结构 Tab -->
      <el-tab-pane label="股本结构" name="capitalStructure">
        <div class="capital-structure-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="股本结构数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 股东研究 Tab -->
      <el-tab-pane label="股东研究" name="shareholderResearch">
        <div class="shareholder-research-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="股东研究数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 机构持股 Tab -->
      <el-tab-pane label="机构持股" name="institutionalHoldings">
        <div class="institutional-holdings-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <InstitutionalHoldings 
            :data="institutionalHoldingsData"
            :importance="institutionalHoldingsImportance"
            :date="institutionalHoldingsDate"
            :source="institutionalHoldingsSource"
            :original-content="institutionalHoldingsOriginal"
            v-if="!loading"
          />
          <el-empty v-if="!institutionalHoldingsData && !loading" description="暂无机构持股数据" />
        </div>
      </el-tab-pane>
      
      <!-- 分红融资 Tab -->
      <el-tab-pane label="分红融资" name="dividendsFinancing">
        <div class="dividends-financing-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="分红融资数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 高管治理 Tab -->
      <el-tab-pane label="高管治理" name="executiveGovernance">
        <div class="executive-governance-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="高管治理数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 资金动向 Tab -->
      <el-tab-pane label="资金动向" name="fundFlows">
        <div class="fund-flows-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="资金动向数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 资本运作 Tab -->
      <el-tab-pane label="资本运作" name="capitalOperations">
        <div class="capital-operations-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="资本运作数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 热点题材 Tab -->
      <el-tab-pane label="热点题材" name="hotThemes">
        <div class="hot-themes-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="热点题材数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 公司公告 Tab -->
      <el-tab-pane label="公司公告" name="companyAnnouncements">
        <div class="company-announcements-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="公司公告数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 公司报道 Tab -->
      <el-tab-pane label="公司报道" name="companyReports">
        <div class="company-reports-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="公司报道数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 经营分析 Tab -->
      <el-tab-pane label="经营分析" name="businessAnalysis">
        <div class="business-analysis-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="经营分析数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 行业分析 Tab -->
      <el-tab-pane label="行业分析" name="industryAnalysis">
        <div class="industry-analysis-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="行业分析数据待实现" />
        </div>
      </el-tab-pane>
      
      <!-- 研报评级 Tab -->
      <el-tab-pane label="研报评级" name="researchReports">
        <div class="research-reports-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="研报评级数据待实现" />
        </div>
      </el-tab-pane>
    </el-tabs>
  </el-card>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed, nextTick } from 'vue'
import CompanyProfileSection from './CompanyProfileSection.vue'
import LatestReminder from './LatestReminder/LatestReminder.vue'
import InstitutionalHoldings from './InstitutionalHoldings/InstitutionalHoldings.vue'
import ConceptSectors from './ConceptSectors/ConceptSectors.vue'
import RiskWarning from './RiskWarning/RiskWarning.vue'
import { useLatestTipsStore } from '@/modules/market/latestTipsStore'
import { useCompanyProfile } from '../CompanyProfile'
import { parseRiskWarning } from '@/modules/market/riskWarningParser'

// 环境变量
const isDev = import.meta.env.DEV

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

// 使用公司信息组合函数
const { basicInfo, refresh: refreshCompanyProfile } = useCompanyProfile(props)

// 使用最新的独立store
const latestTipsStore = useLatestTipsStore()

// 状态管理
const activeTab = ref('latestTips')
const activeCollapseItems = ref<number[]>([])
const loading = ref(false)

// 从 store 中获取当前股票的最新提示数据
const getCurrentTips = computed(() => {
  console.log('getCurrentTips 计算:', {
    symbol: props.symbol,
    storeData: latestTipsStore.latestTips,
    hasSymbol: !!props.symbol
  })
  
  if (props.symbol) {
    const result = latestTipsStore.getLatestTips(props.symbol)
    console.log('使用 symbol 获取数据:', result)
    return result
  }
  
  // 如果没有 symbol，尝试使用默认测试数据
  const defaultSymbol = '000001'
  const defaultData = latestTipsStore.getLatestTips(defaultSymbol)
  console.log('使用默认 symbol 获取数据:', defaultData)
  if (defaultData) {
    return defaultData
  }
  
  console.log('没有找到任何数据')
  return null
})

// 最新提醒数据
const latestReminderData = computed(() => {
  const tips = getCurrentTips.value
  return tips?.latestReminder?.data || null
})

const latestReminderImportance = computed(() => {
  const tips = getCurrentTips.value
  return tips?.latestReminder?.importance || 'medium'
})

const latestReminderDate = computed(() => {
  const tips = getCurrentTips.value
  return tips?.latestReminder?.date || ''
})

const latestReminderSource = computed(() => {
  const tips = getCurrentTips.value
  return tips?.latestReminder?.source || ''
})

const latestReminderOriginal = computed(() => {
  const tips = getCurrentTips.value
  return tips?.latestReminder?.originalContent || ''
})

// 机构持股变化数据
const institutionalHoldingsData = computed(() => {
  const tips = getCurrentTips.value
  // 如果有解析后的数据则使用，否则尝试使用原始内容
  if (tips?.institutionalHoldings?.data) {
    return tips.institutionalHoldings.data
  }
  // 如果有原始内容，尝试解析
  if (tips?.institutionalHoldings?.originalContent) {
    return { rawContent: tips.institutionalHoldings.originalContent }
  }
  return null
})

const institutionalHoldingsImportance = computed(() => {
  const tips = getCurrentTips.value
  return tips?.institutionalHoldings?.importance || 'medium'
})

const institutionalHoldingsDate = computed(() => {
  const tips = getCurrentTips.value
  return tips?.institutionalHoldings?.date || ''
})

const institutionalHoldingsSource = computed(() => {
  const tips = getCurrentTips.value
  return tips?.institutionalHoldings?.source || ''
})

const institutionalHoldingsOriginal = computed(() => {
  const tips = getCurrentTips.value
  return tips?.institutionalHoldings?.originalContent || ''
})

// 概念板块数据
const conceptSectorsData = computed(() => {
  const tips = getCurrentTips.value
  console.log('conceptSectorsData 计算:', {
    tips,
    conceptSectors: tips?.conceptSectors,
    hasData: !!tips?.conceptSectors?.data,
    hasOriginalContent: !!tips?.conceptSectors?.originalContent
  })
  
  // 优先使用解析后的结构化数据
  if (tips?.conceptSectors?.data) {
    console.log('使用解析后的数据:', tips.conceptSectors.data)
    return tips.conceptSectors.data
  }
  
  // 其次尝试使用原始内容
  if (tips?.conceptSectors?.originalContent) {
    console.log('使用原始内容数据:', tips.conceptSectors.originalContent)
    return {
      rawContent: tips.conceptSectors.originalContent
    }
  }
  
  // 最后尝试从最新提醒的原始内容中提取概念板块信息
  const latestReminderContent = getCurrentTips.value?.latestReminder?.originalContent || ''
  if (latestReminderContent) {
    console.log('尝试从最新提醒原始内容中提取概念板块数据')
    // 使用更精确的正则表达式匹配概念板块部分
    const conceptSectionMatch = latestReminderContent.match(/3\.?概念板块[\s\S]*?(?:4\.?风险提示|$)/i)
    if (conceptSectionMatch) {
      const conceptSection = conceptSectionMatch[0].trim()
      console.log('成功提取概念板块内容:', conceptSection)
      return {
        rawContent: conceptSection
      }
    }
  }
  
  console.log('未找到有效的概念板块数据')
  return null
})

const conceptSectorsImportance = computed(() => {
  const tips = getCurrentTips.value
  return tips?.conceptSectors?.importance || 'medium'
})

const conceptSectorsDate = computed(() => {
  const tips = getCurrentTips.value
  return tips?.conceptSectors?.date || ''
})

const conceptSectorsSource = computed(() => {
  const tips = getCurrentTips.value
  return tips?.conceptSectors?.source || ''
})

const conceptSectorsOriginal = computed(() => {
  const tips = getCurrentTips.value
  let originalContent = tips?.conceptSectors?.originalContent || ''
  
  // 如果没有 originalContent 但有 data.rawContent，使用 rawContent
  if (!originalContent && tips?.conceptSectors?.data?.rawContent) {
    originalContent = tips.conceptSectors.data.rawContent
    console.log('使用 data.rawContent 作为 originalContent')
  }
  
  // 如果仍然没有内容，尝试从最新提醒的原始内容中提取概念板块部分
  if (!originalContent) {
    const latestTipsOriginalContent = getCurrentTips.value?.latestReminder?.originalContent || ''
    if (latestTipsOriginalContent && latestTipsOriginalContent.includes('3.概念板块')) {
      console.log('从最新提示原始内容中提取概念板块数据')
      // 提取概念板块部分，包括"3.概念板块"标题直到"4.风险提示"或文件结尾
      // 改进正则表达式，确保捕获完整的概念板块内容
      const conceptSectionMatch = latestTipsOriginalContent.match(/3\.概念板块\s*[\r\n]+([\s\S]*?)(?=\d+\.|\s*$)/i)
      if (conceptSectionMatch) {
        // 包含标题和内容
        originalContent = '3.概念板块\n' + conceptSectionMatch[1]
        console.log('提取的概念板块内容:', originalContent)
      } else {
        // 备用方案：直接匹配从"3.概念板块"到"4.风险提示"的内容
        const fallbackMatch = latestTipsOriginalContent.match(/3\.概念板块[\s\S]*?(?=4\.风险提示|$)/i)
        if (fallbackMatch) {
          originalContent = fallbackMatch[0]
          console.log('备用方案提取的概念板块内容:', originalContent)
        }
      }
    }
  }
  
  console.log('conceptSectorsOriginal 计算:', {
    tips,
    originalContent,
    hasOriginalContent: !!originalContent
  })
  return originalContent
})

// 风险提示数据
const riskWarningData = computed(() => {
  const tips = getCurrentTips.value
  console.log('riskWarningData 计算:', tips?.riskWarning)
  // 如果有解析后的数据则使用，否则尝试使用原始内容
  if (tips?.riskWarning?.data && Object.keys(tips?.riskWarning?.data).length > 0) {
    console.log('使用已解析的数据:', tips.riskWarning.data)
    return tips.riskWarning.data
  }
  // 如果有原始内容，尝试解析
  if (riskWarningOriginal.value) {
    console.log('尝试解析原始内容:', riskWarningOriginal.value)
    const parsed = parseRiskWarning(riskWarningOriginal.value)
    console.log('解析结果:', parsed)
    return parsed
  }
  console.log('没有可用的数据')
  return null
})

const riskWarningImportance = computed(() => {
  const tips = getCurrentTips.value
  return tips?.riskWarning?.importance || 'medium'
})

const riskWarningDate = computed(() => {
  const tips = getCurrentTips.value
  return tips?.riskWarning?.date || ''
})

const riskWarningSource = computed(() => {
  const tips = getCurrentTips.value
  return tips?.riskWarning?.source || ''
})

const riskWarningOriginal = computed(() => {
  const tips = getCurrentTips.value
  let originalContent = tips?.riskWarning?.originalContent || ''
  
  // 如果没有 originalContent 但有 data.rawContent，使用 rawContent
  if (!originalContent && tips?.riskWarning?.data?.rawContent) {
    originalContent = tips.riskWarning.data.rawContent
  }
  
  // 如果仍然没有内容，尝试从最新提醒的原始内容中提取风险提示部分
  if (!originalContent) {
    const latestTipsOriginalContent = getCurrentTips.value?.latestReminder?.originalContent || ''
    console.log('从最新提醒中提取风险提示部分，原始内容:', latestTipsOriginalContent)
    if (latestTipsOriginalContent && latestTipsOriginalContent.includes('4.风险提示')) {
      // 提取风险提示部分，从"4.风险提示"开始直到特定分隔符
      const riskWarningSectionMatch = latestTipsOriginalContent.match(/4\.风险提示[\s\S]*?(?=\s*─────────────────────────────────────────────────────────────|\s*免责条款|\s*$)/i)
      if (riskWarningSectionMatch) {
        originalContent = riskWarningSectionMatch[0]
        console.log('匹配到的风险提示内容:', originalContent)
      } else {
        // 备用方案：直接匹配从"4.风险提示"到文件结尾的内容
        const fallbackMatch = latestTipsOriginalContent.match(/4\.风险提示[\s\S]*?$/i)
        if (fallbackMatch) {
          originalContent = fallbackMatch[0]
          console.log('备用方案匹配到的风险提示内容:', originalContent)
        }
      }
    }
  }
  
  console.log('风险预警原始内容:', originalContent)
  return originalContent
})

// 其他提示数据（非结构化）
const tipsData = computed(() => {
  const tips = getCurrentTips.value
  const rawTips = tips?.tips || tips?.latestTips || []
  return Array.isArray(rawTips) ? rawTips : []
})

// 计算属性：判断各模块是否有有效数据
const hasLatestReminder = computed(() => {
  const data = latestReminderData.value
  return !!(data && (
    data.indicatorsTable ||
    data.metricsSummary ||
    data.latestEvents ||
    data.additionalTables
  ))
})

const hasInstitutionalHoldings = computed(() => {
  const data = institutionalHoldingsData.value
  return !!(data && (
    data.headers ||
    data.rows ||
    data.summary ||
    data.trends ||
    data.rawContent
  ))
})

const hasConceptSectors = computed(() => {
  const data = conceptSectorsData.value
  const original = conceptSectorsOriginal.value
  return !!(data && (
    data.headers ||
    data.rows ||
    data.summary ||
    data.hotConcepts ||
    data.trends ||
    data.rawContent
  )) || !!(original && original.trim())
})

const hasRiskWarning = computed(() => {
  const data = riskWarningData.value
  return !!(data && (
    data.content ||
    data.categories ||
    data.indicators ||
    data.summary ||
    data.reminders
  ))
})

const hasStructuredTips = computed(() => {
  return hasLatestReminder.value || 
         hasInstitutionalHoldings.value || 
         hasConceptSectors.value || 
         hasRiskWarning.value
})

// 获取最新提示数据
const fetchLatestTips = async () => {
  console.log('fetchLatestTips 被调用', {
    symbol: props.symbol,
    market: props.market
  })
  
  if (!props.symbol || !props.market) {
    console.log('跳过获取数据，缺少 symbol 或 market')
    return
  }
  
  try {
    loading.value = true
    await latestTipsStore.fetchLatestTips(props.symbol, props.market)
    console.log('API 数据获取成功')
  } catch (error) {
    console.error('获取最新提示数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 刷新所有数据
const refresh = () => {
  if (props.symbol && props.market) {
    fetchLatestTips()
    refreshCompanyProfile()
  }
}

// 处理标签页切换
const handleTabChange = (tabName: string) => {
  if (tabName === 'latestTips' || tabName === 'institutionalHoldings') {
    fetchLatestTips()
  }
}

// 监听股票代码和市场变化
watch(() => [props.symbol, props.market], ([newSymbol, newMarket], [oldSymbol, oldMarket]) => {
  if (newSymbol !== oldSymbol || newMarket !== oldMarket) {
    if ((activeTab.value === 'latestTips' || activeTab.value === 'institutionalHoldings') && props.symbol && props.market) {
      fetchLatestTips()
    }
    if (props.symbol && props.market) {
      refreshCompanyProfile()
    }
  }
})

// 组件挂载时获取数据
onMounted(() => {
  console.log('LatestTips 组件已挂载', {
    symbol: props.symbol,
    market: props.market,
    activeTab: activeTab.value
  })
  
  if ((activeTab.value === 'latestTips' || activeTab.value === 'institutionalHoldings') && props.symbol && props.market) {
    console.log('开始获取最新提示数据')
    fetchLatestTips()
  } else {
    console.log('跳过获取数据，原因:', {
      activeTab: activeTab.value,
      symbol: props.symbol,
      market: props.market
    })
  }
  
  if (props.symbol && props.market) {
    refreshCompanyProfile()
  }
})
</script>

<style scoped>
.latest-tips-container {
  width: 100%;
}

.latest-tips-tabs {
  width: 100%;
}

.tips-content,
.financial-analysis-content,
.capital-structure-content,
.shareholder-research-content,
.institutional-holdings-content,
.dividends-financing-content,
.executive-governance-content,
.fund-flows-content,
.capital-operations-content,
.hot-themes-content,
.company-announcements-content,
.company-reports-content,
.business-analysis-content,
.industry-analysis-content,
.research-reports-content {
  padding: 20px;
  min-height: 300px;
}

.tip-content {
  padding: 15px 0;
}

.tip-meta {
  margin-top: 10px;
}

.tip-content p {
  margin: 0;
  line-height: 1.6;
}

.latest-tips-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.tips-modules {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 20px;
}

.module-item {
  margin-bottom: 16px;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
}
</style>