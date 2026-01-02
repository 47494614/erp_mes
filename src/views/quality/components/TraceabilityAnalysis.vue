<template>
  <div class="traceability-analysis">
    <!-- 分析概览 -->
    <div class="analysis-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="metric-card">
            <div class="metric-icon success">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ analysisData.totalTraceability }}</div>
              <div class="metric-label">总追溯批次</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="metric-card">
            <div class="metric-icon primary">
              <el-icon><DataAnalysis /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ analysisData.completionRate }}%</div>
              <div class="metric-label">完成率</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="metric-card">
            <div class="metric-icon warning">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ analysisData.abnormalCount }}</div>
              <div class="metric-label">异常批次</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="metric-card">
            <div class="metric-icon info">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ analysisData.avgDuration }}h</div>
              <div class="metric-label">平均周期</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 图表区域 -->
    <el-row :gutter="20">
      <!-- 趋势图 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>追溯趋势分析</span>
              <el-select v-model="trendPeriod" size="small" style="width: 120px">
                <el-option label="最近7天" value="7" />
                <el-option label="最近30天" value="30" />
                <el-option label="最近90天" value="90" />
              </el-select>
            </div>
          </template>
          <div ref="trendChartRef" class="chart"></div>
        </el-card>
      </el-col>

      <!-- 状态分布 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>状态分布图</span>
          </template>
          <div ref="statusChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <!-- 质量分析 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>质量合格率分析</span>
          </template>
          <div ref="qualityChartRef" class="chart"></div>
        </el-card>
      </el-col>

      <!-- 周期分析 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>生产周期分析</span>
          </template>
          <div ref="cycleChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细分析表格 -->
    <el-card class="table-card" style="margin-top: 20px">
      <template #header>
        <div class="table-header">
          <span>详细分析数据</span>
          <div class="table-actions">
            <el-button size="small" @click="exportAnalysis">
              <el-icon><Download /></el-icon> 导出分析
            </el-button>
            <el-button size="small" @click="refreshAnalysis">
              <el-icon><Refresh /></el-icon> 刷新数据
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="analysisTableData" border stripe>
        <el-table-column prop="month" label="月份" width="100" />
        <el-table-column prop="totalBatches" label="总批次数" width="120" />
        <el-table-column prop="completedBatches" label="完成批次" width="120" />
        <el-table-column prop="completionRate" label="完成率" width="100">
          <template #default="{ row }">
            <el-progress 
              :percentage="row.completionRate" 
              :color="getProgressColor(row.completionRate)"
              :stroke-width="6"
            />
          </template>
        </el-table-column>
        <el-table-column prop="qualityPassRate" label="质量合格率" width="120">
          <template #default="{ row }">
            <el-tag :type="row.qualityPassRate >= 95 ? 'success' : row.qualityPassRate >= 85 ? 'warning' : 'danger'">
              {{ row.qualityPassRate }}%
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="avgCycleTime" label="平均周期(小时)" width="140" />
        <el-table-column prop="abnormalCount" label="异常批次" width="100" />
        <el-table-column prop="trend" label="趋势" width="80">
          <template #default="{ row }">
            <el-icon v-if="row.trend === 'up'" color="#67c23a"><CaretTop /></el-icon>
            <el-icon v-else-if="row.trend === 'down'" color="#f56c6c"><CaretBottom /></el-icon>
            <el-icon v-else color="#909399"><Minus /></el-icon>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { TrendCharts, DataAnalysis, Warning, Timer, Download, Refresh, CaretTop, CaretBottom, Minus } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'

// 响应式数据
const trendPeriod = ref('30')
const trendChartRef = ref(null)
const statusChartRef = ref(null)
const qualityChartRef = ref(null)
const cycleChartRef = ref(null)

let trendChartInstance = null
let statusChartInstance = null
let qualityChartInstance = null
let cycleChartInstance = null

const analysisData = reactive({
  totalTraceability: 0,
  completionRate: 0,
  abnormalCount: 0,
  avgDuration: 0
})

const analysisTableData = ref([])

// 方法
const initCharts = () => {
  // 趋势图
  if (trendChartRef.value) {
    trendChartInstance = echarts.init(trendChartRef.value)
  }
  
  // 状态分布图
  if (statusChartRef.value) {
    statusChartInstance = echarts.init(statusChartRef.value)
  }
  
  // 质量分析图
  if (qualityChartRef.value) {
    qualityChartInstance = echarts.init(qualityChartRef.value)
  }
  
  // 周期分析图
  if (cycleChartRef.value) {
    cycleChartInstance = echarts.init(cycleChartRef.value)
  }
}

const renderTrendChart = () => {
  if (!trendChartInstance) return
  
  const days = parseInt(trendPeriod.value)
  const dates = []
  const completedData = []
  const totalData = []
  
  for (let i = days - 1; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day').format('MM-DD')
    dates.push(date)
    totalData.push(Math.floor(Math.random() * 50) + 20)
    completedData.push(Math.floor(Math.random() * 40) + 15)
  }
  
  const option = {
    title: {
      text: `${days}天追溯趋势`,
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['总批次', '完成批次'],
      top: 30
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '总批次',
        type: 'line',
        data: totalData,
        smooth: true,
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '完成批次',
        type: 'line',
        data: completedData,
        smooth: true,
        itemStyle: { color: '#67C23A' }
      }
    ]
  }
  
  trendChartInstance.setOption(option)
}

const renderStatusChart = () => {
  if (!statusChartInstance) return
  
  const option = {
    title: {
      text: '批次状态分布',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: '15%'
    },
    series: [
      {
        name: '状态分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '16',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 156, name: '已完成', itemStyle: { color: '#67C23A' } },
          { value: 45, name: '生产中', itemStyle: { color: '#E6A23C' } },
          { value: 23, name: '计划中', itemStyle: { color: '#909399' } },
          { value: 13, name: '异常', itemStyle: { color: '#F56C6C' } }
        ]
      }
    ]
  }
  
  statusChartInstance.setOption(option)
}

const renderQualityChart = () => {
  if (!qualityChartInstance) return
  
  const months = ['1月', '2月', '3月', '4月', '5月', '6月']
  const passRates = [98, 97, 95, 96, 98, 99]
  
  const option = {
    title: {
      text: '质量合格率趋势',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>{a}: {c}%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: months
    },
    yAxis: {
      type: 'value',
      min: 85,
      max: 100
    },
    series: [
      {
        name: '合格率',
        type: 'bar',
        data: passRates,
        itemStyle: {
          color: (params) => {
            return params.value >= 95 ? '#67C23A' : params.value >= 85 ? '#E6A23C' : '#F56C6C'
          }
        }
      }
    ]
  }
  
  qualityChartInstance.setOption(option)
}

const renderCycleChart = () => {
  if (!cycleChartInstance) return
  
  const products = ['产品A', '产品B', '产品C', '产品D', '产品E']
  const cycleTimes = [24, 18, 30, 12, 36]
  
  const option = {
    title: {
      text: '产品生产周期',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>生产周期: {c}小时'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: products
    },
    yAxis: {
      type: 'value',
      name: '小时'
    },
    series: [
      {
        type: 'bar',
        data: cycleTimes,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }
  
  cycleChartInstance.setOption(option)
}

const loadAnalysisData = () => {
  // 模拟数据
  Object.assign(analysisData, {
    totalTraceability: 237,
    completionRate: 85.3,
    abnormalCount: 13,
    avgDuration: 24.5
  })
  
  analysisTableData.value = [
    {
      month: '2024-01',
      totalBatches: 45,
      completedBatches: 38,
      completionRate: 84,
      qualityPassRate: 96,
      avgCycleTime: 22.5,
      abnormalCount: 3,
      trend: 'up'
    },
    {
      month: '2024-02',
      totalBatches: 42,
      completedBatches: 36,
      completionRate: 86,
      qualityPassRate: 95,
      avgCycleTime: 24.3,
      abnormalCount: 2,
      trend: 'up'
    },
    {
      month: '2024-03',
      totalBatches: 48,
      completedBatches: 40,
      completionRate: 83,
      qualityPassRate: 94,
      avgCycleTime: 26.1,
      abnormalCount: 5,
      trend: 'down'
    },
    {
      month: '2024-04',
      totalBatches: 39,
      completedBatches: 35,
      completionRate: 90,
      qualityPassRate: 97,
      avgCycleTime: 21.8,
      abnormalCount: 1,
      trend: 'up'
    },
    {
      month: '2024-05',
      totalBatches: 51,
      completedBatches: 44,
      completionRate: 86,
      qualityPassRate: 98,
      avgCycleTime: 23.7,
      abnormalCount: 2,
      trend: 'up'
    },
    {
      month: '2024-06',
      totalBatches: 46,
      completedBatches: 40,
      completionRate: 87,
      qualityPassRate: 96,
      avgCycleTime: 24.9,
      abnormalCount: 3,
      trend: 'stable'
    }
  ]
}

const refreshAnalysis = () => {
  loadAnalysisData()
  renderAllCharts()
  ElMessage.success('数据已刷新')
}

const exportAnalysis = () => {
  ElMessage.info('导出功能开发中...')
}

const renderAllCharts = () => {
  renderTrendChart()
  renderStatusChart()
  renderQualityChart()
  renderCycleChart()
}

const getProgressColor = (percentage) => {
  if (percentage >= 90) return '#67c23a'
  if (percentage >= 75) return '#e6a23c'
  return '#f56c6c'
}

const handleResize = () => {
  trendChartInstance?.resize()
  statusChartInstance?.resize()
  qualityChartInstance?.resize()
  cycleChartInstance?.resize()
}

// 监听器
watch(trendPeriod, () => {
  renderTrendChart()
})

// 生命周期
onMounted(() => {
  loadAnalysisData()
  
  nextTick(() => {
    initCharts()
    renderAllCharts()
  })
  
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  
  trendChartInstance?.dispose()
  statusChartInstance?.dispose()
  qualityChartInstance?.dispose()
  cycleChartInstance?.dispose()
})
</script>

<style scoped>
.traceability-analysis {
  padding: 0;
}

.analysis-overview {
  margin-bottom: 24px;
}

.metric-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.metric-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 24px;
  color: white;
}

.metric-icon.success { background: linear-gradient(135deg, #67c23a, #85ce61); }
.metric-icon.primary { background: linear-gradient(135deg, #409eff, #66b1ff); }
.metric-icon.warning { background: linear-gradient(135deg, #e6a23c, #f5d65b); }
.metric-icon.info { background: linear-gradient(135deg, #909399, #b3b8bc); }

.metric-content {
  flex: 1;
}

.metric-value {
  font-size: 32px;
  font-weight: 600;
  color: #303133;
  line-height: 1;
}

.metric-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.chart-card {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart {
  width: 100%;
  height: 300px;
}

.table-card {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-actions {
  display: flex;
  gap: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .el-row .el-col {
    margin-bottom: 16px;
  }
  
  .chart {
    height: 250px;
  }
}
</style>