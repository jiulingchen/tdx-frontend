<script setup lang="ts">
import { computed } from 'vue'
import type { FactorQualityResult } from '@/modules/factor/composables/useFactorQuality'

interface Props {
  result: FactorQualityResult | null
  visible: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'assess', factorName: string): void
}>()

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => {
    if (!val) {
      emit('close')
    }
  }
})

function handleAssess() {
  if (props.result) {
    emit('assess', props.result.factor_name)
  }
}

// 格式化得分
function formatScore(score: number | undefined): string {
  if (score === undefined || score === null) return '-'
  return score.toFixed(4)
}

// 获取得分类型
function getScoreType(score: number | undefined): 'success' | 'warning' | 'danger' | 'info' {
  if (score === undefined || score === null) return 'info'
  if (score >= 0.7) return 'success'
  if (score >= 0.5) return 'warning'
  return 'danger'
}
</script>

<template>
  <el-drawer
    v-model="drawerVisible"
    :title="result ? `因子质量详情 - ${result.factor_name}` : '因子质量详情'"
    :size="800"
    :close-on-click-modal="false"
    destroy-on-close
    class="factor-quality-detail-drawer"
  >
    <template #header>
      <div class="drawer-header">
        <h3>{{ result?.factor_name || '未选择因子' }}</h3>
        <p v-if="result" class="header-desc">因子质量评估详细结果</p>
      </div>
    </template>

    <div v-if="result" class="drawer-body">
      <!-- IC指标 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">IC指标</span>
          </div>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="IC均值">
            <el-tag :type="result.ic_mean && result.ic_mean > 0 ? 'success' : 'info'" size="small">
              {{ formatScore(result.ic_mean) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="IC标准差">
            <span>{{ formatScore(result.ic_std) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="IC信息比率(IR)">
            <el-tag :type="result.ic_ir && result.ic_ir > 0 ? 'success' : 'info'" size="small" effect="dark">
              {{ formatScore(result.ic_ir) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="排序IC均值">
            <el-tag :type="result.rank_ic_mean && result.rank_ic_mean > 0 ? 'success' : 'info'" size="small">
              {{ formatScore(result.rank_ic_mean) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="排序IC信息比率">
            <el-tag :type="result.rank_ic_ir && result.rank_ic_ir > 0 ? 'success' : 'info'" size="small" effect="dark">
              {{ formatScore(result.rank_ic_ir) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="换手率">
            <span>{{ formatScore(result.turnover) }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 质量得分 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">质量得分</span>
          </div>
        </template>
        <div class="score-grid">
          <div class="score-item">
            <div class="score-label">稳定性得分</div>
            <el-tag :type="getScoreType(result.stability_score)" size="large" effect="dark" class="score-tag">
              {{ formatScore(result.stability_score) }}
            </el-tag>
          </div>
          <div class="score-item">
            <div class="score-label">前瞻性得分</div>
            <el-tag :type="getScoreType(result.look_ahead_score)" size="large" effect="dark" class="score-tag">
              {{ formatScore(result.look_ahead_score) }}
            </el-tag>
          </div>
          <div class="score-item highlight">
            <div class="score-label">综合质量得分</div>
            <el-tag :type="getScoreType(result.quality_score)" size="large" effect="dark" class="score-tag">
              {{ formatScore(result.quality_score) }}
            </el-tag>
          </div>
        </div>
      </el-card>

      <!-- 分层收益 -->
      <el-card v-if="result.layered_returns && result.layered_returns.length > 0" shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">分层收益</span>
          </div>
        </template>
        <el-table :data="result.layered_returns" border stripe>
          <el-table-column prop="layer" label="分层" width="100" align="center" />
          <el-table-column prop="return" label="收益率" width="150" align="center">
            <template #default="{ row }">
              <el-tag :type="row.return > 0 ? 'success' : 'danger'" size="small">
                {{ (row.return * 100).toFixed(2) }}%
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="sharpe" label="夏普比率" width="150" align="center">
            <template #default="{ row }">
              <el-tag :type="row.sharpe > 1 ? 'success' : row.sharpe > 0 ? 'warning' : 'info'" size="small">
                {{ formatScore(row.sharpe) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- IC时序 -->
      <el-card v-if="result.ic_series && result.ic_series.length > 0" shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">IC时序数据</span>
          </div>
        </template>
        <el-table :data="result.ic_series.slice(0, 20)" border stripe max-height="400">
          <el-table-column prop="date" label="日期" width="120" />
          <el-table-column prop="ic" label="IC" width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="row.ic > 0 ? 'success' : 'danger'" size="small">
                {{ formatScore(row.ic) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="rank_ic" label="排序IC" width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="row.rank_ic > 0 ? 'success' : 'danger'" size="small">
                {{ formatScore(row.rank_ic) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="result.ic_series.length > 20" class="table-note">
          仅显示最近20条记录，共{{ result.ic_series.length }}条
        </div>
      </el-card>
    </div>

    <el-empty v-else description="请选择因子查看质量评估详情" />

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="drawerVisible = false">关闭</el-button>
        <el-button v-if="result" type="primary" @click="handleAssess">
          重新评估
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<style scoped>
.drawer-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.drawer-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.header-desc {
  margin: 0;
  font-size: 13px;
  color: var(--el-text-color-regular);
  line-height: 1.5;
}

.drawer-body {
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.score-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  padding: 10px 0;
}

.score-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
  transition: all 0.3s ease;
}

.score-item:hover {
  background: var(--el-fill-color-light);
  transform: translateY(-2px);
}

.score-item.highlight {
  background: linear-gradient(135deg, var(--el-color-primary-light-9), var(--el-color-primary-light-8));
  border: 2px solid var(--el-color-primary-light-7);
}

.score-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.score-tag {
  font-size: 18px;
  padding: 8px 16px;
}

.table-note {
  margin-top: 12px;
  text-align: center;
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--el-border-color-lighter);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .drawer-body {
    padding: 16px 0;
    gap: 16px;
  }

  .score-grid {
    grid-template-columns: 1fr;
  }
}
</style>

<style>
.factor-quality-detail-drawer .el-drawer__body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  height: calc(100% - 60px);
}

.factor-quality-detail-drawer .drawer-body {
  flex: 1;
  overflow-y: auto;
}
</style>


