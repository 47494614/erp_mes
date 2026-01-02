<template>
  <div class="turnover-stats">
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalEmployees }}</div>
              <div class="stat-label">员工总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon><Remove /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.turnoverCount }}</div>
              <div class="stat-label">离职人数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.turnoverRate }}%</div>
              <div class="stat-label">离职率</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.avgTenure }}月</div>
              <div class="stat-label">平均工龄</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>离职原因分析</span>
            </div>
          </template>
          <div ref="reasonChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>部门离职率对比</span>
            </div>
          </template>
          <div ref="departmentChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>月度离职趋势</span>
            </div>
          </template>
          <div ref="trendChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>工龄分布分析</span>
            </div>
          </template>
          <div ref="tenureChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { UserFilled, Remove, TrendCharts, Clock } from '@element-plus/icons-vue'

const stats = ref({
  totalEmployees: 0,
  turnoverCount: 0,
  turnoverRate: 0,
  avgTenure: 0
})

const reasonChart = ref(null)
const departmentChart = ref(null)
const trendChart = ref(null)
const tenureChart = ref(null)

const initCharts = () => {
  nextTick(() => {
    // 离职原因分析饼图
    const reasonInstance = echarts.init(reasonChart.value)
    const reasonOption = {
      title: {
        text: '离职原因分布',
        left: 'center'
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      series: [
        {
          name: '离职原因',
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
              fontSize: 20,
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: false
          },
          data: [
            { value: 35, name: '薪酬福利' },
            { value: 25, name: '职业发展' },
            { value: 20, name: '工作环境' },
            { value: 15, name: '个人原因' },
            { value: 5, name: '其他' }
          ]
        }
      ]
    }
    reasonInstance.setOption(reasonOption)

    // 部门离职率对比
    const departmentInstance = echarts.init(departmentChart.value)
    const departmentOption = {
      title: {
        text: '各部门离职率',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      xAxis: {
        type: 'category',
        data: ['技术部', '销售部', '市场部', '人事部', '财务部']
      },
      yAxis: {
        type: 'value',
        max: 30,
        axisLabel: {
          formatter: '{value}%'
        }
      },
      series: [
        {
          name: '离职率',
          type: 'bar',
          data: [8.5, 15.2, 12.8, 6.5, 4.2],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#f56c6c' },
              { offset: 1, color: '#f78989' }
            ])
          },
          label: {
            show: true,
            position: 'top',
            formatter: '{c}%'
          }
        }
      ]
    }
    departmentInstance.setOption(departmentOption)

    // 月度离职趋势
    const trendInstance = echarts.init(trendChart.value)
    const trendOption = {
      title: {
        text: '离职趋势分析',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['离职人数', '离职率'],
        bottom: 0
      },
      xAxis: {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月']
      },
      yAxis: [
        {
          type: 'value',
          name: '人数',
          min: 0,
          max: 20
        },
        {
          type: 'value',
          name: '离职率',
          min: 0,
          max: 10,
          axisLabel: {
            formatter: '{value}%'
          }
        }
      ],
      series: [
        {
          name: '离职人数',
          type: 'bar',
          data: [5, 8, 12, 15, 10, 8],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#83bff6' },
              { offset: 0.5, color: '#188df0' },
              { offset: 1, color: '#188df0' }
            ])
          }
        },
        {
          name: '离职率',
          type: 'line',
          yAxisIndex: 1,
          data: [2.5, 4.0, 6.0, 7.5, 5.0, 4.0],
          smooth: true,
          itemStyle: {
            color: '#e6a23c'
          }
        }
      ]
    }
    trendInstance.setOption(trendOption)

    // 工龄分布分析
    const tenureInstance = echarts.init(tenureChart.value)
    const tenureOption = {
      title: {
        text: '员工工龄分布',
        left: 'center'
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      series: [
        {
          name: '工龄分布',
          type: 'pie',
          radius: '60%',
          center: ['50%', '50%'],
          data: [
            { value: 15, name: '0-6个月' },
            { value: 25, name: '6-12个月' },
            { value: 30, name: '1-2年' },
            { value: 20, name: '2-5年' },
            { value: 10, name: '5年以上' }
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    }
    tenureInstance.setOption(tenureOption)

    // 响应式处理
    window.addEventListener('resize', () => {
      reasonInstance.resize()
      departmentInstance.resize()
      trendInstance.resize()
      tenureInstance.resize()
    })
  })
}

const loadStats = async () => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    stats.value = {
      totalEmployees: 520,
      turnoverCount: 28,
      turnoverRate: 5.4,
      avgTenure: 24
    }
  } catch (error) {
    console.error('加载离职统计数据失败:', error)
  }
}

onMounted(() => {
  loadStats()
  initCharts()
})
</script>

<style scoped>
.turnover-stats {
  padding: 20px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  padding: 10px;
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

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #2c3e50;
  line-height: 1;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #7f8c8d;
}

.chart-section {
  margin-bottom: 20px;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #2c3e50;
}
</style>