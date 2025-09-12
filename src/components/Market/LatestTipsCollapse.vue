<template>
  <el-card class="latest-tips-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span>最新提示</span>
      </div>
    </template>
    <el-collapse v-model="activeCollapseItems" class="latest-tips-collapse">
      <!-- 最新提示 -->
      <el-collapse-item name="latestTips" title="最新提示">
        <div class="tips-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else-if="!tipsData || tipsData.length === 0" description="暂无最新提示数据" />
          <div v-else class="tips-list">
            <div 
              v-for="(tip, index) in tipsData" 
              :key="index" 
              class="tip-item"
            >
              <div class="tip-header">
                <h4 class="tip-title">{{ tip.title || `提示 ${index + 1}` }}</h4>
                <el-tag type="info" size="small">{{ tip.date }}</el-tag>
              </div>
              <div class="tip-content">
                <p>{{ tip.content }}</p>
              </div>
            </div>
          </div>
        </div>
      </el-collapse-item>
      
      <!-- 公司概况 -->
      <el-collapse-item name="companyProfile" title="公司概况">
        <CompanyProfileSection 
          :symbol="symbol" 
          :market="market"
        />
      </el-collapse-item>
      
      <!-- 财务分析 -->
      <el-collapse-item name="financialAnalysis" title="财务分析">
        <div class="financial-analysis-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="财务分析数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 股本结构 -->
      <el-collapse-item name="capitalStructure" title="股本结构">
        <div class="capital-structure-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="股本结构数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 股东研究 -->
      <el-collapse-item name="shareholderResearch" title="股东研究">
        <div class="shareholder-research-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="股东研究数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 机构持股 -->
      <el-collapse-item name="institutionalHoldings" title="机构持股">
        <div class="institutional-holdings-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="机构持股数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 分红融资 -->
      <el-collapse-item name="dividendsFinancing" title="分红融资">
        <div class="dividends-financing-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="分红融资数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 高管治理 -->
      <el-collapse-item name="executiveGovernance" title="高管治理">
        <div class="executive-governance-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="高管治理数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 资金动向 -->
      <el-collapse-item name="fundFlows" title="资金动向">
        <div class="fund-flows-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="资金动向数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 资本运作 -->
      <el-collapse-item name="capitalOperations" title="资本运作">
        <div class="capital-operations-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="资本运作数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 热点题材 -->
      <el-collapse-item name="hotThemes" title="热点题材">
        <div class="hot-themes-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="热点题材数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 公司公告 -->
      <el-collapse-item name="companyAnnouncements" title="公司公告">
        <div class="company-announcements-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="公司公告数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 公司报道 -->
      <el-collapse-item name="companyReports" title="公司报道">
        <div class="company-reports-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="公司报道数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 经营分析 -->
      <el-collapse-item name="businessAnalysis" title="经营分析">
        <div class="business-analysis-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="经营分析数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 行业分析 -->
      <el-collapse-item name="industryAnalysis" title="行业分析">
        <div class="industry-analysis-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="行业分析数据待实现" />
        </div>
      </el-collapse-item>
      
      <!-- 研报评级 -->
      <el-collapse-item name="researchReports" title="研报评级">
        <div class="research-reports-content">
          <el-skeleton v-if="loading" :rows="5" animated />
          <el-empty v-else description="研报评级数据待实现" />
        </div>
      </el-collapse-item>
    </el-collapse>
  </el-card>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import CompanyProfileSection from './CompanyProfileSection.vue'
import { marketApi } from '@/modules/market'

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

// 状态管理
const activeCollapseItems = ref<string[]>(['companyProfile']) // 默认展开公司概况
const loading = ref(false)
const tipsData = ref<any[]>([])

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

// 监听symbol和market变化
watch(() => [props.symbol, props.market], () => {
  if (props.symbol && props.market) {
    fetchLatestTips()
  }
})

// 组件挂载时初始化
onMounted(() => {
  if (props.symbol && props.market) {
    fetchLatestTips()
  }
})
</script>

<style scoped>
.latest-tips-collapse-container {
  width: 100%;
}

.latest-tips-collapse {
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

.tip-item {
  border-bottom: 1px solid #ebeef5;
  padding: 15px 0;
}

.tip-item:last-child {
  border-bottom: none;
}

.tip-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.tip-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
}

.tip-content p {
  margin: 0;
  line-height: 1.6;
  color: #606266;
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