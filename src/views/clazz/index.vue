<template>
  <div class="clazz-page">
    <!-- 搜索区域 -->
    <div class="search-box">
      <el-form :model="queryParams" inline>
        <el-form-item label="班级名称">
          <el-input v-model="queryParams.name" placeholder="请输入班级名称" clearable />
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="queryParams.begin"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
          />
          <span class="line">—</span>
          <el-date-picker
            v-model="queryParams.end"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getList">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作按钮 -->
    <div class="operate-box">
      <el-button type="primary" @click="openDialog">+ 新增班级</el-button>
      <el-button type="danger" :disabled="selectedIds.length === 0" @click="batchDelete">
        批量删除
      </el-button>
    </div>

    <!-- 班级表格 -->
    <div class="table-box">
      <el-table
        :data="clazzList"
        border
        stripe
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="ID" prop="id" width="80" />
        <el-table-column label="班级名称" prop="name" min-width="150" />
        <el-table-column label="班级描述" prop="desc" min-width="200" />
        <el-table-column label="创建时间" prop="createTime" width="180" />
        <el-table-column label="更新时间" prop="updateTime" width="180" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDialog(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDeleteClazz(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-box">
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[10, 20, 30]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="getList"
        @current-change="getList"
      />
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" title="班级信息" width="500px">
      <el-form ref="formRef" :model="form" label-width="80px" class="clazz-form">
        <el-form-item label="班级名称" prop="name" required>
          <el-input v-model="form.name" placeholder="请输入班级名称" />
        </el-form-item>
        <el-form-item label="班级描述">
          <el-input v-model="form.desc" type="textarea" rows="3" placeholder="请输入班级描述" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getClazzList, deleteClazz, addClazz, getClazzById, update } from '@/api/clazz'

// 加载状态
const loading = ref(false)
// 班级列表
const clazzList = ref([])
// 分页总数
const total = ref(0)
// 选中的ID数组
const selectedIds = ref([])
// 弹窗显示状态
const dialogVisible = ref(false)
// 表单ref
const formRef = ref(null)
// 是否编辑状态
const isEdit = ref(false)

// 查询参数
const queryParams = reactive({
  name: '',
  begin: '',
  end: '',
  page: 1,
  pageSize: 10,
})

// 表单数据
const form = reactive({
  id: null,
  name: '',
  desc: '',
})

// ============== 核心：监听时间变化自动查询 ==============
watch(
  () => [queryParams.begin, queryParams.end],
  () => {
    if (
      queryParams.begin &&
      queryParams.end &&
      new Date(queryParams.begin) > new Date(queryParams.end)
    ) {
      ElMessage.warning('开始日期不能大于结束日期')
      queryParams.end = ''
      return
    }
    getList()
  },
)

// ============== 数据请求 ==============
// 获取班级列表
const getList = async () => {
  loading.value = true
  try {
    const res = await getClazzList(queryParams)
    if (res.code === 1) {
      clazzList.value = res.data.rows
      total.value = res.data.total
    }
  } catch {
    ElMessage.error('获取班级列表失败')
  } finally {
    loading.value = false
  }
}

// 重置查询条件
const resetQuery = () => {
  queryParams.name = ''
  queryParams.begin = ''
  queryParams.end = ''
  queryParams.page = 1
  getList()
}

// ============== 弹窗操作 ==============
// 打开新增/编辑弹窗
const openDialog = async (row) => {
  // 重置表单
  form.id = null
  form.name = ''
  form.desc = ''
  isEdit.value = false

  if (row) {
    // 编辑
    isEdit.value = true
    const res = await getClazzById(row.id)
    if (res.code === 1) {
      Object.assign(form, res.data)
    }
  }
  dialogVisible.value = true
}

// 提交表单（新增/修改）
const submitForm = async () => {
  if (!form.name) {
    ElMessage.warning('请输入班级名称')
    return
  }

  try {
    if (isEdit.value) {
      await update(form)
      ElMessage.success('修改成功')
    } else {
      await addClazz(form)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    getList()
  } catch {
    ElMessage.error('保存失败')
  }
}

// ============== 删除操作 ==============
// 删除单个班级
const handleDeleteClazz = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除该班级吗？', '提示', {
      type: 'warning',
    })
    await deleteClazz(id)
    ElMessage.success('删除成功')
    getList()
  } catch {
    ElMessage.info('已取消删除')
  }
}

// 批量删除班级
const batchDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除选中的班级吗？', '提示', {
      type: 'warning',
    })
    // 循环删除选中的班级
    for (const id of selectedIds.value) {
      await deleteClazz(id)
    }
    ElMessage.success('批量删除成功')
    selectedIds.value = []
    getList()
  } catch {
    ElMessage.info('已取消删除')
  }
}

// 表格多选事件
const handleSelectionChange = (val) => {
  selectedIds.value = val.map((item) => item.id)
}

// 初始化加载
onMounted(() => {
  getList()
})
</script>

<style scoped>
.clazz-page {
  padding: 20px;
}

.search-box {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.line {
  margin: 0 8px;
  color: #666;
}

.operate-box {
  margin-bottom: 16px;
}

.table-box {
  margin-bottom: 16px;
}

.pagination-box {
  display: flex;
  justify-content: flex-end;
}

.clazz-form {
  padding: 10px 0;
}

.dialog-footer {
  text-align: right;
}
</style>
