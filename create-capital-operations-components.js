const fs = require('fs');
const path = require('path');

// 组件配置
const components = [
  {
    name: 'MergerAcquisitionSection',
    title: '收购兼并',
    subtitle: 'Merger & Acquisition',
    icon: 'Connection',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    columns: [
      { prop: 'date', label: '日期', width: '120' },
      { prop: 'targetCompany', label: '目标公司', width: '150' },
      { prop: 'transactionAmount', label: '交易金额', width: '120' },
      { prop: 'acquisitionType', label: '收购类型', width: '120' },
      { prop: 'completionDate', label: '完成日期', width: '120' },
      { prop: 'content', label: '详细内容', width: '200', minWidth: true }
    ]
  },
  {
    name: 'AssetSaleSection',
    title: '资产出售',
    subtitle: 'Asset Sale',
    icon: 'Sell',
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    columns: [
      { prop: 'date', label: '日期', width: '120' },
      { prop: 'assetType', label: '资产类型', width: '120' },
      { prop: 'saleAmount', label: '出售金额', width: '120' },
      { prop: 'buyer', label: '买方', width: '120' },
      { prop: 'saleReason', label: '出售原因', width: '120' },
      { prop: 'content', label: '详细内容', width: '200', minWidth: true }
    ]
  },
  {
    name: 'EquityPledgeSection',
    title: '股权质押',
    subtitle: 'Equity Pledge',
    icon: 'Lock',
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    columns: [
      { prop: 'date', label: '日期', width: '120' },
      { prop: 'pledgor', label: '质押方', width: '120' },
      { prop: 'pledgee', label: '质权方', width: '120' },
      { prop: 'pledgeAmount', label: '质押金额', width: '120' },
      { prop: 'pledgeRatio', label: '质押比例', width: '100' },
      { prop: 'pledgeDate', label: '质押日期', width: '120' },
      { prop: 'content', label: '详细内容', width: '200', minWidth: true }
    ]
  },
  {
    name: 'EquityFreezeSection',
    title: '股权冻结',
    subtitle: 'Equity Freeze',
    icon: 'IceCream',
    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    columns: [
      { prop: 'date', label: '日期', width: '120' },
      { prop: 'frozenParty', label: '冻结方', width: '120' },
      { prop: 'freezeAmount', label: '冻结金额', width: '120' },
      { prop: 'freezeRatio', label: '冻结比例', width: '100' },
      { prop: 'freezeDate', label: '冻结日期', width: '120' },
      { prop: 'freezeReason', label: '冻结原因', width: '120' },
      { prop: 'content', label: '详细内容', width: '200', minWidth: true }
    ]
  },
  {
    name: 'ShareRepurchaseSection',
    title: '股份回购',
    subtitle: 'Share Repurchase',
    icon: 'Refresh',
    gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    columns: [
      { prop: 'date', label: '日期', width: '120' },
      { prop: 'repurchaseAmount', label: '回购金额', width: '120' },
      { prop: 'repurchasePrice', label: '回购价格', width: '120' },
      { prop: 'repurchaseRatio', label: '回购比例', width: '100' },
      { prop: 'repurchasePurpose', label: '回购目的', width: '120' },
      { prop: 'completionDate', label: '完成日期', width: '120' },
      { prop: 'content', label: '详细内容', width: '200', minWidth: true }
    ]
  },
  {
    name: 'MajorGuaranteeSection',
    title: '重大担保',
    subtitle: 'Major Guarantee',
    icon: 'Shield',
    gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    columns: [
      { prop: 'date', label: '日期', width: '120' },
      { prop: 'guarantor', label: '担保方', width: '120' },
      { prop: 'guaranteeAmount', label: '担保金额', width: '120' },
      { prop: 'guaranteeType', label: '担保类型', width: '120' },
      { prop: 'guaranteePeriod', label: '担保期限', width: '100' },
      { prop: 'guaranteePurpose', label: '担保目的', width: '120' },
      { prop: 'content', label: '详细内容', width: '200', minWidth: true }
    ]
  }
];

// 生成组件模板
function generateComponent(component) {
  const columns = component.columns.map(col => {
    const widthAttr = col.minWidth ? `min-width="${col.width}"` : `width="${col.width}"`;
    return `          <el-table-column
            prop="${col.prop}"
            label="${col.label}"
            ${widthAttr}
            header-align="center"
            align="${col.prop === 'content' ? 'left' : col.prop.includes('Amount') || col.prop.includes('Price') ? 'right' : 'center'}"
            ${col.prop === 'content' ? 'show-overflow-tooltip' : ''}
          />`;
  }).join('\n');

  return `<template>
  <div class="${component.name.toLowerCase().replace('section', '-section')}">
    <div class="section-header">
      <div class="header-left">
        <el-icon class="header-icon"><${component.icon} /></el-icon>
        <div class="header-content">
          <h3 class="header-title">${component.title}</h3>
          <span class="header-subtitle">${component.subtitle}</span>
        </div>
      </div>
    </div>

    <div class="section-content">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="!data || data.length === 0" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无${component.title}数据"
        />
      </div>
      
      <div v-else class="table-container">
        <el-table
          :data="data"
          style="width: 100%"
          border
          class="${component.name.toLowerCase().replace('section', '-table')}"
          stripe
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '12px 8px' }"
        >
${columns}
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElIcon, ElSkeleton, ElEmpty, ElTable, ElTableColumn } from 'element-plus'
import { ${component.icon} } from '@element-plus/icons-vue'
import type { ${component.name.replace('Section', 'Item')} } from '../../../modules/market/types/capitalOperationsTypes'

interface Props {
  data?: ${component.name.replace('Section', 'Item')}[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  loading: false
})
</script>

<style scoped>
.${component.name.toLowerCase().replace('section', '-section')} {
  margin-bottom: 24px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.section-header {
  background: ${component.gradient};
  color: white;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-icon {
  font-size: 24px;
  margin-right: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
}

.header-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.header-subtitle {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 2px;
}

.section-content {
  padding: 20px;
}

.loading-container,
.empty-container {
  padding: 40px 20px;
  text-align: center;
}

.table-container {
  margin-top: 0;
}

.${component.name.toLowerCase().replace('section', '-table')} {
  border-radius: 6px;
  overflow: hidden;
}

.${component.name.toLowerCase().replace('section', '-table')} :deep(.el-table__header) {
  background-color: #f5f7fa;
}

.${component.name.toLowerCase().replace('section', '-table')} :deep(.el-table__row:hover) {
  background-color: #f0f9ff;
}
</style>`;
}

// 创建组件文件
components.forEach(component => {
  const fileName = `${component.name}.vue`;
  const filePath = path.join(__dirname, 'src/components/Market/CapitalOperations', fileName);
  const content = generateComponent(component);
  
  fs.writeFileSync(filePath, content);
  console.log(`Created ${fileName}`);
});

console.log('All capital operations components created successfully!');
