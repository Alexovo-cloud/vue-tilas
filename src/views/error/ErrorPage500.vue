<template>
  <div class="error-page">
    <h1>500</h1>
    <p>服务器出错了</p>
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
  color: #f56c6c;
}
p {
  font-size: 24px;
  color: #666;
  margin: 20px 0 30px;
}
</style>
