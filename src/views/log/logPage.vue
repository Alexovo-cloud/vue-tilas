<template>
  <div class="log-page">
    <!-- 搜索区域 -->
    <div class="search-box">
      <el-form :model="queryParams" inline>
        <el-form-item label="操作内容">
          <el-input v-model="queryParams.content" placeholder="请输入操作内容" clearable />
        </el-form-item>
        <el-form-item label="操作人">
          <el-input v-model="queryParams.operateUser" placeholder="请输入操作人" clearable />
        </el-form-item>
        <el-form-item label="操作时间">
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

    <!-- 日志表格 -->
    <div class="table-box">
      <el-table :data="logList" border stripe v-loading="loading">
        <el-table-column label="ID" prop="id" width="80" />
        <el-table-column label="操作人" prop="operateUser" width="120" />
        <el-table-column label="操作时间" prop="operateTime" width="180" />
        <el-table-column label="操作内容" prop="content" min-width="200" />
        <el-table-column label="IP地址" prop="ip" width="120" />
        <el-table-column label="操作状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '成功' : '失败' }}
            </el-tag>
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
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getLogList } from '@/api/log'

// 加载状态
const loading = ref(false)
// 日志列表
const logList = ref([])
// 分页总数
const total = ref(0)

// 查询参数
const queryParams = reactive({
  content: '',
  operateUser: '',
  begin: '',
  end: '',
  page: 1,
  pageSize: 10,
})

// 监听时间变化自动查询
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

// 获取日志列表
const getList = async () => {
  loading.value = true
  try {
    const res = await getLogList(queryParams)
    if (res.code === 1) {
      logList.value = res.data.rows
      total.value = res.data.total
    }
  } catch {
    ElMessage.error('获取日志列表失败')
  } finally {
    loading.value = false
  }
}

// 重置查询条件
const resetQuery = () => {
  queryParams.content = ''
  queryParams.operateUser = ''
  queryParams.begin = ''
  queryParams.end = ''
  queryParams.page = 1
  getList()
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.log-page {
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

.table-box {
  margin-bottom: 16px;
}

.pagination-box {
  display: flex;
  justify-content: flex-end;
}
</style>
