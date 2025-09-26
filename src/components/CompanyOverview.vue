<template>
  <!-- 公司概况展示组件 -->
  <div class="company-overview">
    <!-- 基本资料 -->
    <el-collapse v-model="activeCollapseItems" class="overview-collapse">
      <el-collapse-item name="basic">
        <template #title>
          <div class="collapse-header">
            <el-icon class="header-icon"><Document /></el-icon>
            <span class="header-text">基本资料</span>
            <el-tag class="header-tag" type="primary" effect="dark" size="small">
              {{ getBasicInfoCount() }} 项
            </el-tag>
          </div>
        </template>
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="公司名称" min-width="120">{{ basicInfo.companyName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="英文名称" min-width="120">{{ basicInfo.englishName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="证券简称">{{ basicInfo.shortName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="证券代码">{{ basicInfo.code || '-' }}</el-descriptions-item>
          <el-descriptions-item label="行业类别" :span="2">{{ basicInfo.industry || '-' }}</el-descriptions-item>
          <el-descriptions-item label="上市日期">{{ basicInfo.listDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="成立日期">{{ basicInfo.foundDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="注册资本" :span="2">{{ basicInfo.capital || '-' }}</el-descriptions-item>
          <el-descriptions-item label="法人代表">{{ basicInfo.legal || '-' }}</el-descriptions-item>
          <el-descriptions-item label="公司董秘">{{ basicInfo.secretary || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ basicInfo.phone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="传真">{{ basicInfo.fax || '-' }}</el-descriptions-item>
          <el-descriptions-item label="公司网址" :span="2">
            <el-link v-if="basicInfo.website" :href="formatUrl(basicInfo.website)" target="_blank">{{ basicInfo.website }}</el-link>
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="电子信箱" :span="2">{{ basicInfo.email || '-' }}</el-descriptions-item>
          <el-descriptions-item label="注册地址" :span="2">{{ basicInfo.regAddress || '-' }}</el-descriptions-item>
          <el-descriptions-item label="办公地址" :span="2">{{ basicInfo.officeAddress || '-' }}</el-descriptions-item>
          <el-descriptions-item label="会计事务所" :span="2">{{ basicInfo.auditFirm || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>

      <!-- 经营范围与简介 -->
      <el-collapse-item name="business">
        <template #title>
          <div class="collapse-header">
            <el-icon class="header-icon"><TrendCharts /></el-icon>
            <span class="header-text">经营范围与简介</span>
            <el-tag class="header-tag" type="success" effect="dark" size="small">
              {{ getBusinessInfoCount() }} 项
            </el-tag>
          </div>
        </template>
        <el-descriptions direction="vertical" :column="1" border size="small">
          <el-descriptions-item label="经营范围">{{ businessInfo.scope || '-' }}</el-descriptions-item>
          <el-descriptions-item label="主营业务">{{ businessInfo.main || '-' }}</el-descriptions-item>
          <el-descriptions-item label="公司简介">{{ businessInfo.intro || '-' }}</el-descriptions-item>
          <el-descriptions-item label="历史沿革">{{ businessInfo.history || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>

      <!-- 发行上市 -->
      <el-collapse-item name="ipo">
        <template #title>
          <div class="collapse-header">
            <el-icon class="header-icon"><Connection /></el-icon>
            <span class="header-text">发行上市</span>
            <el-tag class="header-tag" type="warning" effect="dark" size="small">
              {{ getIpoInfoCount() }} 项
            </el-tag>
          </div>
        </template>
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="上市日期">{{ ipoInfo.listDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行日期">{{ ipoInfo.onlineIssueDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="首发开盘价">{{ ipoInfo.firstOpen || '-' }}</el-descriptions-item>
          <el-descriptions-item label="首发收盘价">{{ ipoInfo.firstClose || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行价格">{{ ipoInfo.issuePrice || '-' }}</el-descriptions-item>
          <el-descriptions-item label="面值">{{ ipoInfo.faceValue || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行方式">{{ ipoInfo.method || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发行数量">{{ issueVolume }}</el-descriptions-item>
          <el-descriptions-item label="发行总市值">{{ totalMv }}</el-descriptions-item>
          <el-descriptions-item label="发行费用">{{ ipoInfo.issueFee || '-' }}</el-descriptions-item>
          <el-descriptions-item label="募集资金净额">{{ ipoInfo.netProceeds || '-' }}</el-descriptions-item>
          <el-descriptions-item label="老股东配售数量">{{ ipoInfo.oldShareholderVolume || '-' }}</el-descriptions-item>
          <el-descriptions-item label="老股东配售比例">{{ ipoInfo.oldShareholderRatio || '-' }}</el-descriptions-item>
          <el-descriptions-item label="二级市场中签率">{{ ipoInfo.secondaryMarketRate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="网上超额认购倍数">{{ ipoInfo.onlineOversubscription || '-' }}</el-descriptions-item>
          <el-descriptions-item label="网下超额认购倍数">{{ ipoInfo.offlineOversubscription || '-' }}</el-descriptions-item>
          <el-descriptions-item label="网下有效申购股数">{{ ipoInfo.offlineValidVolume || '-' }}</el-descriptions-item>
          <el-descriptions-item label="网上发行股数">{{ ipoInfo.paidUpShares || '-' }}</el-descriptions-item>
          <el-descriptions-item label="放弃认购股数">{{ ipoInfo.abandonedShares || '-' }}</el-descriptions-item>
          <el-descriptions-item label="稀释市盈率">{{ ipoInfo.dilutedPe || '-' }}</el-descriptions-item>
          <el-descriptions-item label="加权市盈率">{{ ipoInfo.weightedPe || '-' }}</el-descriptions-item>
          <el-descriptions-item label="主承销商">{{ ipoInfo.underwriter || '-' }}</el-descriptions-item>
          <el-descriptions-item label="上市保荐人">{{ ipoInfo.sponsor || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>

      <!-- 关联企业 -->
      <el-collapse-item name="related">
        <template #title>
          <div class="collapse-header">
            <el-icon class="header-icon"><OfficeBuilding /></el-icon>
            <span class="header-text">关联企业</span>
            <el-tag class="header-tag" type="danger" effect="dark" size="small">
              {{ companies.length }} 家
            </el-tag>
          </div>
        </template>
        <div v-if="companies.length === 0">
          <el-alert title="未解析到关联企业，显示原始片段用于调试" type="warning" show-icon />
          <pre class="raw">{{ relatedPreview }}</pre>
        </div>
        <div v-else>
          <el-table :data="companies" border size="small">
            <el-table-column prop="date" label="截止日期" width="100" />
            <el-table-column prop="name" label="关联方名称" min-width="120" />
            <el-table-column prop="relationship" label="关联关系" width="90">
              <template #default="scope">
                <el-tag :type="tagType(scope.row.relationship)" size="small">{{ scope.row.relationship }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="ownership" label="所占比例(%)" width="100">
              <template #default="scope">
                {{ scope.row.ownership || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="investBegin" label="投资期初(元)" width="120" />
            <el-table-column prop="investEnd" label="投资期末(元)" width="120" />
            <el-table-column prop="business" label="主营业务" min-width="150" />
          </el-table>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup lang="ts">
import {Connection, Document, OfficeBuilding, TrendCharts} from '@element-plus/icons-vue'
import { useCompanyOverview } from '@/modules/market/CompanyOverview'

interface Props {
  content?: string
  symbol?: string
}

const props = withDefaults(defineProps<Props>(), {
  content: '',
  symbol: ''
})

const {
  activeCollapseItems,
  getBasicInfoCount,
  getBusinessInfoCount,
  getIpoInfoCount,
  basicInfo,
  businessInfo,
  ipoInfo,
  issueVolume,
  totalMv,
  companies,
  relatedPreview,
  formatUrl,
  tagType
} = useCompanyOverview(props)
</script>

<style scoped>
.company-overview {
  padding: 16px;
}

.overview-collapse {
  border: none;
}

.collapse-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 16px;
}

.header-text {
  font-weight: 500;
}

.header-tag {
  margin-left: auto;
}

.raw {
  white-space: pre-wrap;
  word-break: break-all;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.5;
  margin: 0;
}
</style>
