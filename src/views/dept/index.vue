<template>
  <div class="dept-container">
    <!-- 顶部工具栏 -->
    <div class="toolbar">
      <div class="title">部门管理</div>
      <el-button type="primary" :icon="Plus" @click="openAddDialog"> 新增部门 </el-button>
    </div>

    <!-- 部门表格 -->
    <el-table v-loading="loading" :data="deptList" style="width: 100%" empty-text="暂无部门数据">
      <el-table-column label="序号" type="index" width="80" />
      <el-table-column label="部门名称" prop="name" min-width="150" show-overflow-tooltip />
      <el-table-column label="最后操作时间" prop="updateTime" width="180" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button size="small" text type="primary" @click="openEditDialog(row)">
            编辑
          </el-button>
          <el-button
            size="small"
            text
            type="danger"
            :loading="deletingId === row.id"
            @click="handleDelete(row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      align-center
      :close-on-click-modal="false"
      @closed="handleDialogClosed"
    >
      <el-form
        ref="deptFormRef"
        :model="deptForm"
        :rules="formRules"
        label-width="80px"
        @submit.prevent="handleSubmit"
      >
        <el-form-item label="部门名称" prop="name">
          <el-input
            v-model="deptForm.name"
            placeholder="请输入部门名称"
            maxlength="10"
            show-word-limit
            clearable
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="submitting" @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="handleSubmit"> 确定 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import service from '@/utils/request'

// ==================== 状态 ====================
const deptList = ref([])
const loading = ref(false)

// 弹窗相关
const dialogVisible = ref(false)
const dialogTitle = ref('新增部门')
const deptFormRef = ref(null)
const deptForm = ref({
  id: null,
  name: '',
})
const originalName = ref('') // 用于编辑时判断名称是否变化
const submitting = ref(false)

// 删除按钮 loading
const deletingId = ref(null)

// ==================== 表单校验规则 ====================
const formRules = {
  name: [
    { required: true, message: '部门名称不能为空', trigger: 'blur' },
    { min: 2, max: 10, message: '长度在 2 到 10 个字符', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        // 首尾空格校验
        if (value && value !== value.trim()) {
          callback(new Error('部门名称首尾不能包含空格'))
          return
        }
        callback()
      },
      trigger: 'blur',
    },
  ],
}

// ==================== 接口请求 ====================
const loadDeptList = async () => {
  loading.value = true
  try {
    const res = await service.get('/depts')
    if (res.data?.code === 1) {
      deptList.value = res.data.data ?? []
    } else {
      throw new Error(res.data?.message || '获取部门列表失败')
    }
  } catch (err) {
    ElMessage.error(err.message || '加载部门失败')
    deptList.value = [] // 出错时清空，避免显示旧数据
  } finally {
    loading.value = false
  }
}

// ==================== 新增部门 ====================
const openAddDialog = () => {
  dialogTitle.value = '新增部门'
  deptForm.value = { id: null, name: '' }
  originalName.value = ''
  dialogVisible.value = true
}

// ==================== 编辑部门 ====================
const openEditDialog = (row) => {
  dialogTitle.value = '编辑部门'
  deptForm.value = { id: row.id, name: row.name }
  originalName.value = row.name // 记录原始名称
  dialogVisible.value = true
}

// ==================== 弹窗关闭回调 ====================
const handleDialogClosed = () => {
  deptFormRef.value?.resetFields()
  deptForm.value = { id: null, name: '' }
  originalName.value = ''
}

// ==================== 提交（新增/编辑通用） ====================
const handleSubmit = async () => {
  // 防止重复提交
  if (submitting.value) return

  const valid = await deptFormRef.value.validate().catch(() => false)
  if (!valid) return

  // 编辑时名称未变化，直接关闭弹窗
  if (deptForm.value.id && deptForm.value.name === originalName.value) {
    dialogVisible.value = false
    ElMessage.info('名称未修改')
    return
  }

  // 去除首尾空格
  const submitData = {
    ...deptForm.value,
    name: deptForm.value.name.trim(),
  }

  submitting.value = true
  try {
    let res
    if (submitData.id) {
      // 编辑
      res = await service.put('/depts', submitData)
    } else {
      // 新增
      res = await service.post('/depts', { name: submitData.name })
    }

    if (res.data?.code === 1) {
      ElMessage.success(dialogTitle.value + '成功')
      dialogVisible.value = false
      await loadDeptList()
    } else {
      throw new Error(res.data?.message || '操作失败')
    }
  } catch (err) {
    ElMessage.error(err.message || '提交失败')
  } finally {
    submitting.value = false
  }
}

// ==================== 删除（带确认框） ====================
const handleDelete = async (row) => {
  // 防止重复点击
  if (deletingId.value) return

  try {
    await ElMessageBox.confirm(`确定要删除部门【${row.name}】吗？删除后不可恢复。`, '删除确认', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning',
      distinguishCancelAndClose: true, // 区分取消和关闭
    })
  } catch (action) {
    // action === 'cancel' 点击取消 / action === 'close' 点击 X
    if (action === 'cancel') {
      ElMessage.info('已取消删除')
    }
    return
  }

  // 确认删除
  deletingId.value = row.id
  try {
    const res = await service.delete(`/depts/${row.id}`)
    if (res.data?.code === 1) {
      ElMessage.success('删除成功')
      await loadDeptList()
    } else {
      throw new Error(res.data?.message || '删除失败')
    }
  } catch (err) {
    ElMessage.error(err.message || '删除失败')
  } finally {
    deletingId.value = null
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  loadDeptList()
})
</script>

<style scoped>
.dept-container {
  padding: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.toolbar .title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
