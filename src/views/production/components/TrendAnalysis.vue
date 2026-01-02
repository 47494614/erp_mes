<template>
  <div class="trend-analysis">
    <el-row :gutter="10">
      <!-- 月度生产趋势 -->
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>月度生产趋势</span>
              <el-radio-group v-model="trendPeriod" @change="handlePeriodChange" size="small">
                <el-radio-button label="3个月">3个月</el-radio-button>
                <el-radio-button label="6个月">6个月</el-radio-button>
                <el-radio-button label="12个月">12个月</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="monthlyTrendChart" class="chart-container-large"></div>
        </el-card>
      </el-col>
    </el-row>

   

    <el-row :gutter="10" style="margin-top: 10px">
      <!-- 产品生产分布 -->
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>产品生产分布</span>
              <el-tag type="info">按产量统计</el-tag>
            </div>
          </template>
          <div ref="productDistributionChart" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 生产计划完成率 -->
      <!-- <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>生产计划完成率</span>
              <el-tag type="success">目标达成</el-tag>
            </div>
          </template>
          <div ref="completionRateChart" class="chart-container"></div>
        </el-card>
      </el-col> -->
    </el-row>
     <!-- 不良品趋势 -->
    <!-- <el-row :gutter="10" style="margin-top: 10px">
     
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>不良品趋势</span>
              <el-tag type="danger">质量控制</el-tag>
            </div>
          </template>
          <div ref="defectTrendChart" class="chart-container-large"></div>
        </el-card>
      </el-col>
    </el-row> -->
     <!-- 生产预测分析 -->
    <!-- <el-row :gutter="10" style="margin-top: 10px">
     
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>生产预测分析</span>
              <el-tag type="primary">AI预测</el-tag>
            </div>
          </template>
          <div ref="forecastChart" class="chart-container-large"></div>
        </el-card>
      </el-col>
    </el-row> -->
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

const trendPeriod = ref('6个月')

const monthlyTrendChart = ref(null)
const productDistributionChart = ref(null)
const capacityTrendChart = ref(null)
const completionRateChart = ref(null)
const defectTrendChart = ref(null)
const forecastChart = ref(null)

let monthlyTrendInstance = null
let productDistributionInstance = null
let capacityTrendInstance = null
let completionRateInstance = null
let defectTrendInstance = null
let forecastInstance = null

const initCharts = () => {
  nextTick(() => {
    monthlyTrendInstance = echarts.init(monthlyTrendChart.value)
    productDistributionInstance = echarts.init(productDistributionChart.value)
    //capacityTrendInstance = echarts.init(capacityTrendChart.value)
    //completionRateInstance = echarts.init(completionRateChart.value)
    //defectTrendInstance = echarts.init(defectTrendChart.value)
    //forecastInstance = echarts.init(forecastChart.value)
    
    loadTrendData()
  })
}

const loadTrendData = async () => {
  try {
    const params = { ...props.searchParams }
    
    if (props.searchParams.dateRange && props.searchParams.dateRange.length === 2) {
      params.startDate = props.searchParams.dateRange[0]
      params.endDate = props.searchParams.dateRange[1]
    }
    const months = trendPeriod.value === '3个月' ? 3 : trendPeriod.value === '6个月' ? 6 : 12;
    params.month=months;
    const response = await productionApi.getTrendSummary(params);
    console.log(response.data?.data);
    // 模拟数据
    //const months = trendPeriod.value === '3个月' ? 3 : trendPeriod.value === '6个月' ? 6 : 12
    const mockData = {
      monthlyTrend: {
        months: Array.from({length: months}, (_, i) => {
          const date = new Date()
          date.setMonth(date.getMonth() - months + 1 + i)
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        }),
        planned: Array.from({length: months}, () => Math.floor(Math.random() * 500) + 1000),
        actual: Array.from({length: months}, () => Math.floor(Math.random() * 400) + 900)

        
      },
      productDistribution: [
        { name: '产品A', value: 3500 },
        { name: '产品B', value: 2800 },
        { name: '产品C', value: 2200 },
        { name: '产品D', value: 1800 },
        { name: '产品E', value: 1200 },
        { name: '其他', value: 500 }
      ],
      capacityTrend: {
        months: Array.from({length: months}, (_, i) => {
          const date = new Date()
          date.setMonth(date.getMonth() - months + 1 + i)
          return `${date.getMonth() + 1}月`
        }),
        utilization: Array.from({length: months}, () => Math.floor(Math.random() * 20) + 75)
      },
      completionRate: {
        products: ['产品A', '产品B', '产品C', '产品D', '产品E'],
        planned: [100, 100, 100, 100, 100],
        actual: [95, 88, 92, 85, 90]
      },
      defectTrend: {
        months: Array.from({length: months}, (_, i) => {
          const date = new Date()
          date.setMonth(date.getMonth() - months + 1 + i)
          return `${date.getMonth() + 1}月`
        }),
        rates: Array.from({length: months}, () => Math.floor(Math.random() * 3) + 2)
      },
      forecast: {
        months: Array.from({length: 18}, (_, i) => {
          const date = new Date()
          date.setMonth(date.getMonth() - 6 + i)
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        }),
        historical: Array.from({length: 12}, (_, i) => Math.floor(Math.random() * 400) + 900),
        forecast: Array.from({length: 6}, () => Math.floor(Math.random() * 200) + 1000)
      }
    }
    for( let i = 0; i < mockData.monthlyTrend.months.length; i++){
      mockData.monthlyTrend.planned[i]=0;
      mockData.monthlyTrend.actual[i]=0;
    }
    for( let i = 0; i < response.data.data.monthData.length; i++){
      const monthText = response.data.data.monthData[i].moth;
      const index = mockData.monthlyTrend.months.indexOf(monthText);
      if(index>=0){
        mockData.monthlyTrend.planned[index]=response.data.data.monthData[i].planCount;
        mockData.monthlyTrend.actual[index]=response.data.data.monthData[i].completedCount;
      }
    }
    mockData.productDistribution=[];
    for( let i = 0; i < response.data.data.materialsData.length; i++){
      mockData.productDistribution.push({name:response.data.data.materialsData[i].name,value:response.data.data.materialsData[i].completedCount});
    }
    updateMonthlyTrendChart(mockData.monthlyTrend)
    updateProductDistributionChart(mockData.productDistribution)
    //updateCapacityTrendChart(mockData.capacityTrend)
    //updateCompletionRateChart(mockData.completionRate)
    //updateDefectTrendChart(mockData.defectTrend)
    //updateForecastChart(mockData.forecast)
    
  } catch (error) {
    console.error('加载趋势分析数据失败:', error)
  }
}

const updateMonthlyTrendChart = (data) => {
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['计划产量', '实际产量'],
      top: 10
    },
    xAxis: {
      type: 'category',
      data: data.months
    },
    yAxis: {
      type: 'value',
      name: '产量'
    },
    series: [
      {
        name: '计划产量',
        type: 'bar',
        data: data.planned,
        itemStyle: { color: '#409eff' }
      },
      {
        name: '实际产量',
        type: 'line',
        data: data.actual,
        itemStyle: { color: '#67c23a' },
        smooth: true
      }
    ]
  }
  monthlyTrendInstance.setOption(option)
}

const updateProductDistributionChart = (data) => {
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [{
      name: '产品分布',
      type: 'pie',
      radius: '60%',
      data: data,
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  }
  productDistributionInstance.setOption(option)
}

const updateCapacityTrendChart = (data) => {
  const option = {
    title: {
      text: `平均利用率: ${(data.utilization.reduce((a, b) => a + b, 0) / data.utilization.length).toFixed(1)}%`,
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: data.months
    },
    yAxis: {
      type: 'value',
      name: '利用率(%)',
      min: 60,
      max: 100
    },
    series: [{
      name: '产能利用率',
      type: 'line',
      data: data.utilization,
      smooth: true,
      itemStyle: { color: '#e6a23c' },
      areaStyle: { opacity: 0.3 }
    }]
  }
  capacityTrendInstance.setOption(option)
}

const updateCompletionRateChart = (data) => {
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['计划完成率', '实际完成率'],
      top: 10
    },
    xAxis: {
      type: 'category',
      data: data.products
    },
    yAxis: {
      type: 'value',
      name: '完成率(%)',
      min: 70,
      max: 100
    },
    series: [
      {
        name: '计划完成率',
        type: 'bar',
        data: data.planned,
        itemStyle: { color: '#909399' }
      },
      {
        name: '实际完成率',
        type: 'bar',
        data: data.actual,
        itemStyle: { color: '#409eff' }
      }
    ]
  }
  completionRateInstance.setOption(option)
}

const updateDefectTrendChart = (data) => {
  const option = {
    title: {
      text: `平均不良率: ${(data.rates.reduce((a, b) => a + b, 0) / data.rates.length).toFixed(1)}%`,
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: data.months
    },
    yAxis: {
      type: 'value',
      name: '不良率(%)',
      min: 0,
      max: 10
    },
    series: [{
      name: '不良率',
      type: 'line',
      data: data.rates,
      itemStyle: { color: '#f56c6c' },
      smooth: true,
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(245, 108, 108, 0.3)' },
          { offset: 1, color: 'rgba(245, 108, 108, 0.1)' }
        ])
      }
    }]
  }
  defectTrendInstance.setOption(option)
}

const updateForecastChart = (data) => {
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['历史产量', '预测产量'],
      top: 10
    },
    xAxis: {
      type: 'category',
      data: data.months,
      axisLabel: { rotate: 45 }
    },
    yAxis: {
      type: 'value',
      name: '产量'
    },
    series: [
      {
        name: '历史产量',
        type: 'line',
        data: data.historical.map((val, idx) => idx < 12 ? val : null),
        itemStyle: { color: '#67c23a' },
        smooth: true
      },
      {
        name: '预测产量',
        type: 'line',
        data: Array(12).fill(null).concat(data.forecast),
        itemStyle: { color: '#409eff' },
        smooth: true,
        lineDash: [5, 5]
      }
    ]
  }
  forecastInstance.setOption(option)
}

const handlePeriodChange = () => {
  loadTrendData()
}

const loadData = () => {
  loadTrendData()
}

const resizeCharts = () => {
  if (monthlyTrendInstance) monthlyTrendInstance.resize()
  if (productDistributionInstance) productDistributionInstance.resize()
  if (capacityTrendInstance) capacityTrendInstance.resize()
  if (completionRateInstance) completionRateInstance.resize()
  if (defectTrendInstance) defectTrendInstance.resize()
  if (forecastInstance) forecastInstance.resize()
}

defineExpose({
  loadData,
  resizeCharts
})

onMounted(() => {
  loadData();
  initCharts()
  window.addEventListener('resize', resizeCharts)
})
</script>

<style scoped>
.trend-analysis {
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
  width: 800%;
  min-width: 800%;
  max-width: 800%;
}

.chart-container-large {
  height: 500px;
  width: 800%;
  min-width: 800%;
  max-width: 800%;
}

:deep(.el-row) {
  width: 100%;
}

:deep(.el-col) {
  padding: 0 2px;
}
</style>