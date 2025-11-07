<template>
  <div class="factors-page">
    <el-row :gutter="24">
      <el-col :span="6">
        <el-card class="factor-card" shadow="hover">
          <template #header>
            <div class="toolbar">
              <el-input v-model="keyword" placeholder="搜索因子..." clearable class="search-input" />
            </div>
          </template>
          <el-scrollbar height="560px">
            <el-menu :default-active="activeFactor" class="factor-menu" @select="onSelectFactor">
              <template v-for="(group, idx) in filteredGroups" :key="idx">
                <el-sub-menu :index="`g-${idx}`">
                  <template #title>{{ group.name || '未分组' }}</template>
                  <el-menu-item v-for="f in group.factors" :key="f" :index="f">{{ f }}</el-menu-item>
                </el-sub-menu>
              </template>
            </el-menu>
          </el-scrollbar>
        </el-card>
      </el-col>
      <el-col :span="18">
        <el-card class="detail-card" shadow="hover">
          <template #header>
            <div class="toolbar">
              <div class="title">{{ activeFactor || '请选择因子' }}</div>
              <div class="actions">
                <el-date-picker v-model="btRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" class="mr8 date-picker" />
                <el-input v-model="btSymbol" placeholder="标的，如 000001" style="width: 160px;" class="mr8 symbol-input" />
                <el-button type="primary" :disabled="!activeFactor" :loading="btLoading" @click="runPreview" class="preview-btn">预览回测</el-button>
              </div>
            </div>
          </template>

          <div v-if="activeFactor">
            <el-alert v-if="profile?.description" :title="profile.description" type="info" show-icon class="mb12" />

            <div class="section">
              <h4>计算参数</h4>
              <DynamicParamsForm v-if="paramSchema" :schema="paramSchema" @change="onParamsChange" />
              <div v-else class="placeholder">无参数或加载中...</div>
            </div>

            <div class="section">
              <h4>回测片段预览</h4>
              <div ref="equityRef" class="chart"></div>
            </div>

            <div class="section">
              <h4>性能指标</h4>
              <el-descriptions :column="3" border class="metrics-descriptions">
                <el-descriptions-item label="年化收益">{{ metrics.annReturn }}%</el-descriptions-item>
                <el-descriptions-item label="最大回撤">{{ metrics.maxDD }}%</el-descriptions-item>
                <el-descriptions-item label="夏普比率">{{ metrics.sharpe }}</el-descriptions-item>
                <el-descriptions-item label="IC(均值)">{{ metrics.ic }}</el-descriptions-item>
                <el-descriptions-item label="IR">{{ metrics.ir }}</el-descriptions-item>
                <el-descriptions-item label="胜率">{{ metrics.winRate }}%</el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
          <div v-else class="empty">从左侧选择因子查看详情</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import '@/assets/styles/views/Factors.css'
import DynamicParamsForm from '../components/DynamicParamsForm.vue'

// 使用动态导入获取 composable，避免直接依赖
const useFactorsResult = ref<any>(null)

// 初始化 composable（通过动态导入，避免直接依赖）
onMounted(async () => {
  const factorsModule = await import('@/modules/factor/composables/factorsComposable').catch(() => null)
  if (factorsModule?.useFactors) {
    useFactorsResult.value = factorsModule.useFactors()
  }
})

// 使用组合式函数（使用可选链，避免未初始化时出错）
const {
  keyword,
  activeFactor,
  filteredGroups,
  profile,
  paramSchema,
  btRange,
  btSymbol,
  btLoading,
  equityRef,
  metrics,
  onSelectFactor,
  runPreview,
  onParamsChange
} = useFactorsResult.value || {
  keyword: ref(''),
  activeFactor: ref(''),
  filteredGroups: ref([]),
  profile: ref(null),
  paramSchema: ref(null),
  btRange: ref(null),
  btSymbol: ref(''),
  btLoading: ref(false),
  equityRef: ref(null),
  metrics: ref(null),
  onSelectFactor: () => {},
  runPreview: async () => {},
  onParamsChange: () => {}
}
</script>

