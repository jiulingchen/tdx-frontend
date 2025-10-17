<template>
  <el-card class="latest-tips-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-icon class="header-icon"><Bell /></el-icon>
          <span class="header-title">最新提示</span>
        </div>
      </div>
    </template>
    
    <div class="tips-content">
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="主要指标" name="mainIndicators">
          <div v-if="mainIndicators.length > 0" class="tips-list">
            <div
              v-for="tip in mainIndicators"
              :key="tip.id"
              class="tip-item"
              @click="handleTipClick(tip)"
            >
              <div class="tip-header">
                <el-tag type="primary" size="small">{{ tip.type }}</el-tag>
                <span class="tip-time">{{ tip.time }}</span>
              </div>
              <div class="tip-content">{{ tip.content }}</div>
              <div class="tip-footer">
                <el-tag v-if="tip.change > 0" type="danger" size="small">
                  +{{ tip.change }}%
                </el-tag>
                <el-tag v-else-if="tip.change < 0" type="success" size="small">
                  {{ tip.change }}%
                </el-tag>
              </div>
            </div>
          </div>
          <div v-else class="no-data">
            <el-empty description="暂无主要指标提示" />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="条款变更" name="termsChange">
          <div v-if="termsChanges.length > 0" class="tips-list">
            <div
              v-for="tip in termsChanges"
              :key="tip.id"
              class="tip-item"
              @click="handleTipClick(tip)"
            >
              <div class="tip-header">
                <el-tag type="warning" size="small">{{ tip.type }}</el-tag>
                <span class="tip-time">{{ tip.time }}</span>
              </div>
              <div class="tip-content">{{ tip.content }}</div>
              <div class="tip-footer">
                <el-tag type="info" size="small">{{ tip.status }}</el-tag>
              </div>
            </div>
          </div>
          <div v-else class="no-data">
            <el-empty description="暂无条款变更提示" />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="评级调整" name="ratingAdjustment">
          <div v-if="ratingAdjustments.length > 0" class="tips-list">
            <div
              v-for="tip in ratingAdjustments"
              :key="tip.id"
              class="tip-item"
              @click="handleTipClick(tip)"
            >
              <div class="tip-header">
                <el-tag type="success" size="small">{{ tip.type }}</el-tag>
                <span class="tip-time">{{ tip.time }}</span>
              </div>
              <div class="tip-content">{{ tip.content }}</div>
              <div class="tip-footer">
                <el-tag :type="tip.adjustment === '上调' ? 'danger' : 'success'" size="small">
                  {{ tip.adjustment }}
                </el-tag>
              </div>
            </div>
          </div>
          <div v-else class="no-data">
            <el-empty description="暂无评级调整提示" />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="赎回提醒" name="callNotice">
          <div v-if="callNotices.length > 0" class="tips-list">
            <div
              v-for="tip in callNotices"
              :key="tip.id"
              class="tip-item"
              @click="handleTipClick(tip)"
            >
              <div class="tip-header">
                <el-tag type="danger" size="small">{{ tip.type }}</el-tag>
                <span class="tip-time">{{ tip.time }}</span>
              </div>
              <div class="tip-content">{{ tip.content }}</div>
              <div class="tip-footer">
                <el-tag type="warning" size="small">{{ tip.daysLeft }}天后</el-tag>
              </div>
            </div>
          </div>
          <div v-else class="no-data">
            <el-empty description="暂无赎回提醒" />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Bell } from '@element-plus/icons-vue'

// 定义提示数据的类型
interface TipBase {
  id: number
  type: string
  time: string
  content: string
}

interface MainIndicator extends TipBase {
  change: number
}

interface TermsChange extends TipBase {
  status: string
}

interface RatingAdjustment extends TipBase {
  adjustment: string
}

interface CallNotice extends TipBase {
  daysLeft: number
}

const props = defineProps<{
  symbol?: string
  market?: 'SH' | 'SZ'
}>()

const activeTab = ref('mainIndicators')

// 实际数据
const mainIndicators = ref<MainIndicator[]>([])
const termsChanges = ref<TermsChange[]>([])
const ratingAdjustments = ref<RatingAdjustment[]>([])
const callNotices = ref<CallNotice[]>([])

// 模拟数据获取函数
const fetchTipsData = async (symbol: string, market: string) => {
  // 这里应该调用实际的 API 获取数据
  // 暂时使用模拟数据
  if (symbol && market) {
    mainIndicators.value = [
      {
        id: 1,
        type: '转股溢价率',
        time: '2023-05-15 10:30',
        content: `转股溢价率下降至15.2%，接近历史低位 - ${symbol}`,
        change: -2.3
      },
      {
        id: 2,
        type: '债券收益率',
        time: '2023-05-15 09:45',
        content: `债券收益率上升至2.8%，投资价值提升 - ${symbol}`,
        change: 1.5
      }
    ]

    termsChanges.value = [
      {
        id: 3,
        type: '赎回条款',
        time: '2023-05-14 14:20',
        content: `触发有条件赎回条款，预计下月公告 - ${symbol}`,
        status: '待公告'
      }
    ]

    ratingAdjustments.value = [
      {
        id: 4,
        type: '信用评级',
        time: '2023-05-13 16:00',
        content: `中诚信国际将主体评级由AA调整为AA+ - ${symbol}`,
        adjustment: '上调'
      }
    ]

    callNotices.value = [
      {
        id: 5,
        type: '赎回提醒',
        time: '2023-05-12 09:15',
        content: `距离触发赎回条件仅差0.5元，需关注股价走势 - ${symbol}`,
        daysLeft: 12
      }
    ]
  }
}

// 监听 props 变化并获取数据
watch(() => [props.symbol, props.market], ([newSymbol, newMarket]) => {
  if (newSymbol && newMarket) {
    fetchTipsData(newSymbol, newMarket)
  }
}, { immediate: true })

const handleTipClick = (tip: MainIndicator | TermsChange | RatingAdjustment | CallNotice) => {
  // 这里可以添加查看详情的逻辑
  console.log('Tip clicked:', tip)
  // 可以根据实际需求添加更多逻辑，比如：
  // - 显示详细信息弹窗
  // - 跳转到详情页面
  // - 发送分析事件等
}
</script>

<style scoped>
.latest-tips-card {
  border-radius: 18px;
  border: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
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
  background: linear-gradient(90deg, #409eff, #409eff);
  border-radius: 18px 18px 0 0;
}

.latest-tips-card:hover {
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.8);
  margin-bottom: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 22px;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.header-title {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
}

.tips-content {
  padding: 20px 0;
}

:deep(.el-tabs--border-card) {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  border-radius: 12px;
}

:deep(.el-tabs__header) {
  background: #f8f9fa;
  border-radius: 12px 12px 0 0;
  margin: 0;
}

:deep(.el-tabs__nav) {
  border: none;
}

:deep(.el-tabs__item) {
  height: 50px;
  line-height: 50px;
  font-weight: 500;
}

.tips-list {
  max-height: 400px;
  overflow-y: auto;
}

.tip-item {
  padding: 15px 20px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tip-item:hover {
  background-color: #f8f9fa;
}

.tip-item:last-child {
  border-bottom: none;
}

.tip-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.tip-time {
  font-size: 12px;
  color: #909399;
}

.tip-content {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
  line-height: 1.5;
}

.tip-footer {
  display: flex;
  justify-content: flex-end;
}

.no-data {
  padding: 40px 0;
  text-align: center;
}
</style>