<template>
  <div class="salary-stats">
    <div class="stats-header">
      <h3>薪酬统计</h3>
      <div class="filter-controls">
        <el-date-picker
          v-model="selectedMonth"
          type="month"
          placeholder="选择月份"
          format="YYYY-MM"
          value-format="YYYY-MM"
          @change="handleMonthChange"
        />
        <el-select v-model="selectedDepartment" placeholder="选择部门" @change="handleDepartmentChange">
          <el-option label="全部部门" value="" />
          <el-option
            v-for="dept in departments"
            :key="dept.id"
            :label="dept.name"
            :value="dept.id"
          />
        </el-select>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon total">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">¥{{ stats.totalSalary.toLocaleString() }}</div>
                <div class="stat-label">薪酬总额</div>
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
                <div class="stat-value">¥{{ stats.averageSalary.toLocaleString() }}</div>
                <div class="stat-label">平均薪资</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bonus">
                <el-icon><Present /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">¥{{ stats.totalBonus.toLocaleString() }}</div>
                <div class="stat-label">奖金总额</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon deduction">
                <el-icon><Minus /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">¥{{ stats.totalDeduction.toLocaleString() }}</div>
                <div class="stat-label">扣款总额</div>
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
              <span>部门薪酬分布</span>
            </template>
            <div ref="departmentChartRef" style="height: 300px;"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>薪资构成分析</span>
            </template>
            <div ref="compositionChartRef" style="height: 300px;"></div>
          </el-card>
        </el-col>
      </el-row>
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="24">
          <el-card>
            <template #header>
              <span>月度薪酬趋势</span>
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
          <span>薪酬明细</span>
        </template>
        <el-table :data="tableData" border stripe>
          <el-table-column prop="department" label="部门" width="120" />
          <el-table-column prop="employeeCount" label="员工人数" width="100" />
          <el-table-column prop="baseSalary" label="基本工资" width="120">
            <template #default="{ row }">
              ¥{{ row.baseSalary.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="bonus" label="奖金" width="120">
            <template #default="{ row }">
              ¥{{ row.bonus.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="allowance" label="补贴" width="120">
            <template #default="{ row }">
              ¥{{ row.allowance.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="deduction" label="扣款" width="120">
            <template #default="{ row }">
              ¥{{ row.deduction.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="totalSalary" label="实发工资" width="120">
            <template #default="{ row }">
              <span class="salary-total">¥{{ row.totalSalary.toLocaleString() }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="averageSalary" label="人均薪资" width="120">
            <template #default="{ row }">
              ¥{{ row.averageSalary.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="growthRate" label="增长率" width="100">
            <template #default="{ row }">
              <span :class="getGrowthClass(row.growthRate)">
                {{ row.growthRate > 0 ? '+' : '' }}{{ row.growthRate }}%
              </span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Money, TrendCharts, Present, Minus } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 响应式数据
const selectedMonth = ref('')
const selectedDepartment = ref('')
const departmentChartRef = ref(null)
const compositionChartRef = ref(null)
const trendChartRef = ref(null)

// 统计数据
const stats = reactive({
  totalSalary: 0,
  averageSalary: 0,
  totalBonus: 0,
  totalDeduction: 0
})

// 表格数据
const tableData = ref([])

// 部门数据
const departments = ref([
  { id: 1, name: '生产部' },
  { id: 2, name: '销售部' },
  { id: 3, name: '技术部' },
  { id: 4, name: '人事部' },
  { id: 5, name: '财务部' }
])

// 方法
const getGrowthClass = (rate) => {
  if (rate > 0) return 'growth-positive'
  if (rate < 0) return 'growth-negative'
  return 'growth-zero'
}

const fetchData = async () => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 更新统计数据
    stats.totalSalary = 2450000
    stats.averageSalary = 15600
    stats.totalBonus = 320000
    stats.totalDeduction = 45000
    
    // 更新表格数据
    tableData.value = [
      {
        department: '生产部',
        employeeCount: 45,
        baseSalary: 540000,
        bonus: 68000,
        allowance: 22500,
        deduction: 12000,
        totalSalary: 618500,
        averageSalary: 13744,
        growthRate: 2.5
      },
      {
        department: '销售部',
        employeeCount: 32,
        baseSalary: 384000,
        bonus: 96000,
        allowance: 16000,
        deduction: 8000,
        totalSalary: 488000,
        averageSalary: 15250,
        growthRate: 5.2
      },
      {
        department: '技术部',
        employeeCount: 28,
        baseSalary: 420000,
        bonus: 70000,
        allowance: 14000,
        deduction: 5600,
        totalSalary: 498400,
        averageSalary: 17800,
        growthRate: 8.1
      },
      {
        department: '人事部',
        employeeCount: 15,
        baseSalary: 180000,
        bonus: 22500,
        allowance: 7500,
        deduction: 3000,
        totalSalary: 207000,
        averageSalary: 13800,
        growthRate: 1.8
      },
      {
        department: '财务部',
        employeeCount: 18,
        baseSalary: 234000,
        bonus: 31500,
        allowance: 9000,
        deduction: 3600,
        totalSalary: 270900,
        averageSalary: 15050,
        growthRate: 3.2
      }
    ]
  } catch (error) {
    console.error('获取数据失败:', error)
  }
}

const initDepartmentChart = () => {
  if (!departmentChartRef.value) return
  
  const chart = echarts.init(departmentChartRef.value)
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
        name: '薪酬分布',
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
          { value: 618500, name: '生产部' },
          { value: 488000, name: '销售部' },
          { value: 498400, name: '技术部' },
          { value: 207000, name: '人事部' },
          { value: 270900, name: '财务部' }
        ]
      }
    ]
  }
  
  chart.setOption(option)
}

const initCompositionChart = () => {
  if (!compositionChartRef.value) return
  
  const chart = echarts.init(compositionChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: ¥{c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '薪资构成',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 1758000, name: '基本工资' },
          { value: 320000, name: '奖金' },
          { value: 69000, name: '补贴' },
          { value: 45000, name: '扣款' }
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
      data: ['薪酬总额', '人均薪资']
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
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: [
      {
        type: 'value',
        name: '薪酬总额(万元)',
        position: 'left',
        axisLabel: {
          formatter: '{value}万'
        }
      },
      {
        type: 'value',
        name: '人均薪资(元)',
        position: 'right',
        axisLabel: {
          formatter: '{value}'
        }
      }
    ],
    series: [
      {
        name: '薪酬总额',
        type: 'line',
        yAxisIndex: 0,
        data: [220, 232, 201, 234, 229, 245],
        itemStyle: { color: '#409eff' }
      },
      {
        name: '人均薪资',
        type: 'line',
        yAxisIndex: 1,
        data: [14200, 14800, 13500, 15100, 14600, 15600],
        itemStyle: { color: '#67c23a' }
      }
    ]
  }
  
  chart.setOption(option)
}

const handleMonthChange = () => {
  fetchData()
  nextTick(() => {
    initDepartmentChart()
    initCompositionChart()
    initTrendChart()
  })
}

const handleDepartmentChange = () => {
  fetchData()
}

// 生命周期
onMounted(async () => {
  // 设置默认月份为当前月份
  const now = new Date()
  selectedMonth.value = now.toISOString().slice(0, 7)
  
  await fetchData()
  
  nextTick(() => {
    initDepartmentChart()
    initCompositionChart()
    initTrendChart()
  })
})
</script>

<style scoped>
.salary-stats {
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

.stat-icon.average {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-icon.bonus {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.deduction {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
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

.salary-total {
  font-weight: bold;
  color: #67c23a;
}

.growth-positive {
  color: #67c23a;
  font-weight: bold;
}

.growth-negative {
  color: #f56c6c;
  font-weight: bold;
}

.growth-zero {
  color: #909399;
}
</style>