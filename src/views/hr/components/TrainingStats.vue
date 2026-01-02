<template>
  <div class="training-stats">
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <el-icon><Reading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalCourses }}</div>
              <div class="stat-label">培训课程</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalTrainees }}</div>
              <div class="stat-label">参训人数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.trainingHours }}</div>
              <div class="stat-label">培训时长</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
              <el-icon><Trophy /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.completionRate }}%</div>
              <div class="stat-label">完成率</div>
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
              <span>培训类型分布</span>
            </div>
          </template>
          <div ref="typeChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>培训效果评估</span>
            </div>
          </template>
          <div ref="effectChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>月度培训统计</span>
            </div>
          </template>
          <div ref="monthlyChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>部门培训参与度</span>
            </div>
          </template>
          <div ref="departmentChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { Reading, User, Clock, Trophy } from '@element-plus/icons-vue'

const stats = ref({
  totalCourses: 0,
  totalTrainees: 0,
  trainingHours: 0,
  completionRate: 0
})

const typeChart = ref(null)
const effectChart = ref(null)
const monthlyChart = ref(null)
const departmentChart = ref(null)

const initCharts = () => {
  nextTick(() => {
    // 培训类型分布图
    const typeInstance = echarts.init(typeChart.value)
    const typeOption = {
      title: {
        text: '培训类型分析',
        left: 'center'
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      series: [
        {
          name: '培训类型',
          type: 'pie',
          radius: '60%',
          center: ['50%', '50%'],
          data: [
            { value: 35, name: '技能培训' },
            { value: 25, name: '管理培训' },
            { value: 20, name: '安全培训' },
            { value: 15, name: '新员工培训' },
            { value: 5, name: '其他培训' }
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
    typeInstance.setOption(typeOption)

    // 培训效果评估雷达图
    const effectInstance = echarts.init(effectChart.value)
    const effectOption = {
      title: {
        text: '培训效果雷达图',
        left: 'center'
      },
      tooltip: {},
      legend: {
        data: ['培训前', '培训后'],
        bottom: 0
      },
      radar: {
        indicator: [
          { name: '专业技能', max: 100 },
          { name: '工作态度', max: 100 },
          { name: '团队协作', max: 100 },
          { name: '创新能力', max: 100 },
          { name: '沟通能力', max: 100 }
        ]
      },
      series: [
        {
          name: '培训效果对比',
          type: 'radar',
          data: [
            {
              value: [60, 70, 65, 55, 60],
              name: '培训前',
              areaStyle: {
                opacity: 0.3
              }
            },
            {
              value: [85, 88, 82, 78, 85],
              name: '培训后',
              areaStyle: {
                opacity: 0.3
              }
            }
          ]
        }
      ]
    }
    effectInstance.setOption(effectOption)

    // 月度培训统计
    const monthlyInstance = echarts.init(monthlyChart.value)
    const monthlyOption = {
      title: {
        text: '月度培训趋势',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['培训场次', '参训人数'],
        bottom: 0
      },
      xAxis: {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月']
      },
      yAxis: [
        {
          type: 'value',
          name: '场次',
          min: 0,
          max: 20
        },
        {
          type: 'value',
          name: '人数',
          min: 0,
          max: 200
        }
      ],
      series: [
        {
          name: '培训场次',
          type: 'bar',
          data: [8, 10, 12, 15, 18, 16],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#83bff6' },
              { offset: 0.5, color: '#188df0' },
              { offset: 1, color: '#188df0' }
            ])
          }
        },
        {
          name: '参训人数',
          type: 'line',
          yAxisIndex: 1,
          data: [80, 100, 120, 150, 180, 160],
          smooth: true,
          itemStyle: {
            color: '#f56c6c'
          }
        }
      ]
    }
    monthlyInstance.setOption(monthlyOption)

    // 部门培训参与度
    const departmentInstance = echarts.init(departmentChart.value)
    const departmentOption = {
      title: {
        text: '各部门培训参与率',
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
        max: 100,
        axisLabel: {
          formatter: '{value}%'
        }
      },
      series: [
        {
          name: '参与率',
          type: 'bar',
          data: [95, 88, 92, 85, 90],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#43e97b' },
              { offset: 1, color: '#38f9d7' }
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

    // 响应式处理
    window.addEventListener('resize', () => {
      typeInstance.resize()
      effectInstance.resize()
      monthlyInstance.resize()
      departmentInstance.resize()
    })
  })
}

const loadStats = async () => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    stats.value = {
      totalCourses: 68,
      totalTrainees: 450,
      trainingHours: 1280,
      completionRate: 92
    }
  } catch (error) {
    console.error('加载培训统计数据失败:', error)
  }
}

onMounted(() => {
  loadStats()
  initCharts()
})
</script>

<style scoped>
.training-stats {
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