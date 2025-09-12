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
          <el-empty v-else-if="!tipsData || tipsData.length === 0" description="暂无最新提示数据" />
          <el-collapse v-else v-model="activeCollapseItems" accordion>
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
          <el-empty v-else description="机构持股数据待实现" />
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
import { ref, watch, onMounted, computed } from 'vue'
import CompanyProfileSection from './CompanyProfileSection.vue'
import { marketApi } from '@/modules/market'
import { useCompanyProfile } from '../CompanyProfile'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

// 使用公司信息组合函数
const { basicInfo, refresh: refreshCompanyProfile } = useCompanyProfile(props)

// 状态管理
const activeTab = ref('companyProfile')
const activeCollapseItems = ref<number[]>([])
const loading = ref(false)
const tipsData = ref<any[]>([])

// 处理标签页切换
const handleTabChange = (tabName: string) => {
  // 可以在这里添加特定标签页的逻辑
}

// 获取最新提示数据
const fetchLatestTips = async () => {
  if (!props.symbol || !props.market) return
  
  loading.value = true
  try {
    // 调用实际的API获取最新提示数据
    const data = await marketApi.getLatestTips(props.symbol, props.market)
    tipsData.value = data
  } catch (error) {
    tipsData.value = []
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

// 监听symbol和market变化
watch(() => [props.symbol, props.market], () => {
  if (props.symbol && props.market) {
    fetchLatestTips()
    refreshCompanyProfile()
  }
})

// 组件挂载时初始化
onMounted(() => {
  if (props.symbol && props.market) {
    fetchLatestTips()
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
</style>