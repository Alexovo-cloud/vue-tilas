<template>
  <div class="error-page">
    <h1>404</h1>
    <p>页面不存在</p>
    <GoHomeBtn />
  </div>
</template>

<script setup>
import GoHomeBtn from '@/components/GoHomeBtn.vue'
</script>

<style scoped>
.error-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: #e8e7e7;
}
h1 {
  font-size: 100px;
  color: #909399;
  margin-bottom: 20px;
}
p {
  font-size: 24px;
  color: #606266;
  margin-bottom: 30px;
}
</style>
