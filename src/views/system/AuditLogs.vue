<template>
  <div class="system-audit-logs">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索用户/动作/资源" clearable class="w-300" @keyup.enter="fetchList" />
      <el-date-picker
        v-model="range"
        type="datetimerange"
        start-placeholder="开始时间"
        end-placeholder="结束时间"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
      <el-button @click="fetchList">查询</el-button>
    </div>
    <el-table :data="list" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="timestamp" label="时间" width="180" />
      <el-table-column prop="user" label="用户" width="140" />
      <el-table-column prop="action" label="动作" width="140" />
      <el-table-column prop="resource" label="资源" />
      <el-table-column prop="ip" label="IP" width="140" />
      <el-table-column prop="result" label="结果" width="100">
        <template #default="{ row }">
          <el-tag :type="row.result === 'success' ? 'success' : 'danger'">{{ row.result }}</el-tag>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      class="mt-12"
      layout="prev, pager, next, ->, total"
      :total="total"
      :page-size="pageSize"
      :current-page="page"
      @current-change="(p:number)=>{page=p;fetchList()}"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { systemAuditApi } from '@/modules/system/auditApi'
import type { SystemAuditLog } from '@/modules/system/types'

const loading = ref(false)
const list = ref<SystemAuditLog[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')
const range = ref<[string, string] | null>(null)

async function fetchList() {
  loading.value = true
  try {
    const res = await systemAuditApi.list({
      page: page.value, pageSize: pageSize.value, keyword: keyword.value,
      start: range.value?.[0], end: range.value?.[1]
    })
    list.value = res.items
    total.value = res.total
  } finally {
    loading.value = false
  }
}

onMounted(fetchList)
</script>

<style scoped>
.system-audit-logs .toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  align-items: center;
}
.w-300 { width: 300px; }
.mt-12 { margin-top: 12px; }
</style>








