<template>
  <div class="subject-changes-container">
    <div class="changes-header" @click="toggleCollapse">
      <div class="header-left">
        <el-icon class="header-icon"><Edit /></el-icon>
        <div class="header-content">
          <h3 class="header-title">科目变化</h3>
          <span class="header-subtitle">Subject Changes</span>
        </div>
      </div>
      <div class="header-right">
        <el-icon class="collapse-icon" :class="{ 'collapsed': isCollapsed }">
          <ArrowDown />
        </el-icon>
      </div>
    </div>

    <div class="changes-content" v-show="!isCollapsed">
      <el-skeleton v-if="loading" :rows="3" animated />
      <div v-else-if="changes && changes.length > 0" class="changes-list">
        <div v-for="(change, index) in changes" :key="index" class="change-item">
          <div class="change-header">
            <el-icon class="change-icon"><InfoFilled /></el-icon>
            <span class="change-title">{{ change.title }}</span>
            <el-tag :type="getChangeType(change.type)" size="small">{{ change.type }}</el-tag>
          </div>
          <div class="change-content">
            <p class="change-description">{{ change.description }}</p>
            <div class="change-details">
              <span class="change-date">{{ change.date }}</span>
              <span class="change-source">{{ change.source }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <el-icon class="empty-icon"><Edit /></el-icon>
        <p class="empty-text">暂无科目变化数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Edit, InfoFilled, ArrowDown } from '@element-plus/icons-vue'
// 使用动态导入获取 composable，避免直接依赖
let useSubjectChanges: any = null
let SubjectChange: any = null

// 初始化 composable（通过动态导入，避免直接依赖）
onMounted(async () => {
  const [subjectChangesModule, financialDataParserModule] = await Promise.all([
    import('@/modules/market/subjectChanges').catch(() => null),
    import('@/modules/market/utils/financialDataParser').catch(() => null)
  ])
  
  if (subjectChangesModule?.useSubjectChanges) {
    useSubjectChanges = subjectChangesModule.useSubjectChanges
  }
  
  if (financialDataParserModule) {
    SubjectChange = financialDataParserModule.SubjectChange
  }
})

const props = defineProps<{
  loading?: boolean
  changes?: SubjectChange[]
}>()

// 使用 composable（使用可选链，避免未初始化时出错）
const subjectChangesResult = ref<any>(null)

// 初始化 composable 结果
onMounted(async () => {
  if (useSubjectChanges) {
    subjectChangesResult.value = useSubjectChanges(props)
  }
})

const { getChangeType } = subjectChangesResult.value || {
  getChangeType: () => 'info'
}

// 折叠状态 - 初始时根据数据状态决定是否折叠
const isCollapsed = ref(!props.changes || props.changes.length === 0)

// 折叠控制
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 监听数据变化，当没有数据时默认折叠
watch(() => props.changes, (newChanges) => {
  if (!newChanges || newChanges.length === 0) {
    isCollapsed.value = true
  } else {
    isCollapsed.value = false
  }
}, { deep: true })

</script>

<style scoped>
.subject-changes-container {
  background: #ffffff;
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(145deg, #ffffff, #f8f9fa);
  position: relative;
  overflow: hidden;
  margin-bottom: 20px;
}

.subject-changes-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0969da, #1a7f37, #6b7280);
  border-radius: 16px 16px 0 0;
}

.changes-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(228, 231, 237, 0.9);
  background: rgba(250, 252, 255, 0.7);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.changes-header:hover {
  background: rgba(240, 247, 255, 0.9);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-icon {
  font-size: 24px;
  color: #409eff;
  background: linear-gradient(135deg, rgba(64, 158, 255, 0.15), rgba(54, 217, 255, 0.15));
  border-radius: 12px;
  padding: 12px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.2);
  transition: all 0.3s ease;
}

.header-icon:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
}

.header-title {
  font-size: 22px;
  font-weight: 800;
  color: #2c3e50;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #2c3e50, #409eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 18px;
  color: #909399;
  transition: transform 0.2s ease;
}

.collapse-icon.collapsed {
  transform: rotate(-90deg);
}

.changes-content {
  padding: 24px;
}

.changes-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.change-item {
  background: #fafbfc;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
}

.change-item:hover {
  background: #f0f7ff;
  border-color: #409eff;
}

.change-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.change-icon {
  font-size: 16px;
  color: #409eff;
}

.change-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  flex: 1;
}

.change-content {
  margin-left: 24px;
}

.change-description {
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
  margin: 0 0 8px 0;
}

.change-details {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
}

.change-date {
  font-weight: 500;
}

.change-source {
  font-style: italic;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #c0c4cc;
}

.empty-text {
  font-size: 14px;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .changes-header {
    padding: 16px 20px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .changes-content {
    padding: 16px;
  }
  
  .change-item {
    padding: 12px;
  }
  
  .change-content {
    margin-left: 20px;
  }
}
</style>