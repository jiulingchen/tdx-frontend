<script setup lang="ts">
import { useStrategyList } from './StrategyList.ts'
import '@/assets/styles/views/StrategyList.css'
import type { StrategyInfo } from '../modules/strategy/strategy'

// 使用组合式函数
const {
  loading,
  keyword,
  onlyBuiltin,
  onlyPlugin,
  loadError,
  LIST_HEIGHT,
  ITEM_SIZE,
  load,
  refreshModels,
  filtered
} = useStrategyList()
</script>

<template>
  <div class="strategy-page">
    <div class="toolbar" role="search">
      <el-input v-model="keyword" placeholder="搜索策略名称/标签/描述" class="search" aria-label="搜索策略" />
      <div class="filters" role="group" aria-label="筛选器">
        <el-checkbox v-model="onlyBuiltin" label="仅内置" />
        <el-checkbox v-model="onlyPlugin" label="仅插件" />
        <el-button @click="refreshModels" :disabled="loading" class="refresh-btn">
          <el-icon v-if="loading"><Loading /></el-icon>
          刷新策略
        </el-button>
      </div>
    </div>

    <div v-if="loadError" class="error" role="alert" aria-live="assertive">
      {{ loadError }}
      <el-button class="link" @click="load" type="primary" link>重试</el-button>
    </div>

    <template v-if="loading">
      <div class="skeleton-list" role="status" aria-live="polite" aria-label="正在加载策略列表">
        <el-skeleton v-for="i in 6" :key="i" :throttle="200" animated>
          <template #template>
            <div class="card" role="article" aria-busy="true">
              <div class="card-header">
                <el-skeleton-item variant="text" style="width: 40%" />
                <el-skeleton-item variant="text" style="width: 50px" />
              </div>
              <el-skeleton-item variant="p" style="width: 90%" />
              <div class="meta">
                <el-skeleton-item variant="text" style="width: 60px" />
                <el-skeleton-item variant="text" style="width: 80px" />
              </div>
              <el-skeleton-item variant="p" style="width: 70%" />
            </div>
          </template>
        </el-skeleton>
      </div>
    </template>

    <template v-else>
      <div v-if="filtered.length === 0 && !loadError" class="empty" role="note" aria-live="polite">
        暂无策略模型，调整筛选或点击"刷新策略"重试
      </div>
      <div v-else role="list" aria-label="策略列表">
        <el-virtual-list
          class="virt"
          :data="filtered"
          :height="LIST_HEIGHT"
          :item-size="ITEM_SIZE"
          :perf-mode="true"
          :item-key="(it: StrategyInfo) => it.name"
        >
          <template #default="{ item: it }">
            <div class="card" role="listitem" tabindex="0">
              <div class="card-header">
                <h3>{{ it.name }}</h3>
                <span class="chip" :class="{ builtin: it.is_builtin }">{{ it.is_builtin ? '内置' : '插件' }}</span>
              </div>
              <p class="desc">{{ it.description || '—' }}</p>
              <div class="meta">
                <span v-if="it.version">v{{ it.version }}</span>
                <span v-if="it.author">By {{ it.author }}</span>
              </div>
              <div class="tags">
                <span v-for="t in it.tags || []" :key="t" class="tag">#{{ t }}</span>
              </div>
              <details v-if="it.params && Object.keys(it.params).length" class="params">
                <summary>参数</summary>
                <ul>
                  <li v-for="(field, key) in it.params" :key="key">
                    <strong>{{ key }}</strong>
                    <span class="muted">{{ field.type || 'any' }}{{ field.required ? '（必填）' : '' }}</span>
                    <div class="muted">{{ field.description }}</div>
                    <div v-if="field.default !== undefined" class="muted">默认：{{ String(field.default) }}</div>
                    <div v-if="field.enum && field.enum.length" class="muted">可选：{{ field.enum.join(', ') }}</div>
                  </li>
                </ul>
              </details>
              <details v-if="it.examples && it.examples.length" class="examples">
                <summary>示例</summary>
                <ul>
                  <li v-for="(ex, idx) in it.examples" :key="idx">
                    <code>{{ ex }}</code>
                  </li>
                </ul>
              </details>
              <div class="actions">
                <router-link :to="{ name: 'strategy-detail', params: { name: it.name } }" class="detail-link" aria-label="查看 {{ it.name }} 详情">查看详情</router-link>
              </div>
            </div>
          </template>
        </el-virtual-list>
      </div>
    </template>
  </div>
</template>

<style scoped>
.strategy-page {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4edf9 100%);
  min-height: 100vh;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 24px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.toolbar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 18px 18px 0 0;
}

.search {
  width: 300px;
  border-radius: 12px;
}

.filters {
  display: flex;
  align-items: center;
  gap: 16px;
}

.refresh-btn {
  border-radius: 12px;
  padding: 12px 24px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.refresh-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.loading {
  padding: 24px;
}

.error {
  padding: 16px 20px;
  background: rgba(253, 236, 236, 0.9);
  border: 1px solid rgba(245, 194, 194, 0.5);
  color: #b42318;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
}

.error::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #f56c6c, #f56c6c);
  border-radius: 12px 12px 0 0;
}

.link {
  margin-left: 12px;
  font-weight: 600;
}

.virt {
  max-width: 1200px;
  margin: 0 auto;
}

.skeleton-list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.card {
  border-radius: 18px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.92);
  margin-bottom: 24px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #67c23a, #67c23a);
  border-radius: 18px 18px 0 0;
}

.card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
  justify-content: space-between;
  margin-bottom: 16px;
}

.card-header h3 {
  font-size: 20px;
  font-weight: 800;
  color: #2c3e50;
  margin: 0;
  letter-spacing: 0.5px;
}

.chip {
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(103, 194, 58, 0.1);
  color: #67c23a;
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.chip.builtin {
  background: rgba(64, 158, 255, 0.1);
  color: #409eff;
}

.desc {
  color: #606266;
  min-height: 42px;
  margin-bottom: 16px;
  line-height: 1.5;
  font-size: 15px;
}

.meta {
  color: #909399;
  display: flex;
  gap: 16px;
  font-size: 13px;
  margin-bottom: 16px;
  font-weight: 500;
}

.tags {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.tag {
  background: rgba(228, 231, 237, 0.5);
  color: #606266;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.tag:hover {
  background: rgba(228, 231, 237, 0.8);
  transform: translateY(-2px);
}

.params,
.examples {
  margin-top: 16px;
  padding: 16px;
  background: rgba(228, 231, 237, 0.3);
  border-radius: 12px;
}

.params summary,
.examples summary {
  font-weight: 700;
  color: #409eff;
  cursor: pointer;
  margin-bottom: 12px;
}

.params ul,
.examples ul {
  margin: 0;
  padding-left: 20px;
}

.params li,
.examples li {
  margin-bottom: 12px;
}

.muted {
  color: #909399;
  font-size: 12px;
  margin-top: 4px;
}

.actions {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(228, 231, 237, 0.8);
}

.detail-link {
  display: inline-block;
  padding: 10px 20px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  color: white;
  border-radius: 12px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.detail-link:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  color: white;
}

.empty {
  padding: 60px 24px;
  color: #909399;
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.09);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.empty::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #909399, #909399);
  border-radius: 18px 18px 0 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .strategy-page {
    padding: 20px;
  }
  
  .toolbar {
    padding: 20px;
    flex-direction: column;
    align-items: flex-start;
  }
  
  .search {
    width: 100%;
    margin-bottom: 16px;
  }
  
  .filters {
    width: 100%;
    justify-content: space-between;
  }
  
  .card {
    padding: 20px;
  }
  
  .card-header h3 {
    font-size: 18px;
  }
  
  .desc {
    font-size: 14px;
  }
  
  .meta {
    font-size: 12px;
  }
}

@media (max-width: 768px) {
  .strategy-page {
    padding: 16px;
  }
  
  .toolbar {
    padding: 16px;
    gap: 16px;
  }
  
  .filters {
    flex-wrap: wrap;
  }
  
  .card {
    padding: 16px;
    margin-bottom: 20px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .card-header h3 {
    font-size: 17px;
  }
  
  .desc {
    font-size: 13px;
    min-height: 38px;
  }
  
  .meta {
    gap: 12px;
  }
  
  .tags {
    gap: 6px;
    margin-bottom: 12px;
  }
  
  .tag {
    padding: 3px 10px;
    font-size: 11px;
  }
  
  .detail-link {
    padding: 8px 16px;
    font-size: 14px;
  }
  
  .empty {
    padding: 40px 20px;
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .strategy-page {
    padding: 12px;
  }
  
  .toolbar {
    padding: 12px;
  }
  
  .filters {
    gap: 10px;
  }
  
  .refresh-btn {
    padding: 8px 16px;
    font-size: 14px;
  }
  
  .card {
    padding: 12px;
    margin-bottom: 16px;
  }
  
  .card-header h3 {
    font-size: 16px;
  }
  
  .chip {
    padding: 3px 10px;
    font-size: 11px;
  }
  
  .desc {
    font-size: 12px;
    min-height: 34px;
  }
  
  .meta {
    font-size: 11px;
    gap: 8px;
  }
  
  .tags {
    gap: 5px;
    margin-bottom: 10px;
  }
  
  .tag {
    padding: 2px 8px;
    font-size: 10px;
  }
  
  .params,
  .examples {
    padding: 12px;
  }
  
  .params summary,
  .examples summary {
    font-size: 14px;
  }
  
  .detail-link {
    padding: 6px 12px;
    font-size: 13px;
  }
  
  .empty {
    padding: 30px 16px;
    font-size: 14px;
  }
}
</style>