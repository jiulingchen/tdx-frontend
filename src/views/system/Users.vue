<template>
  <div class="system-users">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索用户名/邮箱" clearable class="w-300" @keyup.enter="fetchList" />
      <el-button type="primary" @click="openCreate">新建用户</el-button>
      <el-button @click="fetchList">刷新</el-button>
    </div>
    <el-table :data="list" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="email" label="邮箱" />
      <el-table-column prop="roles" label="角色">
        <template #default="{ row }">
          <el-tag v-for="r in row.roles" :key="r" size="small" class="mr-4">{{ r }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'enabled' ? 'success' : 'info'">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="warning" @click="toggle(row)">{{ row.status === 'enabled' ? '禁用' : '启用' }}</el-button>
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
import { systemUsersApi } from '@/modules/system/usersApi'
import type { SystemUser } from '@/modules/system/types'

const loading = ref(false)
const list = ref<SystemUser[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const keyword = ref('')

async function fetchList() {
  loading.value = true
  try {
    const res = await systemUsersApi.list({ page: page.value, pageSize: pageSize.value, keyword: keyword.value })
    list.value = res.items
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function openCreate() {
  ElMessage.info('打开新建用户弹窗（占位）')
}
function openEdit(row: SystemUser) {
  ElMessage.info(`编辑用户 ${row.username}（占位）`)
}
async function toggle(row: SystemUser) {
  const next = row.status === 'enabled' ? 'disabled' : 'enabled'
  await systemUsersApi.updateStatus(row.id, next)
  ElMessage.success('状态已更新')
  fetchList()
}
async function remove(row: SystemUser) {
  await ElMessageBox.confirm(`确认删除用户：${row.username}？`, '提示')
  await systemUsersApi.remove(row.id)
  ElMessage.success('删除成功')
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped>
.system-users .toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
.w-300 { width: 300px; }
.mr-4 { margin-right: 4px; }
.mt-12 { margin-top: 12px; }
</style>





