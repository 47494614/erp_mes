<template>
  <div class="productivity-analysis">
    <el-row :gutter="10">
      <!-- 生产效率趋势 -->
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>生产效率趋势</span>
              <el-tag type="info">最近30天</el-tag>
            </div>
          </template>
          <div ref="efficiencyChart" class="chart-container-large"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="10" style="margin-top: 10px">
      <!-- 质量合格率趋势 -->
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>质量合格率趋势</span>
              <el-tag type="success">质量控制</el-tag>
            </div>
          </template>
          <div ref="qualityChart" class="chart-container-large"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="10" style="margin-top: 10px">
      <!-- 产品生产率排行 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>产品生产率排行</span>
              <el-tag type="warning">TOP 10</el-tag>
            </div>
          </template>
          <div ref="productRankingChart" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 工序效率对比 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>工序效率对比</span>
              <el-tag type="primary">工序分析</el-tag>
            </div>
          </template>
          <div ref="processComparisonChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="10" style="margin-top: 10px">
      <!-- 产能利用率 -->
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>产能利用率分析</span>
              <el-tag type="danger">设备工位</el-tag>
            </div>
          </template>
          <div ref="capacityChart" class="chart-container-large"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { productionApi } from '@/services/api'

const props = defineProps({
  searchParams: {
    type: Object,
    default: () => ({})
  }
})

const efficiencyChart = ref(null)
const qualityChart = ref(null)
const productRankingChart = ref(null)
const processComparisonChart = ref(null)
const capacityChart = ref(null)

let efficiencyInstance = null
let qualityInstance = null
let productRankingInstance = null
let processComparisonInstance = null
let capacityInstance = null

const initCharts = () => {
  nextTick(() => {
    efficiencyInstance = echarts.init(efficiencyChart.value)
    qualityInstance = echarts.init(qualityChart.value)
    productRankingInstance = echarts.init(productRankingChart.value)
    processComparisonInstance = echarts.init(processComparisonChart.value)
    capacityInstance = echarts.init(capacityChart.value)
    
    loadProductivityData()
  })
}

const loadProductivityData = async () => {
  try {
    const params = { ...props.searchParams }
    
    if (props.searchParams.dateRange && props.searchParams.dateRange.length === 2) {
      params.startDate = props.searchParams.dateRange[0]
      params.endDate = props.searchParams.dateRange[1]
    }

    // 这里需要调用后端API获取生产率分析数据
    // const response = await productionApi.getProductivityAnalysis(params)
    
    // 模拟数据
    const mockData = {
      efficiencyTrend: {
        dates: Array.from({length: 30}, (_, i) => {
          const date = new Date()
          date.setDate(date.getDate() - 29 + i)
          return date.toLocaleDateString()
        }),
        rates: Array.from({length: 30}, () => Math.floor(Math.random() * 30) + 70)
      },
      qualityTrend: {
        dates: Array.from({length: 30}, (_, i) => {
          const date = new Date()
          date.setDate(date.getDate() - 29 + i)
          return date.toLocaleDateString()
        }),
        rates: Array.from({length: 30}, () => Math.floor(Math.random() * 5) + 95)
      },
      productRanking: [
        { name: '产品A', rate: 95 },
        { name: '产品B', rate: 92 },
        { name: '产品C', rate: 88 },
        { name: '产品D', rate: 85 },
        { name: '产品E', rate: 82 },
        { name: '产品F', rate: 78 },
        { name: '产品G', rate: 75 },
        { name: '产品H', rate: 72 },
        { name: '产品I', rate: 68 },
        { name: '产品J', rate: 65 }
      ],
      processComparison: [
        { name: '切割', efficiency: 92 },
        { name: '焊接', efficiency: 88 },
        { name: '组装', efficiency: 85 },
        { name: '喷涂', efficiency: 90 },
        { name: '包装', efficiency: 95 }
      ],
      capacityUtilization: [
        { name: '设备A', utilization: 85 },
        { name: '设备B', utilization: 78 },
        { name: '设备C', utilization: 92 },
        { name: '设备D', utilization: 70 },
        { name: '设备E', utilization: 88 }
      ]
    }

    updateEfficiencyChart(mockData.efficiencyTrend)
    updateQualityChart(mockData.qualityTrend)
    updateProductRankingChart(mockData.productRanking)
    updateProcessComparisonChart(mockData.processComparison)
    updateCapacityChart(mockData.capacityUtilization)
    
  } catch (error) {
    console.error('加载生产率分析数据失败:', error)
  }
}

const updateEfficiencyChart = (data) => {
  const option = {
    title: {
      text: '平均效率: 85.2%',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: data.dates,
      axisLabel: { rotate: 45 }
    },
    yAxis: {
      type: 'value',
      name: '效率(%)',
      min: 60,
      max: 100
    },
    series: [{
      name: '生产效率',
      type: 'line',
      data: data.rates,
      smooth: true,
      itemStyle: { color: '#409eff' },
      areaStyle: { opacity: 0.3 }
    }]
  }
  efficiencyInstance.setOption(option)
}

const updateQualityChart = (data) => {
  const option = {
    title: {
      text: '平均合格率: 97.8%',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: data.dates,
      axisLabel: { rotate: 45 }
    },
    yAxis: {
      type: 'value',
      name: '合格率(%)',
      min: 90,
      max: 100
    },
    series: [{
      name: '质量合格率',
      type: 'line',
      data: data.rates,
      smooth: true,
      itemStyle: { color: '#67c23a' },
      areaStyle: { opacity: 0.3 }
    }]
  }
  qualityInstance.setOption(option)
}

const updateProductRankingChart = (data) => {
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    xAxis: {
      type: 'value',
      name: '生产率(%)',
      min: 50,
      max: 100
    },
    yAxis: {
      type: 'category',
      data: data.map(item => item.name)
    },
    series: [{
      name: '生产率',
      type: 'bar',
      data: data.map(item => item.rate),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#ff9a76' },
          { offset: 1, color: '#ff5722' }
        ])
      }
    }]
  }
  productRankingInstance.setOption(option)
}

const updateProcessComparisonChart = (data) => {
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [{
      name: '工序效率',
      type: 'pie',
      radius: '60%',
      data: data.map(item => ({
        name: item.name,
        value: item.efficiency
      })),
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  }
  processComparisonInstance.setOption(option)
}

const updateCapacityChart = (data) => {
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['产能利用率', '平均效率'],
      top: 10
    },
    xAxis: {
      type: 'category',
      data: data.map(item => item.name)
    },
    yAxis: {
      type: 'value',
      name: '百分比(%)',
      min: 0,
      max: 100
    },
    series: [
      {
        name: '产能利用率',
        type: 'bar',
        data: data.map(item => item.utilization),
        itemStyle: { color: '#e6a23c' }
      },
      {
        name: '平均效率',
        type: 'line',
        data: data.map(item => Math.floor(Math.random() * 20) + 80),
        itemStyle: { color: '#409eff' }
      }
    ]
  }
  capacityInstance.setOption(option)
}

const loadData = () => {
  loadProductivityData()
}

const resizeCharts = () => {
  if (efficiencyInstance) efficiencyInstance.resize()
  if (qualityInstance) qualityInstance.resize()
  if (productRankingInstance) productRankingInstance.resize()
  if (processComparisonInstance) processComparisonInstance.resize()
  if (capacityInstance) capacityInstance.resize()
}

defineExpose({
  loadData,
  resizeCharts
})

onMounted(() => {
  initCharts()
  window.addEventListener('resize', resizeCharts)
})
</script>

<style scoped>
.productivity-analysis {
  height: 100%;
  padding: 0;
  margin: 0;
  width: 100%;
}

.chart-card {
  margin-bottom: 10px;
}

.chart-card :deep(.el-card__body) {
  padding: 5px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 5px;
}

.chart-container {
  height: 450px;
  width: 400%;
  min-width: 400%;
  max-width: 400%;
}

.chart-container-large {
  height: 500px;
  width: 400%;
  min-width: 400%;
  max-width: 400%;
}

:deep(.el-row) {
  width: 100%;
}

:deep(.el-col) {
  padding: 0 2px;
}
</style>