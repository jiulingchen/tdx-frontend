<template>
  <div class="system-permissions">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索权限标识/名称" clearable class="w-300" @keyup.enter="fetchList" />
      <el-button type="primary" @click="openCreate">新建权限</el-button>
      <el-button @click="fetchList">刷新</el-button>
    </div>
    <el-table :data="list" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="code" label="权限标识" />
      <el-table-column prop="name" label="权限名称" />
      <el-table-column prop="description" label="描述" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="remove(row)">删除</el-button>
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
import { ElMessageBox, ElMessage } from 'element-plus'
import { systemPermissionsApi } from '@/modules/system/permissionsApi'
import type { SystemPermission } from '@/modules/system/types'

const loading = ref(false)
const list = ref<SystemPermission[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')

async function fetchList() {
  loading.value = true
  try {
    const res = await systemPermissionsApi.list({ page: page.value, pageSize: pageSize.value, keyword: keyword.value })
    list.value = res.items
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function openCreate() {
  ElMessage.info('打开新建权限弹窗（占位）')
}
function openEdit(row: SystemPermission) {
  ElMessage.info(`编辑权限 ${row.code}（占位）`)
}
async function remove(row: SystemPermission) {
  await ElMessageBox.confirm(`确认删除权限：${row.code}？`, '提示')
  await systemPermissionsApi.remove(row.id)
  ElMessage.success('删除成功')
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped>
.system-permissions .toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
.w-300 { width: 300px; }
.mt-12 { margin-top: 12px; }
</style>





