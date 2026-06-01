<template>
  <el-button type="primary" @click="goHome">返回首页</el-button>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
const goHome = () => {
  //跳转首页的按钮
  router.push('/dashboard')
}
</script>
