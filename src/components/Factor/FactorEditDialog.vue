<template>
  <el-dialog
    v-model="dialogVisible"
    :title="factor ? '编辑因子' : '创建因子'"
    width="700px"
    :before-close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
      <el-form-item label="因子名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入因子名称" :disabled="!!factor" />
      </el-form-item>

      <el-form-item label="描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="请输入因子描述"
        />
      </el-form-item>

      <el-form-item label="分类" prop="category">
        <el-input v-model="form.category" placeholder="请输入分类" />
      </el-form-item>

      <el-form-item label="版本" prop="version">
        <el-input v-model="form.version" placeholder="请输入版本号，如：1.0.0" />
      </el-form-item>

      <el-form-item label="作者" prop="author">
        <el-input v-model="form.author" placeholder="请输入作者" />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio label="active">激活</el-radio>
          <el-radio label="draft">草稿</el-radio>
          <el-radio label="inactive">停用</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, reactive } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { Factor } from '@/modules/factor'

interface Props {
  visible: boolean
  factor: Partial<Factor> | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'save', factor: Partial<Factor>): void
}>()

const dialogVisible = ref(props.visible)
const formRef = ref<FormInstance>()

const form = reactive<Partial<Factor>>({
  name: '',
  description: '',
  category: '',
  version: '1.0.0',
  author: '',
  status: 'draft',
  parameters: []
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入因子名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入因子描述', trigger: 'blur' }],
  category: [{ required: true, message: '请输入分类', trigger: 'blur' }]
}

// 监听props变化，初始化表单
watch(() => props.visible, (val) => {
  dialogVisible.value = val
  if (val && props.factor) {
    Object.assign(form, props.factor)
  } else if (val) {
    // 重置表单
    Object.assign(form, {
      name: '',
      description: '',
      category: '',
      version: '1.0.0',
      author: '',
      status: 'draft',
      parameters: []
    })
  }
})

watch(dialogVisible, (val) => {
  emit('update:visible', val)
})

const handleClose = () => {
  dialogVisible.value = false
}

const handleSave = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    emit('save', { ...form })
    dialogVisible.value = false
  } catch {
    // 表单验证失败
  }
}
</script>

<style scoped>
/* 样式已包含在全局样式中 */
</style>


