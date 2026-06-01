<template>
  <div class="emp-page">
    <!-- 1. 搜索栏 -->
    <div class="search-bar">
      <el-form :model="queryParams" inline>
        <el-form-item label="姓名">
          <el-input
            v-model="queryParams.name"
            placeholder="请输入员工姓名"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="性别">
          <el-select
            v-model="queryParams.gender"
            placeholder="请选择"
            clearable
            style="width: 120px"
          >
            <el-option label="男" :value="1" />
            <el-option label="女" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="入职时间">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            :disabled-date="disabledDate"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleQuery">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">清空</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 2. 操作按钮区 -->
    <div class="action-bar">
      <el-button type="primary" :icon="Plus" @click="handleAdd"> 新增员工 </el-button>
      <el-button
        type="danger"
        :icon="Delete"
        :disabled="selectedIds.length === 0"
        @click="handleBatchDelete"
      >
        批量删除 {{ selectedIds.length > 0 ? `(${selectedIds.length})` : '' }}
      </el-button>
    </div>

    <!-- 3. 员工表格 -->
    <div class="table-wrap">
      <el-table
        ref="tableRef"
        :data="empList"
        border
        stripe
        @selection-change="handleSelectionChange"
        v-loading="loading"
        empty-text="暂无员工数据"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="姓名" prop="name" min-width="100" show-overflow-tooltip />
        <el-table-column label="性别" prop="gender" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.gender === 1 ? 'primary' : 'danger'" effect="plain" size="small">
              {{ row.gender === 1 ? '男' : '女' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="头像" prop="image" width="80" align="center">
          <template #default="{ row }">
            <el-avatar :src="row.image" :size="40" shape="square">
              <!-- ✅ 图片加载失败时显示姓名首字 -->
              {{ row.name?.[0] || '用' }}
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column label="所属部门" prop="deptName" min-width="120" show-overflow-tooltip />
        <el-table-column label="职位" prop="job" min-width="120">
          <template #default="{ row }">
            <el-tag effect="light" size="small">
              {{ jobMap[row.job] || '未知' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="入职日期" prop="entryDate" width="120" sortable />
        <el-table-column label="最后操作时间" prop="updateTime" width="180" sortable />
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link :icon="Delete" @click="handleDelete(row.id)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 4. 分页 -->
    <div class="pagination-wrap">
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="handlePageChange"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 5. 新增/编辑员工弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="750px"
      :close-on-click-modal="false"
      @closed="handleDialogClose"
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px" class="emp-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input
                v-model="form.username"
                placeholder="请输入员工用户名"
                maxlength="20"
                show-word-limit
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input
                v-model="form.name"
                placeholder="请输入员工姓名"
                maxlength="10"
                show-word-limit
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-select v-model="form.gender" placeholder="请选择" style="width: 100%">
                <el-option label="男" :value="1" />
                <el-option label="女" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input
                v-model="form.phone"
                placeholder="请输入手机号"
                maxlength="11"
                show-word-limit
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="职位" prop="job">
              <el-select v-model="form.job" placeholder="请选择职位" style="width: 100%" clearable>
                <el-option
                  v-for="(label, value) in jobMap"
                  :key="value"
                  :label="label"
                  :value="Number(value)"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="薪资" prop="salary">
              <el-input-number
                v-model="form.salary"
                :min="0"
                :max="999999"
                :precision="2"
                :step="1000"
                placeholder="请输入薪资"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属部门" prop="deptId">
              <el-select
                v-model="form.deptId"
                placeholder="请选择部门"
                style="width: 100%"
                clearable
              >
                <el-option label="学工部" :value="1" />
                <el-option label="教研部" :value="2" />
                <el-option label="行政部" :value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入职日期" prop="entryDate">
              <el-date-picker
                v-model="form.entryDate"
                type="date"
                placeholder="请选择入职日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 头像上传 -->
        <el-form-item label="头像" prop="image">
          <div class="avatar-section">
            <el-upload
              class="avatar-uploader"
              action="/upload"
              method="post"
              name="file"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              :before-upload="beforeAvatarUpload"
              :on-error="handleAvatarError"
            >
              <img v-if="form.image" :src="form.image" class="avatar" />
              <div v-else class="avatar-placeholder">
                <el-icon :size="28"><Plus /></el-icon>
              </div>
            </el-upload>
            <div class="upload-tip">
              <p>支持 JPG/PNG 格式，大小不超过 2MB</p>
              <p>建议尺寸 200×200 或 300×300</p>
              <el-button v-if="form.image" type="danger" size="small" link @click="form.image = ''">
                删除头像
              </el-button>
            </div>
          </div>
        </el-form-item>

        <!-- 工作经历 -->
        <el-form-item label="工作经历">
          <div class="exp-wrap">
            <div v-for="(exp, index) in form.workExperiences" :key="index" class="exp-item">
              <div class="exp-header">
                <span class="exp-title">经历 {{ index + 1 }}</span>
                <el-button type="danger" size="small" link @click="removeExp(index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
              <div class="exp-content">
                <el-date-picker
                  v-model="exp.beginDate"
                  type="date"
                  placeholder="开始日期"
                  value-format="YYYY-MM-DD"
                  style="width: 45%"
                />
                <span class="date-sep">至</span>
                <el-date-picker
                  v-model="exp.endDate"
                  type="date"
                  placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                  style="width: 45%"
                />
                <el-input
                  v-model="exp.company"
                  placeholder="公司名称"
                  clearable
                  style="width: 45%"
                />
                <el-input v-model="exp.position" placeholder="职位" clearable style="width: 45%" />
              </div>
            </div>
            <el-button
              type="primary"
              :icon="Plus"
              plain
              size="small"
              @click="addExp"
              :disabled="form.workExperiences.length >= 5"
            >
              添加工作经历 ({{ form.workExperiences.length }}/5)
            </el-button>
            <div v-if="form.workExperiences.length === 0" class="empty-tip">暂无工作经历</div>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false" :disabled="saving">取消</el-button>
          <el-button type="primary" @click="handleSave" :loading="saving">
            {{ saving ? '保存中...' : '保存' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, Edit, Search, Refresh } from '@element-plus/icons-vue'
import { getEmpList, deleteEmpById, addEmp, update, getEmpById } from '@/api/emp'

// 职位映射
const jobMap = {
  1: '班主任',
  2: '讲师',
  3: '学工主管',
  4: '教研主管',
  5: '咨询师',
}

// ==================== 状态管理 ====================
const loading = ref(false)
const saving = ref(false)
const empList = ref([])
const total = ref(0)
const selectedIds = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const tableRef = ref(null)

// 日期范围选择
const dateRange = ref([])

// 查询参数
const queryParams = reactive({
  name: '',
  gender: '',
  begin: '',
  end: '',
  page: 1,
  pageSize: 10,
})

// 表单数据
const form = reactive({
  id: null,
  username: '',
  name: '',
  gender: null,
  phone: '',
  job: null,
  salary: null,
  deptId: null,
  entryDate: '',
  image: '',
  workExperiences: [],
})

// ==================== 计算属性 ====================
const dialogTitle = computed(() => (isEdit.value ? '编辑员工' : '新增员工'))

// 表单验证规则
const formRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 10, message: '长度在 2 到 10 个字符', trigger: 'blur' },
  ],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
}

// ==================== 监听器 ====================
// 监听日期范围变化
watch(dateRange, (val) => {
  if (val && val.length === 2) {
    queryParams.begin = val[0]
    queryParams.end = val[1]
  } else {
    queryParams.begin = ''
    queryParams.end = ''
  }
  handleQuery()
})

// ==================== 方法 ====================
// 禁用未来日期
const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

// 获取员工列表
const handleQuery = async () => {
  loading.value = true
  try {
    const res = await getEmpList({
      name: queryParams.name,
      gender: queryParams.gender,
      begin: queryParams.begin,
      end: queryParams.end,
      page: queryParams.page,
      pageSize: queryParams.pageSize,
    })
    if (res.code === 1) {
      empList.value = res.data.rows || []
      total.value = res.data.total || 0
    } else {
      throw new Error(res.message || '获取列表失败')
    }
  } catch (err) {
    ElMessage.error(err.message || '获取员工列表失败')
    empList.value = []
  } finally {
    loading.value = false
  }
}

// 重置查询
const handleReset = () => {
  queryParams.name = ''
  queryParams.gender = ''
  dateRange.value = []
  queryParams.begin = ''
  queryParams.end = ''
  queryParams.page = 1
  handleQuery()
}

// 分页变化
const handlePageChange = () => {
  handleQuery()
}

// 多选变化
const handleSelectionChange = (val) => {
  selectedIds.value = val.map((item) => item.id)
}

// 新增员工
const handleAdd = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

// 编辑员工
const handleEdit = async (row) => {
  isEdit.value = true
  dialogVisible.value = true

  try {
    const res = await getEmpById(row.id)
    if (res.code === 1) {
      Object.assign(form, {
        ...res.data,
        workExperiences: res.data.workExperiences || [],
      })
    }
  } catch {
    ElMessage.error('获取员工信息失败')
    dialogVisible.value = false
  }
}

// 删除单个员工
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除该员工吗？删除后不可恢复。', '删除确认', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning',
      distinguishCancelAndClose: true,
    })

    const res = await deleteEmpById({ ids: [id] })
    if (res.code === 1) {
      ElMessage.success('删除成功')
      handleQuery()
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 批量删除
const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) return

  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedIds.value.length} 名员工吗？删除后不可恢复。`,
      '批量删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        distinguishCancelAndClose: true,
      },
    )

    const res = await deleteEmpById({ ids: selectedIds.value })
    if (res.code === 1) {
      ElMessage.success(`成功删除 ${selectedIds.value.length} 名员工`)
      selectedIds.value = []
      handleQuery()
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

// 保存员工
const handleSave = async () => {
  // 表单验证
  try {
    await formRef.value.validate()
  } catch {
    ElMessage.warning('请完善表单信息')
    return
  }

  saving.value = true
  try {
    let res
    if (isEdit.value) {
      res = await update(form)
    } else {
      res = await addEmp(form)
    }

    if (res.code === 1) {
      ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
      dialogVisible.value = false
      handleQuery()
    } else {
      throw new Error(res.message || '保存失败')
    }
  } catch (err) {
    ElMessage.error(err.message || '保存失败')
  } finally {
    saving.value = false
  }
}

// 头像上传成功
const handleAvatarSuccess = (response) => {
  // response 就是后端返回的数据
  if (response.code === 1) {
    form.image = response.data // 把后端返回的图片URL赋值给表单
    ElMessage.success('头像上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

// 头像上传失败
const handleAvatarError = () => {
  ElMessage.error('头像上传失败')
}

// 头像上传前校验
const beforeAvatarUpload = (file) => {
  const isImage = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传 JPG/PNG/WebP 格式的图片')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB')
    return false
  }
  return true
}

// 添加工作经历
const addExp = () => {
  if (form.workExperiences.length >= 5) {
    ElMessage.warning('最多添加5条工作经历')
    return
  }
  form.workExperiences.push({
    beginDate: '',
    endDate: '',
    company: '',
    position: '',
  })
}

// 删除工作经历
const removeExp = (index) => {
  form.workExperiences.splice(index, 1)
}

// 重置表单
const resetForm = () => {
  form.id = null
  form.username = ''
  form.name = ''
  form.gender = null
  form.phone = ''
  form.job = null
  form.salary = null
  form.deptId = null
  form.entryDate = ''
  form.image = ''
  form.workExperiences = []

  // 清除表单验证
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

// 弹窗关闭
const handleDialogClose = () => {
  resetForm()
}

// ==================== 生命周期 ====================
onMounted(() => {
  handleQuery()
})
</script>

<style scoped>
.emp-page {
  padding: 20px;
}

/* 搜索栏 */
.search-bar {
  background: #f8f9fb;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 16px;
  border: 1px solid #eef0f4;
}

.search-bar :deep(.el-form-item) {
  margin-bottom: 0;
}

/* 操作按钮区 */
.action-bar {
  margin-bottom: 16px;
  display: flex;
  gap: 12px;
}

/* 表格 */
.table-wrap {
  margin-bottom: 16px;
  border-radius: 8px;
  overflow: hidden;
}

.table-wrap :deep(.el-table) {
  border-radius: 8px;
}

.table-wrap :deep(.el-table th) {
  background: #fafbfc;
  font-weight: 600;
}

/* 分页 */
.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0;
}

/* 员工表单 */
.emp-form {
  padding: 10px 0;
}

.emp-form :deep(.el-form-item) {
  margin-bottom: 20px;
}

/* 头像上传区域 */
.avatar-section {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.avatar-uploader :deep(.el-upload) {
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
}

.avatar-uploader :deep(.el-upload:hover) {
  border-color: #409eff;
}

.avatar {
  width: 120px;
  height: 120px;
  display: block;
  object-fit: cover;
  border-radius: 8px;
}

.avatar-placeholder {
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  color: #8c939d;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  line-height: 2;
}

.upload-tip p {
  margin: 0;
}

/* 工作经历 */
.exp-wrap {
  width: 100%;
}

.exp-item {
  background: #f8f9fb;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 12px;
  border: 1px solid #eef0f4;
}

.exp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.exp-title {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
}

.exp-content {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.date-sep {
  display: flex;
  align-items: center;
  color: #909399;
  font-size: 13px;
}

.empty-tip {
  text-align: center;
  padding: 20px;
  color: #c0c4cc;
  font-size: 13px;
}

/* 弹窗底部 */
.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 12px;
}

/* 响应式 */
@media (max-width: 768px) {
  .search-bar :deep(.el-form) {
    display: flex;
    flex-direction: column;
  }

  .emp-form :deep(.el-col) {
    margin-bottom: 0;
  }

  .avatar-section {
    flex-direction: column;
  }
}
</style>
