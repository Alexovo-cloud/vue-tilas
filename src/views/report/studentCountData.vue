<template>
  <div class="chart-card">
    <div class="chart-title">班级人数统计</div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { countStuNumData } from '@/api/report'

const chartRef = ref(null)
let chartInstance = null

const initChart = async () => {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)

  try {
    const res = await countStuNumData()
    if (res.code === 1) {
      const { data } = res
      chartInstance.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', data: data.map((i) => i.name), axisLabel: { rotate: 30 } },
        yAxis: { type: 'value' },
        series: [
          {
            name: '人数',
            type: 'bar',
            data: data.map((i) => i.value),
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#11998e' },
                { offset: 1, color: '#38ef7d' },
              ]),
            },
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
