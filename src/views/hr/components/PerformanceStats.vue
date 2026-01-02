<template>
  <div class="performance-stats">
    <div class="stats-header">
      <h3>绩效统计</h3>
      <div class="filter-controls">
        <el-select v-model="selectedPeriod" placeholder="选择周期" @change="handlePeriodChange">
          <el-option label="月度" value="monthly" />
          <el-option label="季度" value="quarterly" />
          <el-option label="半年度" value="semiannual" />
          <el-option label="年度" value="yearly" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          @change="handleDateChange"
        />
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon total">
                <el-icon><Trophy /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.totalAssessments }}</div>
                <div class="stat-label">考核总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon excellent">
                <el-icon><Medal /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.excellentCount }}</div>
                <div class="stat-label">优秀人数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon average">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.averageScore }}</div>
                <div class="stat-label">平均分数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon pass">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.passRate }}%</div>
                <div class="stat-label">合格率</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>绩效等级分布</span>
            </template>
            <div ref="levelChartRef" style="height: 300px;"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>部门绩效对比</span>
            </template>
            <div ref="departmentChartRef" style="height: 300px;"></div>
          </el-card>
        </el-col>
      </el-row>
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="24">
          <el-card>
            <template #header>
              <span>绩效趋势分析</span>
            </template>
            <div ref="trendChartRef" style="height: 300px;"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 详细表格 -->
    <div class="table-section">
      <el-card>
        <template #header>
          <span>绩效明细</span>
        </template>
        <el-table :data="tableData" border stripe>
          <el-table-column prop="department" label="部门" width="120" />
          <el-table-column prop="employeeCount" label="考核人数" width="100" />
          <el-table-column prop="excellentCount" label="优秀" width="80" />
          <el-table-column prop="goodCount" label="良好" width="80" />
          <el-table-column prop="qualifiedCount" label="合格" width="80" />
          <el-table-column prop="improveCount" label="需改进" width="80" />
          <el-table-column prop="unqualifiedCount" label="不合格" width="80" />
          <el-table-column prop="averageScore" label="平均分" width="100">
            <template #default="{ row }">
              <span :class="getScoreClass(row.averageScore)">{{ row.averageScore }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="passRate" label="合格率" width="100">
            <template #default="{ row }">
              <el-progress
                :percentage="row.passRate"
                :color="getProgressColor(row.passRate)"
                :stroke-width="8"
              />
            </template>
          </el-table-column>
          <el-table-column prop="improvement" label="改进建议" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Trophy, Medal, TrendCharts, CircleCheck } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 响应式数据
const selectedPeriod = ref('quarterly')
const dateRange = ref([])
const levelChartRef = ref(null)
const departmentChartRef = ref(null)
const trendChartRef = ref(null)

// 统计数据
const stats = reactive({
  totalAssessments: 0,
  excellentCount: 0,
  averageScore: 0,
  passRate: 0
})

// 表格数据
const tableData = ref([])

// 方法
const getScoreClass = (score) => {
  if (score >= 90) return 'score-excellent'
  if (score >= 80) return 'score-good'
  if (score >= 70) return 'score-pass'
  if (score >= 60) return 'score-fair'
  return 'score-poor'
}

const getProgressColor = (percentage) => {
  if (percentage >= 95) return '#67c23a'
  if (percentage >= 85) return '#409eff'
  if (percentage >= 75) return '#e6a23c'
  return '#f56c6c'
}

const fetchData = async () => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 更新统计数据
    stats.totalAssessments = 156
    stats.excellentCount = 18
    stats.averageScore = 82.5
    stats.passRate = 92.3
    
    // 更新表格数据
    tableData.value = [
      {
        department: '生产部',
        employeeCount: 45,
        excellentCount: 5,
        goodCount: 18,
        qualifiedCount: 15,
        improveCount: 6,
        unqualifiedCount: 1,
        averageScore: 81.2,
        passRate: 97.8,
        improvement: '加强质量控制培训'
      },
      {
        department: '销售部',
        employeeCount: 32,
        excellentCount: 6,
        goodCount: 14,
        qualifiedCount: 10,
        improveCount: 2,
        unqualifiedCount: 0,
        averageScore: 85.6,
        passRate: 100.0,
        improvement: '保持当前水平'
      },
      {
        department: '技术部',
        employeeCount: 28,
        excellentCount: 4,
        goodCount: 12,
        qualifiedCount: 9,
        improveCount: 2,
        unqualifiedCount: 1,
        averageScore: 83.1,
        passRate: 96.4,
        improvement: '提升技术创新能力'
      },
      {
        department: '人事部',
        employeeCount: 15,
        excellentCount: 2,
        goodCount: 6,
        qualifiedCount: 5,
        improveCount: 2,
        unqualifiedCount: 0,
        averageScore: 79.8,
        passRate: 100.0,
        improvement: '优化招聘流程'
      },
      {
        department: '财务部',
        employeeCount: 18,
        excellentCount: 1,
        goodCount: 8,
        qualifiedCount: 7,
        improveCount: 2,
        unqualifiedCount: 0,
        averageScore: 78.5,
        passRate: 100.0,
        improvement: '加强财务分析能力'
      }
    ]
  } catch (error) {
    console.error('获取数据失败:', error)
  }
}

const initLevelChart = () => {
  if (!levelChartRef.value) return
  
  const chart = echarts.init(levelChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '绩效等级',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '18',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 18, name: '优秀', itemStyle: { color: '#67c23a' } },
          { value: 58, name: '良好', itemStyle: { color: '#409eff' } },
          { value: 46, name: '合格', itemStyle: { color: '#e6a23c' } },
          { value: 24, name: '需改进', itemStyle: { color: '#f56c6c' } },
          { value: 10, name: '不合格', itemStyle: { color: '#909399' } }
        ]
      }
    ]
  }
  
  chart.setOption(option)
}

const initDepartmentChart = () => {
  if (!departmentChartRef.value) return
  
  const chart = echarts.init(departmentChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['优秀', '良好', '合格', '需改进', '不合格']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['生产部', '销售部', '技术部', '人事部', '财务部']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '优秀',
        type: 'bar',
        stack: 'total',
        data: [5, 6, 4, 2, 1],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '良好',
        type: 'bar',
        stack: 'total',
        data: [18, 14, 12, 6, 8],
        itemStyle: { color: '#409eff' }
      },
      {
        name: '合格',
        type: 'bar',
        stack: 'total',
        data: [15, 10, 9, 5, 7],
        itemStyle: { color: '#e6a23c' }
      },
      {
        name: '需改进',
        type: 'bar',
        stack: 'total',
        data: [6, 2, 2, 2, 2],
        itemStyle: { color: '#f56c6c' }
      },
      {
        name: '不合格',
        type: 'bar',
        stack: 'total',
        data: [1, 0, 1, 0, 0],
        itemStyle: { color: '#909399' }
      }
    ]
  }
  
  chart.setOption(option)
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  const chart = echarts.init(trendChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['平均分', '优秀率', '合格率']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['Q1', 'Q2', 'Q3', 'Q4']
    },
    yAxis: {
      type: 'value',
      max: 100
    },
    series: [
      {
        name: '平均分',
        type: 'line',
        data: [78.5, 80.2, 81.8, 82.5],
        itemStyle: { color: '#409eff' }
      },
      {
        name: '优秀率',
        type: 'line',
        data: [8.5, 10.2, 11.5, 11.5],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '合格率',
        type: 'line',
        data: [88.5, 90.2, 91.8, 92.3],
        itemStyle: { color: '#e6a23c' }
      }
    ]
  }
  
  chart.setOption(option)
}

const handlePeriodChange = () => {
  fetchData()
  nextTick(() => {
    initLevelChart()
    initDepartmentChart()
    initTrendChart()
  })
}

const handleDateChange = () => {
  fetchData()
}

// 生命周期
onMounted(async () => {
  await fetchData()
  
  nextTick(() => {
    initLevelChart()
    initDepartmentChart()
    initTrendChart()
  })
})
</script>

<style scoped>
.performance-stats {
  padding: 20px;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.stats-header h3 {
  margin: 0;
  color: #303133;
}

.filter-controls {
  display: flex;
  gap: 10px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  height: 100px;
}

.stat-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: white;
  font-size: 24px;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.excellent {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-icon.average {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.pass {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}

.charts-section {
  margin-bottom: 20px;
}

.table-section {
  margin-top: 20px;
}

.score-excellent {
  color: #67c23a;
  font-weight: bold;
}

.score-good {
  color: #409eff;
  font-weight: bold;
}

.score-pass {
  color: #e6a23c;
  font-weight: bold;
}

.score-fair {
  color: #f56c6c;
  font-weight: bold;
}

.score-poor {
  color: #909399;
  font-weight: bold;
}
</style>