<template>
  <div class="role-management-page">
    <div class="page-header">
      <h2>角色权限管理</h2>
      <el-divider />
    </div>

    <!-- 角色总览列表 -->
    <div class="section-box">
      <div class="section-header">
        <h3>系统角色列表</h3>
        <el-button type="primary" @click="loadSystemRoleList">
          <el-icon><Refresh /></el-icon>
          刷新角色
        </el-button>
      </div>
      <el-table :data="systemRoleList" border stripe style="width: 600px">
        <el-table-column prop="id" label="角色ID" align="center" />
        <el-table-column prop="roleCode" label="角色编码" align="center" />
        <el-table-column prop="roleName" label="角色名称" align="center" />
      </el-table>
    </div>

    <el-divider />

    <!-- 用户角色查询 & 分配 -->
    <div class="section-box">
      <div class="section-header">
        <h3>用户角色权限管理</h3>
      </div>

      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form" label-width="80px">
        <el-form-item label="用户ID" prop="userId">
          <el-input
            v-model.number="searchForm.userId"
            placeholder="请输入用户ID"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="用户类型" prop="userType">
          <el-select
            v-model="searchForm.userType"
            placeholder="请选择用户类型"
            style="width: 160px"
          >
            <el-option label="员工" value="emp" />
            <el-option label="学生" value="stu" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearchUserRole">
            <el-icon><Search /></el-icon>
            查询权限
          </el-button>
          <el-button @click="handleResetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 用户权限表格 -->
      <el-table :data="userRoleList" border stripe style="width: 100%; margin-top: 10px">
        <el-table-column prop="userId" label="用户ID" align="center" />
        <el-table-column prop="userType" label="用户类型" align="center" />
        <el-table-column prop="roleCode" label="绑定角色" align="center" />
        <el-table-column label="拥有权限" min-width="300">
          <template #default="{ row }">
            <el-tag v-for="perm in row.permissions" :key="perm" size="small" style="margin: 2px">
              {{ perm }}
            </el-tag>
            <span v-if="!row.permissions || row.permissions.length === 0">无权限</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="260">
          <template #default="{ row }">
            <el-button type="success" size="small" @click="openAssignDialog(row)">
              分配角色
            </el-button>
            <el-button type="primary" size="small" @click="openEditDialog(row)"> 编辑 </el-button>
            <el-button type="danger" size="small" @click="handleDeleteRole(row)">
              删除角色
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空数据提示 -->
      <div v-if="userRoleList.length === 0 && searchCompleted" class="empty-tip">
        暂无该用户的角色权限数据
      </div>
    </div>

    <!-- 分配角色弹窗 -->
    <el-dialog v-model="assignDialog.visible" title="分配用户角色" width="450px" append-to-body>
      <el-form :model="assignDialog.form" label-width="80px">
        <el-form-item label="用户ID">
          <span>{{ assignDialog.form.userId }}</span>
        </el-form-item>
        <el-form-item label="用户类型">
          <span>{{ assignDialog.form.userType === 'emp' ? '员工' : '学生' }}</span>
        </el-form-item>
        <el-form-item label="选择角色" prop="roleCode">
          <el-select
            v-model="assignDialog.form.roleCode"
            placeholder="请选择要分配的角色"
            style="width: 100%"
          >
            <el-option
              v-for="role in systemRoleList"
              :key="role.id"
              :label="`${role.roleName}（${role.roleCode}）`"
              :value="role.roleCode"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmAssignRole">确认分配</el-button>
      </template>
    </el-dialog>

    <!-- 编辑弹窗（可扩展） -->
    <el-dialog v-model="editDialog.visible" title="编辑用户角色" width="450px" append-to-body>
      <el-form :model="editDialog.form" label-width="80px">
        <el-form-item label="用户ID">
          <span>{{ editDialog.form.userId }}</span>
        </el-form-item>
        <el-form-item label="当前角色">
          <el-tag type="success">{{ editDialog.form.roleCode }}</el-tag>
        </el-form-item>
        <el-form-item label="重新分配">
          <el-select v-model="editDialog.form.newRoleCode" style="width: 100%">
            <el-option
              v-for="role in systemRoleList"
              :key="role.id"
              :label="role.roleName"
              :value="role.roleCode"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmEditRole">确认编辑</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Search } from '@element-plus/icons-vue'
import { getRoleList, assignRole, getUserRole } from '@/api/role'

// 系统角色列表
const systemRoleList = ref([])
// 查询完成标识
const searchCompleted = ref(false)

// 搜索表单
const searchForm = reactive({
  userId: '',
  userType: 'emp',
})

// 用户角色列表
const userRoleList = ref([])

// 分配角色弹窗
const assignDialog = reactive({
  visible: false,
  form: {
    userId: '',
    userType: '',
    roleCode: '',
  },
})

// 编辑角色弹窗
const editDialog = reactive({
  visible: false,
  form: {
    userId: '',
    userType: '',
    roleCode: '',
    newRoleCode: '',
  },
})

// ============== 核心方法 ==============
// 1. 加载系统角色列表
const loadSystemRoleList = async () => {
  try {
    const res = await getRoleList()
    systemRoleList.value = res.data || []
  } catch (err) {
    ElMessage.error('加载系统角色失败')
    console.error(err)
  }
}

// 2. 查询用户角色权限
const handleSearchUserRole = async () => {
  if (!searchForm.userId) {
    ElMessage.warning('请输入用户ID')
    return
  }
  searchCompleted.value = true
  try {
    const res = await getUserRole(searchForm.userType, searchForm.userId)
    userRoleList.value = res.data ? [res.data] : []
    ElMessage.success('查询成功')
  } catch (err) {
    userRoleList.value = []
    ElMessage.error('查询用户权限失败')
    console.error(err)
  }
}

// 3. 重置搜索
const handleResetSearch = () => {
  searchForm.userId = ''
  searchForm.userType = 'emp'
  userRoleList.value = []
  searchCompleted.value = false
}

// 4. 打开分配角色弹窗
const openAssignDialog = (row) => {
  assignDialog.form = {
    userId: row.userId,
    userType: row.userType,
    roleCode: '',
  }
  assignDialog.visible = true
}

// 5. 确认分配角色
const confirmAssignRole = async () => {
  if (!assignDialog.form.roleCode) {
    ElMessage.warning('请选择要分配的角色')
    return
  }
  try {
    await assignRole({
      userType: assignDialog.form.userType,
      userId: assignDialog.form.userId,
      roleCodes: [assignDialog.form.roleCode],
      operateType: 'set',
    })
    ElMessage.success('角色分配成功！')
    assignDialog.visible = false
    // 分配后自动刷新
    handleSearchUserRole()
  } catch (err) {
    ElMessage.error('角色分配失败')
    console.error(err)
  }
}

// 6. 打开编辑弹窗
const openEditDialog = (row) => {
  editDialog.form = {
    userId: row.userId,
    userType: row.userType,
    roleCode: row.roleCode,
    newRoleCode: row.roleCode,
  }
  editDialog.visible = true
}

// 7. 确认编辑角色
const confirmEditRole = async () => {
  try {
    await assignRole({
      userType: editDialog.form.userType,
      userId: editDialog.form.userId,
      roleCodes: [editDialog.form.newRoleCode],
      operateType: 'set',
    })
    ElMessage.success('角色编辑成功')
    editDialog.visible = false
    handleSearchUserRole()
  } catch {
    ElMessage.error('编辑失败')
  }
}

// 8. 删除用户角色
const handleDeleteRole = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该用户的角色吗？删除后将失去所有权限！', '警告', {
      type: 'warning',
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
    })
    // 调用清空角色接口（set空数组）
    await assignRole({
      userType: row.userType,
      userId: row.userId,
      roleCodes: [],
      operateType: 'set',
    })
    ElMessage.success('删除成功')
    handleSearchUserRole()
  } catch {
    ElMessage.info('已取消删除')
  }
}

// 页面加载时初始化
onMounted(() => {
  loadSystemRoleList()
})
</script>

<style scoped>
.role-management-page {
  padding: 20px 30px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header h2 {
  margin: 0;
  font-size: 22px;
  color: #1f2937;
}

.section-box {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.section-header h3 {
  margin: 0;
  font-size: 16px;
  color: #374151;
}

.search-form {
  padding: 10px 0;
  background: #fafafa;
  padding: 15px;
  border-radius: 6px;
  margin-bottom: 10px;
}

.empty-tip {
  text-align: center;
  padding: 40px 0;
  color: #9ca3af;
  font-size: 14px;
}

:deep(.el-table) {
  --el-table-header-text-color: #374151;
  --el-table-row-hover-bg-color: #f9fafb;
}
</style>
