<template>
  <div class="institutional-holdings-parser">
    <div class="header">
      <h3>机构持股变化</h3>
    </div>
    
    <div class="content">
      <div class="table-container">
        <table class="holdings-table">
          <thead>
            <tr>
              <th v-for="(header, index) in parsedData.headers" :key="index">{{ header }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, rowIndex) in parsedData.rows" :key="rowIndex">
              <td v-for="(cell, cellIndex) in row" :key="cellIndex" 
                  :class="getCellClass(cell, cellIndex)">
                {{ formatCell(cell) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="notes">
        <p>注：以上数据取自基金持股和公司十大流通股东，季度数据未包含基金持股明细最近一期数据可能因为基金投资组合或公司定期报告未披露完毕，导致汇总数据不够完整。</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// 样例数据
const sampleData = `\r\n\r\n报告日期                  2025-06-30    2025-03-31    2024-12-31    2024-09-30    2024-06-30    2024-03-31\r\n\r\n机构数量(家)                    1670          1199          1680          1247          1900          1525\r\n\r\n累计持有(股)                9.4747亿      9.5294亿      9.5972亿      9.6737亿      9.5626亿      9.6513亿\r\n\r\n较上期变化(股)           -547.0389万   -677.5206万   -764.9209万   1110.2682万   -886.8924万   -835.8592万\r\n\r\n累计持仓比例                  75.42%        75.86%        76.40%        77.01%        76.12%        76.83%\r\n\r\n基金持股(股)             9211.1693万   9065.0256万   9417.6755万   9256.9152万   8464.4055万    8685.659万\r\n\r\n基金持仓比例                   7.33%         7.22%         7.50%         7.37%         6.74%         6.91%\r\n\r\n注：以上数据取自基金持股和公司十大流通股东，季度数据未包含基金持股明细最近一期数据可能因为基金投资组合或公司定期报告未披  \r\n露完毕，导致汇总数据不够完整。                                                                                            \r\n`

// 解析数据
const parsedData = computed(() => {
  // 按行分割数据
  const lines = sampleData.trim().split('\n').filter(line => line.trim() !== '')
  
  // 提取表头（报告日期行）
  const dateLine = lines.find(line => line.includes('报告日期'))
  if (!dateLine) return { headers: [], rows: [] }
  
  const headers = ['指标']
  const dateMatches = [...dateLine.matchAll(/\d{4}-\d{2}-\d{2}/g)]
  headers.push(...dateMatches.map(match => match[0]))
  
  // 提取数据行
  const rows: string[][] = []
  
  // 机构数量行
  const orgCountLine = lines.find(line => line.includes('机构数量'))
  if (orgCountLine) {
    const orgCounts = [...orgCountLine.matchAll(/(\d+)/g)]
    const row = ['机构数量(家)']
    row.push(...orgCounts.map(match => match[1]))
    rows.push(row)
  }
  
  // 累计持有行
  const totalHoldLine = lines.find(line => line.includes('累计持有'))
  if (totalHoldLine) {
    const holdings = [...totalHoldLine.matchAll(/(\d+\.?\d*亿|\d+\.?\d*万)/g)]
    const row = ['累计持有(股)']
    row.push(...holdings.map(match => match[1]))
    rows.push(row)
  }
  
  // 较上期变化行
  const changeLine = lines.find(line => line.includes('较上期变化'))
  if (changeLine) {
    const changes = [...changeLine.matchAll(/([+-]?\d+\.?\d*万)/g)]
    const row = ['较上期变化(股)']
    row.push(...changes.map(match => match[1]))
    rows.push(row)
  }
  
  // 累计持仓比例行
  const ratioLine = lines.find(line => line.includes('累计持仓比例'))
  if (ratioLine) {
    const ratios = [...ratioLine.matchAll(/(\d+\.?\d*%)/g)]
    const row = ['累计持仓比例']
    row.push(...ratios.map(match => match[1]))
    rows.push(row)
  }
  
  // 基金持股行
  const fundHoldLine = lines.find(line => line.includes('基金持股'))
  if (fundHoldLine) {
    const fundHoldings = [...fundHoldLine.matchAll(/(\d+\.?\d*万)/g)]
    const row = ['基金持股(股)']
    row.push(...fundHoldings.map(match => match[1]))
    rows.push(row)
  }
  
  // 基金持仓比例行
  const fundRatioLine = lines.find(line => line.includes('基金持仓比例'))
  if (fundRatioLine) {
    const fundRatios = [...fundRatioLine.matchAll(/(\d+\.?\d*%)/g)]
    const row = ['基金持仓比例']
    row.push(...fundRatios.map(match => match[1]))
    rows.push(row)
  }
  
  return { headers, rows }
})

// 获取单元格样式类
const getCellClass = (cell: string, cellIndex: number) => {
  if (cellIndex === 0) return 'label-cell'
  
  // 根据数值正负添加样式
  if (cell.includes('亿') || cell.includes('万')) {
    if (cell.startsWith('-')) {
      return 'negative-value'
    } else if (cell.startsWith('+')) {
      return 'positive-value'
    }
  }
  
  if (cell.includes('%')) {
    return 'percentage-value'
  }
  
  return ''
}

// 格式化单元格内容
const formatCell = (cell: string) => {
  return cell
}

// 导出组件以便使用
defineExpose({
  parsedData
})
</script>

<style scoped>
.institutional-holdings-parser {
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 20px;
  margin-bottom: 20px;
}

.header h3 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}

.table-container {
  overflow-x: auto;
  margin-bottom: 16px;
}

.holdings-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.holdings-table th,
.holdings-table td {
  border: 1px solid #e4e7ed;
  padding: 10px 12px;
  text-align: left;
}

.holdings-table th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #495057;
  white-space: nowrap;
}

.holdings-table td {
  color: #606266;
}

.holdings-table tbody tr:nth-child(even) {
  background-color: #fafbfc;
}

.holdings-table tbody tr:hover {
  background-color: #f5f7fa;
}

.label-cell {
  font-weight: 600;
  color: #303133;
  min-width: 120px;
}

.positive-value {
  color: #1a7f37;
  font-weight: 600;
}

.negative-value {
  color: #a61d24;
  font-weight: 600;
}

.percentage-value {
  color: #0969da;
}

.notes {
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 4px;
  border-left: 3px solid #e4e7ed;
}

.notes p {
  margin: 0;
}
</style>