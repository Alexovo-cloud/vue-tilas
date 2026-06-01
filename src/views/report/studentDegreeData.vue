<template>
  <div class="chart-card">
    <div class="chart-title">学员学历统计</div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { countStuDegreeData } from '@/api/report'

const chartRef = ref(null)
let chartInstance = null

const initChart = async () => {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)

  try {
    const res = await countStuDegreeData()
    if (res.code === 1) {
      chartInstance.setOption({
        tooltip: { trigger: 'item' },
        legend: { top: '5%', left: 'center' },
        series: [
          {
            name: '学历',
            type: 'pie',
            radius: ['40%', '70%'],
            data: res.data,
            itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
          },
        ],
      })
    }
  } catch (err) {
    console.error('获取数据失败', err)
  }
}

const handleResize = () => chartInstance?.resize()

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  chartInstance?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.chart-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
.chart-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #303133;
}
.chart-container {
  width: 100%;
  height: 300px;
}
</style>
