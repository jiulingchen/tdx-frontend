<template>
  <el-card class="latest-tips-card" >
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
            <div v-if="!symbol" class="center">
              <el-empty description="请选择股票代码" />
            </div>
            <div v-else class="tips-modules">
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
          <div v-if="!symbol" class="center">
            <el-empty description="请选择股票代码" />
          </div>
          <template v-else>
            <el-skeleton v-if="loading" :rows="5" animated />
            <div v-else-if="financialData" class="financial-modules">
              <!-- 财务指标 -->
              <FinancialIndicators 
                :loading="loading" 
                :indicators="financialData.financialIndicators"
              />
              
              <!-- 报表摘要 -->
              <ReportSummary 
                :loading="loading" 
                :summary="financialData.reportSummary"
              />
              
              <!-- 异动科目 -->
              <SubjectChanges 
                :loading="loading" 
                :changes="financialData.subjectChanges"
              />
              
              <!-- 环比分析 -->
              <RingAnalysis 
                :loading="loading" 
                :analysis="financialData.ringAnalysis"
              />
            </div>
            <div v-else class="center">
              <el-empty description="暂无财务数据" />
            </div>
          </template>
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
import FinancialIndicators from "./FinancialAnalysis/FinancialIndicators.vue"
import ReportSummary from "./FinancialAnalysis/ReportSummary.vue"
import SubjectChanges from "./FinancialAnalysis/SubjectChanges.vue"
import RingAnalysis from "./FinancialAnalysis/RingAnalysis.vue"
import { useLatestTipsStore } from '@/modules/market/latestTipsStore'
import { useCompanyProfile } from '@/modules/market/CompanyProfile'
import { parseRiskWarning } from '@/modules/market/riskWarningParser'
import { fetchFinancialData, type ParsedFinancialContent } from "@/services/financialService"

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
const financialData = ref<ParsedFinancialContent | null>(null)
const activeTab = ref('latestTips')
const activeCollapseItems = ref<number[]>([])
const loading = ref(false)

// 从 store 中获取当前股票的最新提示数据
const getCurrentTips = computed(() => {

  if (props.symbol) {
    const result = latestTipsStore.getLatestTips(props.symbol)
    return result
  }

  // 如果没有 symbol，尝试使用默认测试数据
  const defaultSymbol = '000001'
  const defaultData = latestTipsStore.getLatestTips(defaultSymbol)
  if (defaultData) {
    return defaultData
  }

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

  // 优先使用解析后的结构化数据
  if (tips?.conceptSectors?.data) {
    return tips.conceptSectors.data
  }

  // 其次尝试使用原始内容
  if (tips?.conceptSectors?.originalContent) {
    return {
      rawContent: tips.conceptSectors.originalContent
    }
  }

  // 最后尝试从最新提醒的原始内容中提取概念板块信息
  const latestReminderContent = getCurrentTips.value?.latestReminder?.originalContent || ''
  if (latestReminderContent) {
    // 使用更精确的正则表达式匹配概念板块部分
    const conceptSectionMatch = latestReminderContent.match(/3\.?概念板块[\s\S]*?(?:4\.?风险提示|$)/i)
    if (conceptSectionMatch) {
      const conceptSection = conceptSectionMatch[0].trim()
      return {
        rawContent: conceptSection
      }
    }
  }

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
  }

  // 如果仍然没有内容，尝试从最新提醒的原始内容中提取概念板块部分
  if (!originalContent) {
    const latestTipsOriginalContent = getCurrentTips.value?.latestReminder?.originalContent || ''
    if (latestTipsOriginalContent && latestTipsOriginalContent.includes('3.概念板块')) {
      // 提取概念板块部分，包括"3.概念板块"标题直到"4.风险提示"或文件结尾
      // 改进正则表达式，确保捕获完整的概念板块内容
      const conceptSectionMatch = latestTipsOriginalContent.match(/3\.概念板块\s*[\r\n]+([\s\S]*?)(?=\d+\.|\s*$)/i)
      if (conceptSectionMatch) {
        // 包含标题和内容
        originalContent = '3.概念板块\n' + conceptSectionMatch[1]
      } else {
        // 备用方案：直接匹配从"3.概念板块"到"4.风险提示"的内容
        const fallbackMatch = latestTipsOriginalContent.match(/3\.概念板块[\s\S]*?(?=4\.风险提示|$)/i)
        if (fallbackMatch) {
          originalContent = fallbackMatch[0]
        }
      }
    }
  }

  return originalContent
})

// 风险提示数据
const riskWarningData = computed(() => {
  const tips = getCurrentTips.value
  // 如果有解析后的数据则使用，否则尝试使用原始内容
  if (tips?.riskWarning?.data && Object.keys(tips?.riskWarning?.data).length > 0) {
    return tips.riskWarning.data
  }
  // 如果有原始内容，尝试解析
  if (riskWarningOriginal.value) {
    const parsed = parseRiskWarning(riskWarningOriginal.value)
    return parsed
  }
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
    if (latestTipsOriginalContent && latestTipsOriginalContent.includes('4.风险提示')) {
      // 提取风险提示部分，从"4.风险提示"开始直到特定分隔符
      const riskWarningSectionMatch = latestTipsOriginalContent.match(/4\.风险提示[\s\S]*?(?=\s*─────────────────────────────────────────────────────────────|\s*免责条款|\s*$)/i)
      if (riskWarningSectionMatch) {
        originalContent = riskWarningSectionMatch[0]
      } else {
        // 备用方案：直接匹配从"4.风险提示"到文件结尾的内容
        const fallbackMatch = latestTipsOriginalContent.match(/4\.风险提示[\s\S]*?$/i)
        if (fallbackMatch) {
          originalContent = fallbackMatch[0]
        }
      }
    }
  }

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
  if (!props.symbol || !props.market) {
    return
  }

  try {
    loading.value = true
    await latestTipsStore.fetchLatestTips(props.symbol, props.market)
  } catch (error) {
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

// 获取财务数据
const fetchFinancialDataForSymbol = async () => {
  if (!props.symbol) {
    return
  }

  try {
    loading.value = true
    const result = await fetchFinancialData(props.symbol, props.market)
    financialData.value = result.content
  } catch (error) {
    console.error("获取财务数据失败:", error)
    financialData.value = null
  } finally {
    loading.value = false
  }
}

// 监听Tab切换
watch(activeTab, (newTab) => {
  if (newTab === "financialAnalysis" && props.symbol && !financialData.value) {
    fetchFinancialDataForSymbol()
  }
})

// 组件挂载时获取数据
onMounted(() => {

  if ((activeTab.value === 'latestTips' || activeTab.value === 'institutionalHoldings') && props.symbol && props.market) {
    fetchLatestTips()
  } else {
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
  border-radius: 16px;
  border: none;
  border: 1px solid #e4e7ed;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
}

.latest-tips-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e6ebf5;
  background: linear-gradient(120deg, #f8f9ff, #f0f7ff);
}

.card-header span {
  font-size: 20px;
  font-weight: 600;
  color: #2d3d50;
  letter-spacing: 0.5px;
}

.tips-modules {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 20px;
}

.module-item {
  margin-bottom: 20px;
}

.empty-placeholder {
  text-align: center;
  padding: 60px 20px;
  font-size: 18px;
  color: #909399;
  background: #f5f7fa;
  border-radius: 8px;
  margin: 20px 0;
}

.empty-state {

.financial-analysis-content {
  padding: 20px;
  min-height: 100vh;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.financial-modules {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
  height: 100%;
}

.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
  text-align: center;
  padding: 40px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .latest-tips-card {
    border-radius: 12px;
  }
  
  .latest-tips-card::before {
    height: 3px;
  }
  
  .card-header {
    padding: 16px 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .card-header span {
    font-size: 18px;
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
    padding: 16px;
  }
  
  .tips-modules {
    gap: 16px;
    margin-bottom: 16px;
  }
  
  .module-item {
    margin-bottom: 16px;
  }
  
  .empty-placeholder {
    padding: 40px 16px;
    font-size: 16px;
    margin: 16px 0;
  }
}
</style>