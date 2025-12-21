<template>
  <div class="system-menus">
    <div class="toolbar">
      <el-button type="primary" @click="openCreate">新建菜单</el-button>
      <el-button @click="fetchTree">刷新</el-button>
    </div>
    <el-tree
      :data="tree"
      node-key="id"
      :props="{ label: 'name', children: 'children' }"
      default-expand-all
      class="menu-tree"
    >
      <template #default="{ data }">
        <span>{{ data.name }} <small class="muted">({{ data.path }})</small></span>
        <span class="ops">
          <el-button link type="primary" size="small" @click.stop="openEdit(data)">编辑</el-button>
          <el-button link type="danger" size="small" @click.stop="remove(data)">删除</el-button>
        </span>
      </template>
    </el-tree>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { systemMenusApi } from '@/modules/system/menusApi'
import type { SystemMenu } from '@/modules/system/types'

const tree = ref<SystemMenu[]>([])

async function fetchTree() {
  tree.value = await systemMenusApi.tree()
}
function openCreate() {
  ElMessage.info('打开新建菜单弹窗（占位）')
}
function openEdit(row: SystemMenu) {
  ElMessage.info(`编辑菜单 ${row.name}（占位）`)
}
async function remove(row: SystemMenu) {
  await ElMessageBox.confirm(`确认删除菜单：${row.name}？`, '提示')
  await systemMenusApi.remove(row.id)
  ElMessage.success('删除成功')
  fetchTree()
}

onMounted(fetchTree)
</script>

<style scoped>
.system-menus .toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
.menu-tree :deep(.el-tree-node__content) {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.muted { color: var(--el-text-color-secondary); }
.ops { display: inline-flex; gap: 8px; }
</style>








