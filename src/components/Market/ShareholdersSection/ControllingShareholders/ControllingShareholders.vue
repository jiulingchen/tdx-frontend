<template>
  <div class="controlling-shareholders">
    <div class="section-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><Star /></el-icon>
        <div class="header-content">
          <h3 class="header-title">控股股东与实际控制人</h3>
          <span class="header-subtitle">Controlling Shareholders</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <!-- 内容区域 -->
    <div v-show="!isCollapsed">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="3" animated />
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-container">
        <el-empty 
          :image-size="60" 
          description="获取控股股东数据失败"
        >
          <template #description>
            <p class="error-message">{{ error }}</p>
          </template>
        </el-empty>
      </div>

      <!-- 空数据状态 -->
      <div v-else-if="isEmpty" class="empty-container">
        <el-empty 
          :image-size="60" 
          description="暂无控股股东数据"
        />
      </div>

      <!-- 数据展示 -->
      <div v-else-if="hasData" class="data-container">
        <!-- 控股股东信息 -->
        <div class="shareholder-info">
          <div class="info-item">
            <div class="info-label">股东名称</div>
            <div class="info-value">{{ data?.controllingShareholder?.name || '--' }}</div>
          </div>
          
          <div class="info-item">
            <div class="info-label">持股比例</div>
            <div class="info-value">{{ data?.controllingShareholder?.ratio || '--' }}</div>
          </div>
          
          <div class="info-item">
            <div class="info-label">股东性质</div>
            <div class="info-value">
              <el-tag :type="getShareholderTypeTag(data?.controllingShareholder?.type || '')" size="small">
                {{ data?.controllingShareholder?.type || '--' }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { ElIcon, ElSkeleton, ElEmpty, ElTag } from 'element-plus'
import { Star, ArrowDown } from '@element-plus/icons-vue'
import { useControllingShareholdersReactive } from '../../../../modules/market/controllingShareholders'
import type { ControllingShareholdersProps } from '../../../../modules/market/types/controllingShareholdersTypes'

// Props
const props = defineProps<ControllingShareholdersProps>()

// 使用控股股东数据
const { loading, error, data, hasData, isEmpty, fetchData } = useControllingShareholdersReactive(props)

// 折叠状态管理
const isCollapsed = ref(isEmpty.value)

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化，当没有数据时自动折叠
watch(isEmpty, (newIsEmpty) => {
  if (newIsEmpty) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
})

// 添加组件挂载调试和数据获取
onMounted(() => {
  fetchData()
})

// 获取股东类型标签样式
const getShareholderTypeTag = (type: string) => {
  switch (type) {
    case '国有':
      return 'danger'
    case '民营':
      return 'success'
    case '外资':
      return 'warning'
    case '集体':
      return 'info'
    default:
      return 'info'
  }
}



// 数据获取由composable自动处理
</script>

<style scoped>
.controlling-shareholders {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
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
  background: #f0f9ff;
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


.loading-container,
.error-container,
.empty-container {
  padding: 20px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-message {
  color: #f56c6c;
  margin-bottom: 12px;
}

.data-container {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 股东信息样式 */
.shareholder-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  flex: 1;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  background: #fafafa;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
}

.info-label {
  font-size: 14px;
  font-weight: 500;
  color: #666;
}

.info-value {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  word-break: break-all;
}


/* 响应式设计 */
@media (max-width: 768px) {
  .shareholder-info {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .section-header {
    padding: 12px 16px;
  }
  
  .data-container {
    padding: 16px;
  }
  
  .info-item {
    padding: 12px;
  }
}
</style>

