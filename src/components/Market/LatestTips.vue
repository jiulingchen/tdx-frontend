<template>
  <el-card class="latest-tips-card" >
    <template #header>
      <div class="card-header">
        <span>{{ companyName || '公司基本信息' }}</span>
        <div>
          <el-tag size="small" v-if="symbol">{{ symbol }} · {{ market }}</el-tag>
          <el-button size="small" type="primary" @click="refresh" :loading="loading" style="margin-left:8px;">刷新</el-button>
        </div>
      </div>
    </template>
    <el-tabs v-model="activeTab" class="latest-tips-tabs" @tab-change="handleTabChange">
      <!-- 1. 最新提示 Tab -->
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

      <!-- 2. 公司概况 Tab -->
      <el-tab-pane label="公司概况" name="companyProfile">
        <CompanyProfileSection
          :symbol="symbol"
          :market="market"
        />
      </el-tab-pane>

      <!-- 3. 财务分析 Tab -->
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
              
              <!-- 环环分析 -->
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

      <!-- 4. 股东研究 Tab -->
      <el-tab-pane label="股东研究" name="shareholderResearch">
        <div class="shareholder-research-content">
          <div v-if="!symbol" class="center">
            <el-empty description="请选择股票代码" />
          </div>
          <template v-else>
            <ShareholdersSection 
              :symbol="symbol" 
              :market="market || 'SZ'" 
              :limit="1"
              v-if="activeTab === 'shareholderResearch'" 
            />
          </template>
        </div>
      </el-tab-pane>

      <!-- 5. 股本结构 Tab -->
      <el-tab-pane label="股本结构" name="capitalStructure">
        <div class="capital-structure-content">
          <CapitalStructure 
            :symbol="symbol" 
            :market="market" 
            v-if="activeTab === 'capitalStructure'" 
          />
        </div>
      </el-tab-pane>

      <!-- 6. 资本运作 Tab -->
      <el-tab-pane label="资本运作" name="capitalOperations">
        <div class="capital-operations-content">
          <div v-if="!symbol" class="center">
            <el-empty description="请选择股票代码" />
          </div>
          <template v-else>
            <CapitalOperations 
              :symbol="symbol" 
              :market="market" 
              v-if="activeTab === 'capitalOperations'" 
            />
          </template>
        </div>
      </el-tab-pane>

      <!-- 7. 业内点评 Tab -->
      <el-tab-pane label="业内点评" name="industryComments">
        <div class="industry-comments-content">
          <div v-if="!symbol" class="center">
            <el-empty description="请选择股票代码" />
          </div>
          <template v-else>
            <IndustryComments 
              :symbol="symbol" 
              :market="market" 
              v-if="activeTab === 'industryComments'" 
            />
          </template>
        </div>
      </el-tab-pane>

      <!-- 8. 行业分析 Tab -->
      <el-tab-pane label="行业分析" name="industryAnalysis">
        <div class="industry-analysis-content">
          <div v-if="!symbol" class="center">
            <el-empty description="请选择股票代码" />
          </div>
          <template v-else>
            <el-skeleton v-if="industryAnalysisLoading" :rows="5" animated />
            <div v-else-if="industryAnalysisData && industryAnalysisData.content" class="industry-analysis-modules">
              
              <!-- 行业分析组件，使用传统加载状态管理 -->
              <div v-if="industryPositionLoading || industryAnalysisLoading" class="loading-container">
                <el-skeleton :rows="3" animated />
              </div>
              <IndustryAnalysisComponents 
                v-else
                :industry-position-data="industryPositionData"
                :industry-analysis-data="industryAnalysisData"
                :industry-position-loading="industryPositionLoading"
                :industry-analysis-loading="industryAnalysisLoading"
              />
            </div>
            <div v-else class="center">
              <el-empty description="暂无行业分析数据" />
            </div>
          </template>
        </div>
      </el-tab-pane>


      <!-- 10. 公司大事 Tab -->
      <el-tab-pane label="公司大事" name="companyEvents">
        <CompanyEventsSection
          :symbol="symbol"
          :market="market"
        />
      </el-tab-pane>

      <!-- 10. 研究报告 Tab -->
      <el-tab-pane label="研究报告" name="researchReports">
        <ResearchReportsSection
          :symbol="symbol"
          :market="market"
        />
      </el-tab-pane>

      <!-- 11. 经营分析 Tab -->
      <el-tab-pane label="经营分析" name="businessAnalysis">
        <BusinessAnalysis 
          :symbol="symbol" 
          :market="market" 
          :limit="1"
          v-if="activeTab === 'businessAnalysis'"
        />
      </el-tab-pane>

      <!-- 12. 主力追踪 Tab -->
      <el-tab-pane label="主力追踪" name="mainFundsTracking">
        <MainFundsTracking 
          :symbol="symbol" 
          :market="market" 
          :limit="1"
        />
      </el-tab-pane>

      <!-- 13. 分红扩股 Tab -->
      <el-tab-pane label="分红扩股" name="dividendsSplits">
        <DividendsSplits 
          :symbol="symbol" 
          :market="market" 
          :limit="1"
        />
      </el-tab-pane>

      <!-- 14. 高层治理 Tab -->
      <el-tab-pane label="高层治理" name="executiveGovernance">
        <ExecutiveGovernance 
          :symbol="symbol" 
          :market="market" 
          :limit="1"
        />
      </el-tab-pane>

      <!-- 15. 龙虎榜单 Tab -->
      <el-tab-pane label="龙虎榜单" name="dragonTigerList">
        <DragonTigerList 
          :symbol="symbol" 
          :market="market" 
          :limit="1"
        />
      </el-tab-pane>

      <!-- 16. 关联个股 Tab -->
      <el-tab-pane label="关联个股" name="relatedStocks">
        <RelatedStocks 
          :symbol="symbol" 
          :market="market" 
          :limit="1"
        />
      </el-tab-pane>
    </el-tabs>
  </el-card>
</template>

<script setup lang="ts">
import { watch, defineAsyncComponent, ref, onMounted, computed } from 'vue'
import { getApiService, API_SERVICE_KEYS } from '@/core'
import { debounce } from '@/utils/asyncParser'
import { performanceMonitor } from '@/utils/performanceMonitor'
import { MarketComponents } from './index'

// 使用统一导出入口，避免直接导入，实现解耦
const IndustryAnalysisComponents = defineAsyncComponent(MarketComponents.IndustryAnalysisComponents)
const CompanyProfileSection = defineAsyncComponent(MarketComponents.CompanyProfileSection)
const LatestReminder = defineAsyncComponent(MarketComponents.LatestReminder)
const InstitutionalHoldings = defineAsyncComponent(MarketComponents.InstitutionalHoldings)
const ConceptSectors = defineAsyncComponent(MarketComponents.ConceptSectors)
const RiskWarning = defineAsyncComponent(MarketComponents.RiskWarning)
const FinancialIndicators = defineAsyncComponent(MarketComponents.FinancialIndicators)
const ReportSummary = defineAsyncComponent(MarketComponents.ReportSummary)
const SubjectChanges = defineAsyncComponent(MarketComponents.SubjectChanges)
const RingAnalysis = defineAsyncComponent(MarketComponents.RingAnalysis)
const CapitalStructure = defineAsyncComponent(MarketComponents.CapitalStructure)
const ShareholdersSection = defineAsyncComponent(MarketComponents.ShareholdersSection)
const CapitalOperations = defineAsyncComponent(MarketComponents.CapitalOperations)
const IndustryComments = defineAsyncComponent(MarketComponents.IndustryComments)
const CompanyEventsSection = defineAsyncComponent(MarketComponents.CompanyEventsSection)
const ResearchReportsSection = defineAsyncComponent(MarketComponents.ResearchReportsSection)
const BusinessAnalysis = defineAsyncComponent(MarketComponents.BusinessAnalysis)
const MainFundsTracking = defineAsyncComponent(MarketComponents.MainFundsTracking)
const DividendsSplits = defineAsyncComponent(MarketComponents.DividendsSplits)
const ExecutiveGovernance = defineAsyncComponent(MarketComponents.ExecutiveGovernance)
const DragonTigerList = defineAsyncComponent(MarketComponents.DragonTigerList)
const RelatedStocks = defineAsyncComponent(MarketComponents.RelatedStocks)

// 懒加载其他组件，减少初始加载时间
// 注意：只对不常用的组件进行懒加载，避免影响核心功能
// const CapitalStructureLazy = defineAsyncComponent(() => import('./CapitalStructure/index.vue'))
// const ShareholdersSectionLazy = defineAsyncComponent(() => import('./ShareholdersSection/index.vue'))
// const CapitalOperationsLazy = defineAsyncComponent(() => import('./CapitalOperations/index.vue'))

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
  stockName?: string
}>()

// 直接同步导入 composables，因为 composables 必须在 setup 的同步上下文中调用才能注册生命周期钩子
// 虽然直接导入，但 composables 内部已经使用了依赖注入，所以不会造成强耦合
import { useLatestTips } from '@/modules/market/latestTipsComposable'
import { useIndustryAnalysis } from '@/modules/market/industryAnalysis'
import { useIndustryPosition } from '@/modules/market/composables/useIndustryPosition'
import { industryAnalysisCache, CACHE_KEYS } from '@/modules/market/utils/industryAnalysisCache'
import { marketApi } from '@/modules/market/marketApi'

// 在 setup 的顶层同步调用 composables
const useLatestTipsResult = useLatestTips(props)
const useIndustryAnalysisResult = useIndustryAnalysis()
const useIndustryPositionResult = useIndustryPosition()

// 解构 composables 结果（使用可选链，避免未初始化时出错）
const {
  // 状态
  financialData,
  activeTab: activeTabFromComposable,
  activeCollapseItems,
  loading,
  
  // 计算属性
  latestReminderData,
  latestReminderImportance,
  latestReminderDate,
  latestReminderSource,
  latestReminderOriginal,
  institutionalHoldingsData,
  institutionalHoldingsImportance,
  institutionalHoldingsDate,
  institutionalHoldingsSource,
  institutionalHoldingsOriginal,
  conceptSectorsData,
  conceptSectorsImportance,
  conceptSectorsDate,
  conceptSectorsSource,
  conceptSectorsOriginal,
  riskWarningData,
  riskWarningImportance,
  riskWarningDate,
  riskWarningSource,
  riskWarningOriginal,
  tipsData,
  
  // 方法
  refresh,
  handleTabChange,
  
  // 公司信息
  basicInfo: basicInfoFromComposable
} = useLatestTipsResult

// 确保 basicInfo 有默认值，避免未初始化时出错
// 注意：basicInfo 可能是一个 ref 或普通对象
const basicInfo = ref({ companyName: '' })

// 当 composable 初始化后，同步 basicInfo 的值
watch(() => useLatestTipsResult?.basicInfo, (newBasicInfo) => {
  if (newBasicInfo) {
    if (typeof newBasicInfo === 'object' && 'value' in newBasicInfo) {
      // newBasicInfo 是一个 ref
      basicInfo.value = newBasicInfo.value || { companyName: '' }
    } else if (newBasicInfo && typeof newBasicInfo === 'object') {
      // newBasicInfo 是一个普通对象
      basicInfo.value = newBasicInfo || { companyName: '' }
    }
  }
}, { immediate: true })

// 如果 basicInfoFromComposable 已经存在，使用它
if (basicInfoFromComposable) {
  if (typeof basicInfoFromComposable === 'object' && 'value' in basicInfoFromComposable) {
    // basicInfoFromComposable 是一个 ref
    basicInfo.value = basicInfoFromComposable.value || { companyName: '' }
    // 监听变化
    watch(basicInfoFromComposable, (val) => {
      basicInfo.value = val || { companyName: '' }
    }, { immediate: true })
  } else if (basicInfoFromComposable && typeof basicInfoFromComposable === 'object') {
    // basicInfoFromComposable 是一个普通对象
    basicInfo.value = basicInfoFromComposable || { companyName: '' }
  }
}

// 计算属性：获取公司名称
const companyName = computed(() => {
  return props.stockName || basicInfo.value?.companyName || ''
})

// 确保 activeTab 有默认值，避免未初始化时出错
// 注意：activeTab 必须是一个 ref，因为模板中使用了 v-model="activeTab"
const activeTab = ref('latestReminder')

// 当 composable 初始化后，同步 activeTab 的值
watch(() => useLatestTipsResult?.activeTab, (newActiveTab) => {
  if (newActiveTab && typeof newActiveTab === 'object' && 'value' in newActiveTab) {
    // 如果 newActiveTab 是一个 ref，同步其值
    if (activeTab.value !== newActiveTab.value) {
      activeTab.value = newActiveTab.value
    }
  } else if (newActiveTab && typeof newActiveTab !== 'object') {
    // 如果 newActiveTab 是一个值，直接设置
    activeTab.value = newActiveTab
  }
}, { immediate: true })

// 如果 activeTabFromComposable 已经存在，使用它
if (activeTabFromComposable && typeof activeTabFromComposable === 'object' && 'value' in activeTabFromComposable) {
  // 同步初始值
  activeTab.value = activeTabFromComposable.value
  // 监听变化（双向同步）
  watch(activeTabFromComposable, (val) => {
    if (activeTab.value !== val) {
      activeTab.value = val
    }
  }, { immediate: true })
  // 反向同步：当 activeTab 变化时，同步到 activeTabFromComposable
  watch(activeTab, (val) => {
    if (activeTabFromComposable.value !== val) {
      activeTabFromComposable.value = val
    }
  })
}

// 行业分析数据
const { loading: industryAnalysisLoading, data: industryAnalysisData } = useIndustryAnalysisResult

// 行业地位数据
const { loading: industryPositionLoading, parsedData: industryPositionData, parseDataAsync: parseIndustryPositionDataAsync } = useIndustryPositionResult

// 优化的行业分析数据获取函数（带缓存和并行处理）
const fetchIndustryAnalysisAndPositionData = async (symbol: string, market: 'SH' | 'SZ') => {
  if (!symbol || !market) {
    return
  }

  // 检查服务是否已初始化
  if (!industryAnalysisCache || !CACHE_KEYS || !marketApi) {
    return
  }
  
  // 生成缓存键
  const cacheKey = industryAnalysisCache.generateKey(symbol, market, CACHE_KEYS.INDUSTRY_ANALYSIS)
  
  // 尝试从缓存获取数据
  const cachedData = industryAnalysisCache.get<{
    industryAnalysisData: any
    industryPositionData: any
  }>(cacheKey)
  
  if (cachedData) {
    performanceMonitor.recordCacheHit()
    if (industryAnalysisData) {
      industryAnalysisData.value = cachedData.industryAnalysisData
    }
    if (industryPositionData) {
      industryPositionData.value = cachedData.industryPositionData
    }
    return
  }

  performanceMonitor.recordApiRequest()

  try {
    performanceMonitor.startTimer('dataParse')
    
    // 只获取行业分析数据，行业地位数据从行业分析数据中解析
    const response = await marketApi.getIndustryAnalysis(symbol, market, 1)
    
    if (response && response.data && response.data.items && response.data.items.length > 0) {
      const item = response.data.items[0]
      if (item.content) {
        // 处理内容中的特殊字符
        let cleanContent = item.content
          .replace(//g, '')
          .replace(/\r\n/g, '\n')
          .replace(/\r/g, '\n')

        // 更新行业分析数据
        const analysisData = { content: cleanContent }
        if (industryAnalysisData) {
          industryAnalysisData.value = analysisData
        }

        // 异步解析行业地位数据，避免阻塞UI
        if (parseIndustryPositionDataAsync) {
          await parseIndustryPositionDataAsync(cleanContent)
        }
        performanceMonitor.endTimer('dataParse')

        // 缓存数据
        if (industryAnalysisCache) {
          industryAnalysisCache.set(cacheKey, {
            industryAnalysisData: analysisData,
            industryPositionData: industryPositionData?.value || null
          })
        }
      } else {
        const emptyData = { content: '' }
        if (industryAnalysisData) {
          industryAnalysisData.value = emptyData
        }
        
        // 缓存空数据
        if (industryAnalysisCache) {
          industryAnalysisCache.set(cacheKey, {
            industryAnalysisData: emptyData,
            industryPositionData: null
          })
        }
      }
    } else {
      const emptyData = { content: '' }
      if (industryAnalysisData) {
        industryAnalysisData.value = emptyData
      }
      
      // 缓存空数据
      if (industryAnalysisCache) {
        industryAnalysisCache.set(cacheKey, {
          industryAnalysisData: emptyData,
          industryPositionData: null
        })
      }
    }
  } catch (error) {
    // 获取行业分析数据失败
    const emptyData = { content: '' }
    if (industryAnalysisData) {
      industryAnalysisData.value = emptyData
    }
    if (industryPositionData) {
      industryPositionData.value = null
    }
  }
}

// 防抖的数据获取函数
const debouncedFetchData = debounce(fetchIndustryAnalysisAndPositionData, 300)

// 监听Tab切换，当切换到行业分析Tab时获取数据
watch(() => activeTab.value, (newTab) => {
  if (newTab === 'industryAnalysis' && props.symbol && props.market) {
    debouncedFetchData(props.symbol, props.market)
  }
}, { immediate: true })

// 监听股票代码变化，如果当前在行业分析Tab则重新获取数据
watch(() => [props.symbol, props.market], () => {
  if (activeTab.value === 'industryAnalysis' && props.symbol && props.market) {
    debouncedFetchData(props.symbol, props.market)
  }
})


</script>

<style scoped>
.latest-tips-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.latest-tips-tabs {
  min-height: 400px;
}

.tips-content,
.financial-analysis-content,
.shareholder-research-content,
.capital-structure-content,
.capital-operations-content,
.industry-comments-content,
.industry-analysis-content,
.industry-position-content,
.company-events-content,
.research-reports-content,
.business-analysis-content,
.main-funds-tracking-content,
.dividends-splits-content,
.executive-governance-content,
.dragon-tiger-list-content,
.related-stocks-content {
  padding: 20px;
  min-height: 300px;
  background: #f5f7fa;
}

.center {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.tips-modules,
.financial-modules,
.industry-analysis-modules,
.industry-position-modules {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.module-item {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.tip-content {
  padding: 16px 0;
}

.tip-meta {
  margin-top: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.loading-container {
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>

