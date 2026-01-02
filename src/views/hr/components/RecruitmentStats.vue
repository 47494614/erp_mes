<template>
  <div class="recruitment-stats">
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalPositions }}</div>
              <div class="stat-label">招聘岗位</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalApplications }}</div>
              <div class="stat-label">收到简历</div>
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
              <div class="stat-value">{{ stats.interviewingCount }}</div>
              <div class="stat-label">面试中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
              <el-icon><Select /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.hiredCount }}</div>
              <div class="stat-label">已录用</div>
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
              <span>招聘漏斗分析</span>
            </div>
          </template>
          <div ref="funnelChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>招聘渠道分布</span>
            </div>
          </template>
          <div ref="channelChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>月度招聘趋势</span>
            </div>
          </template>
          <div ref="trendChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>部门招聘需求</span>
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
import { User, Document, Clock, Select } from '@element-plus/icons-vue'

const stats = ref({
  totalPositions: 0,
  totalApplications: 0,
  interviewingCount: 0,
  hiredCount: 0
})

const funnelChart = ref(null)
const channelChart = ref(null)
const trendChart = ref(null)
const departmentChart = ref(null)

const initCharts = () => {
  nextTick(() => {
    // 招聘漏斗图
    const funnelInstance = echarts.init(funnelChart.value)
    const funnelOption = {
      title: {
        text: '招聘转化漏斗',
        left: 'center'
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      series: [
        {
          name: '招聘流程',
          type: 'funnel',
          left: '10%',
          width: '80%',
          label: {
            formatter: '{b}: {c}'
          },
          labelLine: {
            show: false
          },
          itemStyle: {
            opacity: 0.8
          },
          emphasis: {
            label: {
              fontSize: 20
            }
          },
          data: [
            { value: 1000, name: '收到简历' },
            { value: 600, name: '初筛通过' },
            { value: 300, name: '面试邀请' },
            { value: 150, name: '终面通过' },
            { value: 80, name: '发放offer' },
            { value: 50, name: '成功入职' }
          ]
        }
      ]
    }
    funnelInstance.setOption(funnelOption)

    // 招聘渠道饼图
    const channelInstance = echarts.init(channelChart.value)
    const channelOption = {
      title: {
        text: '招聘渠道分析',
        left: 'center'
      },
      tooltip: {
        trigger: 'item'
      },
      series: [
        {
          name: '招聘渠道',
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
            { value: 335, name: '招聘网站' },
            { value: 310, name: '内部推荐' },
            { value: 234, name: '校园招聘' },
            { value: 135, name: '猎头服务' },
            { value: 85, name: '社交媒体' }
          ]
        }
      ]
    }
    channelInstance.setOption(channelOption)

    // 月度招聘趋势
    const trendInstance = echarts.init(trendChart.value)
    const trendOption = {
      title: {
        text: '招聘趋势分析',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['收到简历', '面试人数', '录用人数'],
        bottom: 0
      },
      xAxis: {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月']
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '收到简历',
          type: 'line',
          smooth: true,
          data: [120, 132, 101, 134, 90, 230]
        },
        {
          name: '面试人数',
          type: 'line',
          smooth: true,
          data: [60, 72, 51, 74, 50, 120]
        },
        {
          name: '录用人数',
          type: 'line',
          smooth: true,
          data: [20, 22, 21, 24, 20, 35]
        }
      ]
    }
    trendInstance.setOption(trendOption)

    // 部门招聘需求
    const departmentInstance = echarts.init(departmentChart.value)
    const departmentOption = {
      title: {
        text: '各部门招聘需求',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      xAxis: {
        type: 'value'
      },
      yAxis: {
        type: 'category',
        data: ['技术部', '销售部', '市场部', '人事部', '财务部']
      },
      series: [
        {
          name: '招聘人数',
          type: 'bar',
          data: [15, 12, 8, 5, 3],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#83bff6' },
              { offset: 0.5, color: '#188df0' },
              { offset: 1, color: '#188df0' }
            ])
          }
        }
      ]
    }
    departmentInstance.setOption(departmentOption)

    // 响应式处理
    window.addEventListener('resize', () => {
      funnelInstance.resize()
      channelInstance.resize()
      trendInstance.resize()
      departmentInstance.resize()
    })
  })
}

const loadStats = async () => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    stats.value = {
      totalPositions: 45,
      totalApplications: 1250,
      interviewingCount: 85,
      hiredCount: 38
    }
  } catch (error) {
    console.error('加载招聘统计数据失败:', error)
  }
}

onMounted(() => {
  loadStats()
  initCharts()
})
</script>

<style scoped>
.recruitment-stats {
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