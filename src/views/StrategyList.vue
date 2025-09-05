<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { strategyApi, type StrategyInfo } from '../api/strategy'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const items = ref<StrategyInfo[]>([])
const keyword = ref('')
const onlyBuiltin = ref(false)
const onlyPlugin = ref(false)
const loadError = ref<string | null>(null)

const ITEM_SIZE = 180 // approximate card height for virtual list
const LIST_HEIGHT = 640

const load = async () => {
  loading.value = true
  loadError.value = null
  try {
    const res = await strategyApi.listDetail()
    items.value = res.items || []
  } catch (e: any) {
    loadError.value = e?.message || '加载失败'
  } finally {
    loading.value = false
  }
}

const refreshModels = async () => {
  loading.value = true
  loadError.value = null
  try {
    await strategyApi.reloadModels()
    ElMessage.success('已刷新策略（热加载插件）')
  } catch (e: any) {
    loadError.value = e?.message || '刷新失败'
    ElMessage.error(loadError.value || '刷新失败')
  }
  await load()
}

const filtered = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  return (items.value || [])
    .filter((it) => {
      if (onlyBuiltin.value && !it.is_builtin) return false
      if (onlyPlugin.value && it.is_builtin) return false
      return true
    })
    .filter((it) => {
      if (!k) return true
      return [it.name, it.description, (it.tags || []).join(' ')].filter(Boolean).join(' ').toLowerCase().includes(k)
    })
})

onMounted(async () => {
  await load()
})
</script>

<template>
  <div class="page">
    <div class="toolbar" role="search">
      <input v-model="keyword" placeholder="搜索策略名称/标签/描述" class="search" aria-label="搜索策略" />
      <div class="filters" role="group" aria-label="筛选器">
        <label><input type="checkbox" v-model="onlyBuiltin" /> 仅内置</label>
        <label><input type="checkbox" v-model="onlyPlugin" /> 仅插件</label>
        <button @click="refreshModels" :disabled="loading">刷新策略</button>
      </div>
    </div>

    <div v-if="loadError" class="error" role="alert" aria-live="assertive">
      {{ loadError }}
      <button class="link" @click="load">重试</button>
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
        暂无策略模型，调整筛选或点击“刷新策略”重试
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
                <router-link :to="{ name: 'strategy-detail', params: { name: it.name } }" aria-label="查看 {{ it.name }} 详情">查看详情</router-link>
              </div>
            </div>
          </template>
        </el-virtual-list>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page { padding: 16px; }
.toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; gap: 12px; }
.search { width: 280px; padding: 6px 10px; border: 1px solid #ddd; border-radius: 6px; }
.filters { display: flex; align-items: center; gap: 10px; }
.loading { padding: 24px; }
.error { padding: 8px 10px; background: #fdecec; border: 1px solid #f5c2c2; color: #b42318; border-radius: 8px; margin-bottom: 8px; }
.link { background: none; border: none; color: #0969da; cursor: pointer; margin-left: 8px; }
.virt { max-width: 1200px; margin: 0 auto; }
.skeleton-list { display: grid; grid-template-columns: 1fr; gap: 12px; max-width: 1200px; margin: 0 auto; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
.card { border: 1px solid #eee; border-radius: 10px; padding: 12px; background: var(--el-bg-color, #fff); margin-bottom: 12px; }
.card-header { display: flex; align-items: center; gap: 10px; justify-content: space-between; }
.chip { font-size: 12px; padding: 2px 8px; border-radius: 999px; background: #eef; }
.chip.builtin { background: #e7f7ee; }
.desc { color: #666; min-height: 38px; }
.meta { color: #999; display: flex; gap: 8px; font-size: 12px; }
.tags { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 6px; }
.tag { background: #f4f4f5; color: #555; padding: 2px 6px; border-radius: 6px; font-size: 12px; }
.params, .examples { margin-top: 8px; }
.muted { color: #888; font-size: 12px; }
.actions { margin-top: 10px; }
.empty { padding: 40px 12px; color: #888; text-align: center; }
</style> 