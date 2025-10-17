<template>
  <el-drawer
    v-model="localShowMonitor"
    title="价格监控"
    direction="rtl"
    size="40%"
  >
    <div class="monitor-content">
      <el-alert
        title="价格监控功能"
        description="您可以在这里设置价格监控规则，当可转债价格达到设定条件时会收到提醒。"
        type="info"
        show-icon
        closable
        style="margin-bottom: 20px;"
      />
      
      <el-card class="monitor-card">
        <template #header>
          <div class="card-header">
            <span>监控列表</span>
            <el-button type="primary" size="small" @click="handleAddMonitor">
              <el-icon><Plus /></el-icon>
              添加监控
            </el-button>
          </div>
        </template>
        
        <el-table :data="monitorList" style="width: 100%">
          <el-table-column prop="symbol" label="转债代码" width="100" />
          <el-table-column prop="name" label="转债名称" min-width="120" />
          <el-table-column prop="condition" label="监控条件" min-width="150">
            <template #default="scope">
              <el-tag v-if="scope.row.condition === 'above'" type="danger">
                高于 {{ scope.row.price }} 元
              </el-tag>
              <el-tag v-else type="success">
                低于 {{ scope.row.price }} 元
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="80">
            <template #default="scope">
              <el-tag v-if="scope.row.status === 'active'" type="success">启用</el-tag>
              <el-tag v-else type="info">禁用</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="scope">
              <el-button size="small" type="primary" link @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-button size="small" type="danger" link @click="handleDelete(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div v-if="monitorList.length === 0" class="no-data">
          <el-empty description="暂无监控项目" />
        </div>
      </el-card>
    </div>
    
    <!-- 添加/编辑监控对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="editingMonitor ? '编辑监控' : '添加监控'"
      width="500px"
    >
      <el-form :model="monitorForm" label-width="100px">
        <el-form-item label="转债代码">
          <el-input v-model="monitorForm.symbol" placeholder="请输入转债代码" />
        </el-form-item>
        <el-form-item label="转债名称">
          <el-input v-model="monitorForm.name" placeholder="请输入转债名称" />
        </el-form-item>
        <el-form-item label="监控条件">
          <el-radio-group v-model="monitorForm.condition">
            <el-radio label="above">高于</el-radio>
            <el-radio label="below">低于</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="价格">
          <el-input-number
            v-model="monitorForm.price"
            :precision="3"
            :step="0.1"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch
            v-model="monitorForm.status"
            active-value="active"
            inactive-value="inactive"
            inline-prompt
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveMonitor">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { Plus } from '@element-plus/icons-vue'

const props = defineProps<{
  showMonitor?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:show-monitor', value: boolean): void
}>()

const localShowMonitor = ref(props.showMonitor || false)
const dialogVisible = ref(false)
const editingMonitor = ref<any>(null)

const monitorList = ref([
  // 示例数据
  {
    id: 1,
    symbol: '113001',
    name: '中行转债',
    condition: 'above',
    price: 120.5,
    status: 'active'
  }
])

const monitorForm = reactive({
  id: 0,
  symbol: '',
  name: '',
  condition: 'above',
  price: 0,
  status: 'active'
})

// 监听props变化
watch(() => props.showMonitor, (newVal) => {
  localShowMonitor.value = newVal || false
})

// 监听localShowMonitor变化
watch(localShowMonitor, (newVal) => {
  emit('update:show-monitor', newVal)
})

// 处理添加监控
const handleAddMonitor = () => {
  editingMonitor.value = null
  Object.assign(monitorForm, {
    id: 0,
    symbol: '',
    name: '',
    condition: 'above',
    price: 0,
    status: 'active'
  })
  dialogVisible.value = true
}

// 处理编辑
const handleEdit = (row: any) => {
  editingMonitor.value = row
  Object.assign(monitorForm, { ...row })
  dialogVisible.value = true
}

// 处理删除
const handleDelete = (row: any) => {
  monitorList.value = monitorList.value.filter(item => item.id !== row.id)
}

// 处理保存监控
const handleSaveMonitor = () => {
  if (editingMonitor.value) {
    // 编辑模式
    const index = monitorList.value.findIndex(item => item.id === editingMonitor.value.id)
    if (index !== -1) {
      monitorList.value[index] = { ...monitorForm }
    }
  } else {
    // 添加模式
    monitorForm.id = Date.now()
    monitorList.value.push({ ...monitorForm })
  }
  dialogVisible.value = false
}
</script>

<style scoped>
.monitor-content {
  height: 100%;
  padding: 20px;
}

.monitor-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.no-data {
  padding: 40px 0;
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>