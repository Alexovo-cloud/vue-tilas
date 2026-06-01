<template>
  <div class="error-page">
    <h1>401</h1>
    <p>暂无访问权限</p>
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
  background: #f5f5f5;
}
h1 {
  font-size: 100px;
  color: #e6a23c;
}
p {
  font-size: 24px;
  color: #666;
  margin: 20px 0 30px;
}
</style>
