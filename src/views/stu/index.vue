<template>
  <div class="stu-page">
    <!-- 搜索区域 -->
    <div class="search-box">
      <el-form :model="queryParams" inline>
        <el-form-item label="学员姓名">
          <el-input v-model="queryParams.name" placeholder="请输入学员姓名" clearable />
        </el-form-item>
        <el-form-item label="学号">
          <el-input v-model="queryParams.stuNo" placeholder="请输入学号" clearable />
        </el-form-item>
        <el-form-item label="入学时间">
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
      <el-button type="primary" @click="openDialog">+ 新增学员</el-button>
      <el-button type="danger" :disabled="selectedIds.length === 0" @click="batchDelete">
        批量删除
      </el-button>
    </div>

    <!-- 学员表格 -->
    <div class="table-box">
      <el-table
        :data="stuList"
        border
        stripe
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="ID" prop="id" width="80" />
        <el-table-column label="学号" prop="stuNo" width="120" />
        <el-table-column label="姓名" prop="name" min-width="120" />
        <el-table-column label="性别" width="80">
          <template #default="{ row }">
            {{ row.gender === 1 ? '男' : row.gender === 2 ? '女' : '未知' }}
          </template>
        </el-table-column>
        <el-table-column label="年龄" prop="age" width="80" />
        <el-table-column label="班级" prop="clazzName" min-width="120" />
        <el-table-column label="分数" prop="score" width="80" />
        <el-table-column label="入学时间" prop="entryDate" width="150" />
        <el-table-column label="创建时间" prop="createTime" width="180" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDialog(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDeleteStu(row.id)">删除</el-button>
            <el-button type="warning" link @click="openViolationDialog(row)">违纪处理</el-button>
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
    <el-dialog v-model="dialogVisible" title="学员信息" width="500px">
      <el-form ref="formRef" :model="form" label-width="80px" class="stu-form">
        <el-form-item label="学号" prop="stuNo" required>
          <el-input v-model="form.stuNo" placeholder="请输入学号" />
        </el-form-item>
        <el-form-item label="姓名" prop="name" required>
          <el-input v-model="form.name" placeholder="请输入学员姓名" />
        </el-form-item>
        <el-form-item label="性别" required>
          <el-select v-model="form.gender" placeholder="请选择性别">
            <el-option label="男" value="1" />
            <el-option label="女" value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="年龄">
          <el-input
            v-model.number="form.age"
            placeholder="请输入年龄"
            type="number"
            min="0"
            max="100"
          />
        </el-form-item>
        <el-form-item label="班级ID" required>
          <el-input v-model.number="form.clazzId" placeholder="请输入班级ID" type="number" />
        </el-form-item>
        <el-form-item label="分数">
          <el-input
            v-model.number="form.score"
            placeholder="请输入分数"
            type="number"
            min="0"
            max="100"
          />
        </el-form-item>
        <el-form-item label="入学时间">
          <el-date-picker
            v-model="form.entryDate"
            type="date"
            placeholder="选择入学日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" rows="3" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 违纪处理弹窗 -->
    <el-dialog v-model="violationDialogVisible" title="违纪处理" width="400px">
      <el-form
        ref="violationFormRef"
        :model="violationForm"
        label-width="80px"
        class="violation-form"
      >
        <el-form-item label="学员姓名">
          <el-input v-model="violationForm.name" disabled />
        </el-form-item>
        <el-form-item label="学号">
          <el-input v-model="violationForm.stuNo" disabled />
        </el-form-item>
        <el-form-item label="扣分" prop="score" required>
          <el-input
            v-model.number="violationForm.score"
            placeholder="请输入扣分数值"
            type="number"
            min="1"
            max="100"
          />
          <div class="tip">违纪扣分将直接从总分中扣除</div>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="violationDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleViolation">确认处理</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getStuList, deleteStu, addStu, getStuById, update, updateViolation } from '@/api/student'

// 加载状态
const loading = ref(false)
// 学员列表
const stuList = ref([])
// 分页总数
const total = ref(0)
// 选中的ID数组
const selectedIds = ref([])
// 新增/编辑弹窗显示状态
const dialogVisible = ref(false)
// 违纪处理弹窗显示状态
const violationDialogVisible = ref(false)
// 表单ref
const formRef = ref(null)
const violationFormRef = ref(null)
// 是否编辑状态
const isEdit = ref(false)
// 当前违纪处理的学员ID
const currentViolationId = ref(null)

// 查询参数
const queryParams = reactive({
  name: '',
  stuNo: '',
  begin: '',
  end: '',
  page: 1,
  pageSize: 10,
})

// 新增/编辑表单数据
const form = reactive({
  id: null,
  stuNo: '',
  name: '',
  gender: 1,
  age: 0,
  clazzId: 0,
  score: 0,
  entryDate: '',
  remark: '',
})

// 违纪处理表单数据
const violationForm = reactive({
  name: '',
  stuNo: '',
  score: 0,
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
// 获取学员列表
const getList = async () => {
  loading.value = true
  try {
    const res = await getStuList(queryParams)
    if (res.code === 1) {
      stuList.value = res.data.rows
      total.value = res.data.total
    }
  } catch {
    ElMessage.error('获取学员列表失败')
  } finally {
    loading.value = false
  }
}

// 重置查询条件
const resetQuery = () => {
  queryParams.name = ''
  queryParams.stuNo = ''
  queryParams.begin = ''
  queryParams.end = ''
  queryParams.page = 1
  getList()
}

// ============== 新增/编辑弹窗操作 ==============
// 打开新增/编辑弹窗
const openDialog = async (row) => {
  // 重置表单
  form.id = null
  form.stuNo = ''
  form.name = ''
  form.gender = 1
  form.age = 0
  form.clazzId = 0
  form.score = 0
  form.entryDate = ''
  form.remark = ''
  isEdit.value = false

  if (row) {
    // 编辑
    isEdit.value = true
    const res = await getStuById(row.id)
    if (res.code === 1) {
      Object.assign(form, res.data)
    }
  }
  dialogVisible.value = true
}

// 提交表单（新增/修改）
const submitForm = async () => {
  if (!form.stuNo || !form.name || !form.clazzId) {
    ElMessage.warning('学号、姓名和班级ID为必填项')
    return
  }

  try {
    if (isEdit.value) {
      await update(form)
      ElMessage.success('修改成功')
    } else {
      await addStu(form)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    getList()
  } catch {
    ElMessage.error('保存失败')
  }
}

// ============== 违纪处理弹窗操作 ==============
// 打开违纪处理弹窗
const openViolationDialog = (row) => {
  currentViolationId.value = row.id
  violationForm.name = row.name
  violationForm.stuNo = row.stuNo
  violationForm.score = 0
  violationDialogVisible.value = true
}

// 处理违纪
const handleViolation = async () => {
  if (!violationForm.score || violationForm.score <= 0) {
    ElMessage.warning('请输入有效的扣分数值')
    return
  }

  try {
    await updateViolation(currentViolationId.value, violationForm.score)
    ElMessage.success('违纪处理成功')
    violationDialogVisible.value = false
    getList()
  } catch {
    ElMessage.error('处理失败')
  }
}

// ============== 删除操作 ==============
// 删除单个学员
const handleDeleteStu = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除该学员吗？', '提示', {
      type: 'warning',
    })
    await deleteStu(id)
    ElMessage.success('删除成功')
    getList()
  } catch {
    ElMessage.info('已取消删除')
  }
}

// 批量删除学员
const batchDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除选中的学员吗？', '提示', {
      type: 'warning',
    })
    // 循环删除选中的学员
    for (const id of selectedIds.value) {
      await deleteStu(id)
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
.stu-page {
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

.stu-form,
.violation-form {
  padding: 10px 0;
}

.dialog-footer {
  text-align: right;
}

.tip {
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}
</style>
