<script setup lang="ts">
import {useStrategyList} from '@/modules/strategy/composables/strategyListComposable'
import '@/assets/styles/views/StrategyList.css'
import type {StrategyInfo} from '../modules/strategy/strategy'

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
