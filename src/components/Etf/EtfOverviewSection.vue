<template>
  <el-card class="etf-overview-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Document /></el-icon>
          <div class="header-content">
            <h3 class="header-title">基金概况</h3>
            <span class="header-subtitle">ETF基本信息</span>
          </div>
        </div>
      </div>
    </template>
    <div class="card-content">
      <div v-if="!hasData" class="empty-state">
        <div class="empty-content">
          <el-icon class="empty-icon"><Document /></el-icon>
          <h4 class="empty-title">暂无基金概况数据</h4>
          <p class="empty-description">当前ETF还没有概况数据</p>
        </div>
      </div>
      <div v-else class="info-sections">
        <!-- 基本信息 -->
        <div class="info-section" v-if="hasBasicInfo">
          <div class="section-header">
            <el-icon class="section-icon"><Document /></el-icon>
            <h4 class="section-title">基本信息</h4>
          </div>
          <div class="section-content">
            <div class="info-grid">
              <div class="info-item" v-if="etfOverview.fundName">
                <div class="info-label">基金名称</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.fundName) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.fundShortName">
                <div class="info-label">基金简称</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="primary">{{ cleanPipeChar(etfOverview.fundShortName) }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="etfOverview.fundCode">
                <div class="info-label">基金代码</div>
                <div class="info-value">
                  <el-tag class="info-tag code-tag" type="primary">{{ cleanPipeChar(etfOverview.fundCode) }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="etfOverview.fundType">
                <div class="info-label">基金类型</div>
                <div class="info-value">
                  <el-tag class="info-tag" type="success">{{ cleanPipeChar(etfOverview.fundType) }}</el-tag>
                </div>
              </div>
              <div class="info-item" v-if="etfOverview.classificationMode">
                <div class="info-label">分级模式</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.classificationMode) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.investmentType">
                <div class="info-label">投资类型</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.investmentType) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.fundLevel">
                <div class="info-label">基金级别</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.fundLevel) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.fundSize">
                <div class="info-label">基金规模</div>
                <div class="info-value capital-text">{{ formatFundSize(etfOverview.fundSize) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.listingDate">
                <div class="info-label">上市日期</div>
                <div class="info-value date-text">{{ cleanPipeChar(etfOverview.listingDate) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.issueDate">
                <div class="info-label">成立日期</div>
                <div class="info-value date-text">{{ cleanPipeChar(etfOverview.issueDate) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.maturityDate">
                <div class="info-label">到期日期</div>
                <div class="info-value date-text">{{ cleanPipeChar(etfOverview.maturityDate) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.fundCustodian">
                <div class="info-label">托管人</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.fundCustodian) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 管理人资料 -->
        <div class="info-section" v-if="hasManagerInfo">
          <div class="section-header">
            <el-icon class="section-icon"><User /></el-icon>
            <h4 class="section-title">管理人资料</h4>
          </div>
          <div class="section-content">
            <!-- 如果有结构化字段，只显示结构化字段 -->
            <div v-if="hasStructuredManagerInfo" class="info-grid">
              <div class="info-item" v-if="etfOverview.fundManager">
                <div class="info-label">管理人</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.fundManager) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.legalRepresentative">
                <div class="info-label">法人代表</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.legalRepresentative) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.registeredCapital">
                <div class="info-label">注册资本</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.registeredCapital) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.contactPhone">
                <div class="info-label">联系电话</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.contactPhone) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.fax">
                <div class="info-label">传真</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.fax) }}</div>
              </div>
              <div class="info-item" v-if="etfOverview.website">
                <div class="info-label">公司网址</div>
                <div class="info-value">
                  <a :href="formatWebsite(etfOverview.website)" target="_blank" class="website-link">
                    {{ cleanPipeChar(etfOverview.website) }}
                  </a>
                </div>
              </div>
              <div class="info-item full-width" v-if="etfOverview.registeredAddress">
                <div class="info-label">注册地址</div>
                <div class="info-value">{{ cleanPipeChar(etfOverview.registeredAddress) }}</div>
              </div>
            </div>
            <!-- 如果没有结构化字段，显示完整的管理人资料文本 -->
            <div v-else-if="etfOverview.fundManagerInfo" class="raw-content">
              <div class="raw-content-text" v-html="formatMultiLineText(etfOverview.fundManagerInfo)"></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Document, User } from '@element-plus/icons-vue'
import type { EtfOverview } from '@/modules/etf/etfInfoParser'

const props = defineProps<{
  etfOverview: EtfOverview
}>()

// 计算是否有数据
const hasData = computed(() => Object.keys(props.etfOverview).length > 0)

// 计算是否有基本信息
const hasBasicInfo = computed(() => {
  return !!(props.etfOverview.fundName || props.etfOverview.fundShortName || 
    props.etfOverview.fundCode || props.etfOverview.fundType)
})

// 计算是否有管理人信息
const hasManagerInfo = computed(() => {
  return !!(props.etfOverview.fundManager || props.etfOverview.fundManagerInfo ||
    props.etfOverview.legalRepresentative || props.etfOverview.registeredCapital)
})

// 计算是否有结构化的管理人信息
const hasStructuredManagerInfo = computed(() => {
  return !!(props.etfOverview.fundManager || props.etfOverview.legalRepresentative ||
    props.etfOverview.registeredCapital || props.etfOverview.contactPhone)
})


// 清理文本中的"｜"符号
const cleanPipeChar = (text: string | undefined): string => {
  if (!text) return ''
  return text.replace(/｜/g, '').trim()
}

// 格式化基金规模
const formatFundSize = (size: string | undefined): string => {
  if (!size) return '-'
  const num = parseFloat(size)
  if (isNaN(num)) return cleanPipeChar(size)
  
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(2)} 亿元`
  } else if (num >= 10000) {
    return `${(num / 10000).toFixed(2)} 万元`
  }
  return `${num.toLocaleString()} 元`
}

// 格式化网址
const formatWebsite = (url: string | undefined): string => {
  if (!url) return '#'
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `https://${url}`
}

// 格式化多行文本
const formatMultiLineText = (text: string | undefined): string => {
  if (!text) return ''
  
  // 先清理"｜"符号
  let cleanedText = text.replace(/｜/g, '').trim()
  
  // 先按行分割
  const lines = cleanedText.split('\n').map(line => line.trim()).filter(line => line)
  
  return lines.map(line => {
    // 处理字段名：值格式
    const fieldMatch = line.match(/^([^：:]+)[：:]\s*(.+)$/)
    if (fieldMatch) {
      const fieldName = fieldMatch[1].trim()
      const fieldValue = fieldMatch[2].trim()
      // 高亮显示字段名
      return `<div class="text-line"><span class="field-name">${escapeHtml(fieldName)}：</span><span class="field-value">${escapeHtml(fieldValue)}</span></div>`
    }
    // 普通文本行
    return `<div class="text-line">${escapeHtml(line)}</div>`
  }).join('')
}


// HTML转义函数
const escapeHtml = (text: string): string => {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

// 从文本中提取特定字段的值
const extractFieldValue = (text: string, fieldName: string): string => {
  if (!text) return ''
  const regex = new RegExp(`${fieldName}[：:]\\s*([^\\n]+)`, 'g')
  const match = regex.exec(text)
  if (match && match[1]) {
    return match[1].trim()
  }
  return ''
}
</script>

<style scoped>
.etf-overview-card {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  background: #ffffff;
  margin-bottom: 20px;
}

.etf-overview-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f2f5;
  background: #fafbfc;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
  padding: 8px;
  border-radius: 6px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #909399;
  font-weight: 400;
}

.card-content {
  padding: 20px;
}

.info-sections {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-section {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f0f2f5;
  transition: all 0.3s ease;
}

.info-section:hover {
  background: #f5f7fa;
  border-color: #e4e7ed;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.section-icon {
  font-size: 16px;
  color: #e6a23c;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.section-content {
  color: #606266;
  line-height: 1.6;
  font-size: 14px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: #ffffff;
  border-radius: 6px;
  border: 1px solid #f0f2f5;
  transition: all 0.2s ease;
}

.info-item:hover {
  background: #f8f9fa;
  border-color: #e4e7ed;
}

.info-item.full-width {
  grid-column: 1 / -1;
}

.info-label {
  font-size: 12px;
  color: #909399;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  word-break: break-word;
}

.capital-text {
  font-weight: 600;
  color: #e6a23c;
}

.date-text {
  color: #67c23a;
  font-weight: 500;
}

.info-tag {
  margin-right: 6px;
  margin-bottom: 4px;
  font-weight: 500;
}

.code-tag {
  font-weight: 600;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.website-link {
  color: #e6a23c;
  text-decoration: none;
}

.website-link:hover {
  text-decoration: underline;
}

.text-content {
  line-height: 1.8;
}

.text-block {
  margin-bottom: 16px;
}

.text-label {
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.text-value {
  color: #606266;
  text-align: justify;
}

.raw-content {
  margin-top: 16px;
  padding: 16px;
  background: #ffffff;
  border-radius: 6px;
  border: 1px solid #f0f2f5;
}

.raw-content-text {
  line-height: 1.8;
  color: #606266;
}

.raw-content-text :deep(.text-line) {
  margin-bottom: 8px;
}

.raw-content-text :deep(.field-name) {
  font-weight: 600;
  color: #303133;
}

.raw-content-text :deep(.field-value) {
  color: #606266;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
}

.empty-title {
  font-size: 16px;
  color: #909399;
  margin: 0;
  font-weight: 500;
}

.empty-description {
  color: #c0c4cc;
  margin: 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }

  .info-sections {
    gap: 16px;
  }

  .info-section {
    padding: 12px;
  }

  .info-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .info-item {
    padding: 10px;
  }

  .section-title {
    font-size: 13px;
  }

  .info-value {
    font-size: 13px;
  }
}
</style>

