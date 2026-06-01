<template>
  <div class="report-page">
    <el-row :gutter="20">
      <el-col :span="12" class="mb-4">
        <emp-gender-chart />
      </el-col>
      <el-col :span="12" class="mb-4">
        <emp-job-chart />
      </el-col>
      <el-col :span="12">
        <student-count-chart />
      </el-col>
      <el-col :span="12">
        <student-degree-chart />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import empGenderChart from './empGenderData.vue'
import empJobChart from './empJobData.vue'
import studentCountChart from './studentCountData.vue'
import studentDegreeChart from './studentDegreeData.vue'
</script>

<style scoped>
.report-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}
.mb-4 {
  margin-bottom: 20px;
}
</style>
