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

      <!-- 股本结构 Tab -->
      <el-tab-pane label="股本结构" name="capitalStructure">
        <div class="capital-structure-content">
          <CapitalStructure 
            :symbol="symbol" 
            :market="market" 
            v-if="activeTab === 'capitalStructure'" 
          />
        </div>
      </el-tab-pane>

      <!-- 股东研究 Tab -->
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
import { useLatestTips } from '@/modules/market/latestTipsComposable'
import CompanyProfileSection from './CompanyProfileSection.vue'
import LatestReminder from './LatestReminder/LatestReminder.vue'
import InstitutionalHoldings from './InstitutionalHoldings/InstitutionalHoldings.vue'
import ConceptSectors from './ConceptSectors/ConceptSectors.vue'
import RiskWarning from './RiskWarning/RiskWarning.vue'
import FinancialIndicators from "./FinancialAnalysis/FinancialIndicators.vue"
import ReportSummary from "./FinancialAnalysis/ReportSummary.vue"
import SubjectChanges from "./FinancialAnalysis/SubjectChanges.vue"
import RingAnalysis from "./FinancialAnalysis/RingAnalysis.vue"
import CapitalStructure from './CapitalStructure/index.vue'
import ShareholdersSection from './ShareholdersSection/index.vue'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

const {
  // 状态
  financialData,
  activeTab,
  activeCollapseItems,
  loading,
  
  // 计算属性
  getCurrentTips,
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
  hasLatestReminder,
  hasInstitutionalHoldings,
  hasConceptSectors,
  hasRiskWarning,
  hasStructuredTips,
  
  // 方法
  fetchLatestTips,
  refresh,
  handleTabChange,
  fetchFinancialDataForSymbol,
  
  // 公司信息
  basicInfo
} = useLatestTips(props)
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
  text-align: center;
  padding: 40px 0;
}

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