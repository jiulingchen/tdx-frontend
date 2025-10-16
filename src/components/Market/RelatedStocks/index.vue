<template>
  <div class="related-stocks">
    <div v-if="loading" class="center">
      <el-skeleton :rows="3" animated />
    </div>
    <div v-else-if="error" class="center">
      <el-alert type="error" :title="error" show-icon />
    </div>
    <div v-else class="grid">
      <!-- 同大股东个股 -->
      <div class="related-stocks-section">
        <div class="section-header" @click="toggleMajorShareholderCollapse">
          <div class="header-left">
            <el-icon class="header-icon"><UserFilled /></el-icon>
            <div class="header-content">
              <h3 class="header-title">同大股东个股</h3>
              <span class="header-subtitle">Major Shareholder</span>
            </div>
          </div>
          <div class="header-right">
            <el-icon class="collapse-icon" :class="{ 'collapsed': isMajorShareholderCollapsed }">
              <ArrowDown />
            </el-icon>
          </div>
        </div>
        <div v-show="!isMajorShareholderCollapsed" class="section-content">
          <MajorShareholder :items="data?.sameMajorShareholder || []" />
        </div>
      </div>

      <!-- 同行业个股 -->
      <div class="related-stocks-section">
        <div class="section-header" @click="toggleSameIndustryCollapse">
          <div class="header-left">
            <el-icon class="header-icon"><OfficeBuilding /></el-icon>
            <div class="header-content">
              <h3 class="header-title">同行业个股</h3>
              <span class="header-subtitle">Same Industry</span>
            </div>
          </div>
          <div class="header-right">
            <el-icon class="collapse-icon" :class="{ 'collapsed': isSameIndustryCollapsed }">
              <ArrowDown />
            </el-icon>
          </div>
        </div>
        <div v-show="!isSameIndustryCollapsed" class="section-content">
          <SameIndustry :items="data?.sameIndustry || []" />
        </div>
      </div>

      <!-- 股本相近个股 -->
      <div class="related-stocks-section">
        <div class="section-header" @click="toggleSimilarShareCapitalCollapse">
          <div class="header-left">
            <el-icon class="header-icon"><Connection /></el-icon>
            <div class="header-content">
              <h3 class="header-title">股本相近个股</h3>
              <span class="header-subtitle">Similar Share Capital</span>
            </div>
          </div>
          <div class="header-right">
            <el-icon class="collapse-icon" :class="{ 'collapsed': isSimilarShareCapitalCollapsed }">
              <ArrowDown />
            </el-icon>
          </div>
        </div>
        <div v-show="!isSimilarShareCapitalCollapsed" class="section-content">
          <SimilarShareCapital :items="data?.similarShareCapital || []" />
        </div>
      </div>

      <!-- 同地域个股 -->
      <div class="related-stocks-section">
        <div class="section-header" @click="toggleSameRegionCollapse">
          <div class="header-left">
            <el-icon class="header-icon"><Location /></el-icon>
            <div class="header-content">
              <h3 class="header-title">同地域个股</h3>
              <span class="header-subtitle">Same Region</span>
            </div>
          </div>
          <div class="header-right">
            <el-icon class="collapse-icon" :class="{ 'collapsed': isSameRegionCollapsed }">
              <ArrowDown />
            </el-icon>
          </div>
        </div>
        <div v-show="!isSameRegionCollapsed" class="section-content">
          <SameRegion :items="data?.sameRegion || []" />
        </div>
      </div>
    </div>
  </div>
  
</template>

<script setup lang="ts">
import { onMounted, watch, ref, computed, defineAsyncComponent, nextTick } from 'vue'
import { useRelatedStocks } from '@/modules/market/relatedStocks'
import { UserFilled, OfficeBuilding, Connection, Location, ArrowDown } from '@element-plus/icons-vue'
import { ElSkeleton } from 'element-plus'

// 性能优化：懒加载子组件
const MajorShareholder = defineAsyncComponent({
  loader: () => import('./MajorShareholder.vue'),
  loadingComponent: ElSkeleton,
  delay: 100,
  timeout: 5000,
  errorComponent: () => import('../../../components/ComingSoon.vue'),
  onError(error, retry, fail, attempts) {
    if (attempts <= 2) { retry() } else { fail() }
  }
})

const SameIndustry = defineAsyncComponent({
  loader: () => import('./SameIndustry.vue'),
  loadingComponent: ElSkeleton,
  delay: 100,
  timeout: 5000,
  errorComponent: () => import('../../../components/ComingSoon.vue'),
  onError(error, retry, fail, attempts) {
    if (attempts <= 2) { retry() } else { fail() }
  }
})

const SimilarShareCapital = defineAsyncComponent({
  loader: () => import('./SimilarShareCapital.vue'),
  loadingComponent: ElSkeleton,
  delay: 100,
  timeout: 5000,
  errorComponent: () => import('../../../components/ComingSoon.vue'),
  onError(error, retry, fail, attempts) {
    if (attempts <= 2) { retry() } else { fail() }
  }
})

const SameRegion = defineAsyncComponent({
  loader: () => import('./SameRegion.vue'),
  loadingComponent: ElSkeleton,
  delay: 100,
  timeout: 5000,
  errorComponent: () => import('../../../components/ComingSoon.vue'),
  onError(error, retry, fail, attempts) {
    if (attempts <= 2) { retry() } else { fail() }
  }
})

interface Props {
  symbol?: string
  market?: 'SH' | 'SZ'
  limit?: number
}

const props = defineProps<Props>()
const { loading, error, data, hasData, fetchData } = useRelatedStocks(props)

// 折叠状态管理
const isMajorShareholderCollapsed = ref(true)
const isSameIndustryCollapsed = ref(true)
const isSimilarShareCapitalCollapsed = ref(true)
const isSameRegionCollapsed = ref(true)

// 计算各个组件是否有数据
const hasMajorShareholderData = computed(() => (data.value?.sameMajorShareholder?.length ?? 0) > 0)
const hasSameIndustryData = computed(() => (data.value?.sameIndustry?.length ?? 0) > 0)
const hasSimilarShareCapitalData = computed(() => (data.value?.similarShareCapital?.length ?? 0) > 0)
const hasSameRegionData = computed(() => (data.value?.sameRegion?.length ?? 0) > 0)

// 切换折叠状态函数
const toggleMajorShareholderCollapse = () => {
  isMajorShareholderCollapsed.value = !isMajorShareholderCollapsed.value
}

const toggleSameIndustryCollapse = () => {
  isSameIndustryCollapsed.value = !isSameIndustryCollapsed.value
}

const toggleSimilarShareCapitalCollapse = () => {
  isSimilarShareCapitalCollapsed.value = !isSimilarShareCapitalCollapsed.value
}

const toggleSameRegionCollapse = () => {
  isSameRegionCollapsed.value = !isSameRegionCollapsed.value
}

// 性能优化：防抖函数
const debounce = (func: Function, delay: number) => {
  let timeoutId: NodeJS.Timeout
  return (...args: any[]) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func.apply(null, args), delay)
  }
}

// 防抖的数据获取函数
const debouncedFetchData = debounce(async () => {
  if (props.symbol && props.market) {
    await nextTick()
    fetchData()
  }
}, 300)

// 监听数据变化，自动设置折叠状态
watch([hasMajorShareholderData, hasSameIndustryData, hasSimilarShareCapitalData, hasSameRegionData], () => {
  isMajorShareholderCollapsed.value = !hasMajorShareholderData.value
  isSameIndustryCollapsed.value = !hasSameIndustryData.value
  isSimilarShareCapitalCollapsed.value = !hasSimilarShareCapitalData.value
  isSameRegionCollapsed.value = !hasSameRegionData.value
}, { immediate: true })

watch(data, (val) => {
  // 数据变化时的处理逻辑
})

watch([() => props.symbol, () => props.market], () => {
  debouncedFetchData()
}, { immediate: true })

onMounted(() => {
  debouncedFetchData()
})
</script>

<style scoped>
.related-stocks { padding: 16px; background: #f5f7fa; min-height: 100%; }
.center { display: flex; justify-content: center; align-items: center; min-height: 300px; }
.grid { display: flex; flex-direction: column; gap: 24px; width: 100%; }

.related-stocks-section {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  width: 100%;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.section-header:hover {
  background: #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-icon {
  font-size: 20px;
  color: #409eff;
  background: #dbeafe;
  border-radius: 6px;
  padding: 8px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-subtitle {
  font-size: 12px;
  color: #666;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 16px;
  color: #666;
  transition: transform 0.3s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.section-content {
  padding: 0;
  width: 100%;
}
</style>


