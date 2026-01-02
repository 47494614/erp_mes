<template>
  <div class="attendance-stats">
    <div class="stats-header">
      <h3>考勤统计</h3>
      <div class="filter-controls">
        <el-date-picker
          v-model="dateRange"
          type="monthrange"
          range-separator="至"
          start-placeholder="开始月份"
          end-placeholder="结束月份"
          format="YYYY-MM"
          value-format="YYYY-MM"
          @change="handleDateChange"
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
              <div class="stat-icon attendance">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.totalEmployees }}</div>
                <div class="stat-label">应出勤人数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon normal">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.normalCount }}</div>
                <div class="stat-label">正常出勤</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon late">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.lateCount }}</div>
                <div class="stat-label">迟到次数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon absent">
                <el-icon><Warning /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.absentCount }}</div>
                <div class="stat-label">缺勤次数</div>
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
              <span>月度考勤趋势</span>
            </template>
            <div ref="trendChartRef" style="height: 300px;"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>部门考勤对比</span>
            </template>
            <div ref="departmentChartRef" style="height: 300px;"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 详细表格 -->
    <div class="table-section">
      <el-card>
        <template #header>
          <span>考勤明细</span>
        </template>
        <el-table :data="tableData" border stripe>
          <el-table-column prop="department" label="部门" width="120" />
          <el-table-column prop="employeeCount" label="员工人数" width="100" />
          <el-table-column prop="workDays" label="工作日数" width="100" />
          <el-table-column prop="attendanceDays" label="出勤天数" width="100" />
          <el-table-column prop="lateDays" label="迟到天数" width="100" />
          <el-table-column prop="earlyDays" label="早退天数" width="100" />
          <el-table-column prop="leaveDays" label="请假天数" width="100" />
          <el-table-column prop="absentDays" label="缺勤天数" width="100" />
          <el-table-column prop="attendanceRate" label="出勤率" width="100">
            <template #default="{ row }">
              <el-progress
                :percentage="row.attendanceRate"
                :color="getProgressColor(row.attendanceRate)"
                :stroke-width="8"
              />
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { User, CircleCheck, Clock, Warning } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 响应式数据
const dateRange = ref([])
const selectedDepartment = ref('')
const trendChartRef = ref(null)
const departmentChartRef = ref(null)

// 统计数据
const stats = reactive({
  totalEmployees: 0,
  normalCount: 0,
  lateCount: 0,
  absentCount: 0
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
    stats.totalEmployees = 156
    stats.normalCount = 3420
    stats.lateCount = 85
    stats.absentCount = 12
    
    // 更新表格数据
    tableData.value = [
      {
        department: '生产部',
        employeeCount: 45,
        workDays: 22,
        attendanceDays: 950,
        lateDays: 25,
        earlyDays: 8,
        leaveDays: 12,
        absentDays: 5,
        attendanceRate: 95.5
      },
      {
        department: '销售部',
        employeeCount: 32,
        workDays: 22,
        attendanceDays: 680,
        lateDays: 18,
        earlyDays: 6,
        leaveDays: 10,
        absentDays: 3,
        attendanceRate: 96.6
      },
      {
        department: '技术部',
        employeeCount: 28,
        workDays: 22,
        attendanceDays: 590,
        lateDays: 12,
        earlyDays: 4,
        leaveDays: 8,
        absentDays: 2,
        attendanceRate: 95.7
      },
      {
        department: '人事部',
        employeeCount: 15,
        workDays: 22,
        attendanceDays: 320,
        lateDays: 8,
        earlyDays: 2,
        leaveDays: 5,
        absentDays: 1,
        attendanceRate: 96.8
      },
      {
        department: '财务部',
        employeeCount: 18,
        workDays: 22,
        attendanceDays: 380,
        lateDays: 10,
        earlyDays: 3,
        leaveDays: 6,
        absentDays: 1,
        attendanceRate: 96.2
      }
    ]
  } catch (error) {
    console.error('获取数据失败:', error)
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  const chart = echarts.init(trendChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['正常出勤', '迟到', '早退', '缺勤']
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
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '正常出勤',
        type: 'line',
        stack: 'Total',
        data: [3200, 3320, 3010, 3340, 3290, 3420],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '迟到',
        type: 'line',
        stack: 'Total',
        data: [120, 132, 101, 134, 90, 85],
        itemStyle: { color: '#e6a23c' }
      },
      {
        name: '早退',
        type: 'line',
        stack: 'Total',
        data: [62, 52, 45, 58, 42, 38],
        itemStyle: { color: '#f56c6c' }
      },
      {
        name: '缺勤',
        type: 'line',
        stack: 'Total',
        data: [15, 12, 18, 10, 14, 12],
        itemStyle: { color: '#909399' }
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
      data: ['正常', '迟到', '早退', '缺勤']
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
        name: '正常',
        type: 'bar',
        stack: 'total',
        data: [950, 680, 590, 320, 380],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '迟到',
        type: 'bar',
        stack: 'total',
        data: [25, 18, 12, 8, 10],
        itemStyle: { color: '#e6a23c' }
      },
      {
        name: '早退',
        type: 'bar',
        stack: 'total',
        data: [8, 6, 4, 2, 3],
        itemStyle: { color: '#f56c6c' }
      },
      {
        name: '缺勤',
        type: 'bar',
        stack: 'total',
        data: [5, 3, 2, 1, 1],
        itemStyle: { color: '#909399' }
      }
    ]
  }
  
  chart.setOption(option)
}

const handleDateChange = () => {
  fetchData()
  nextTick(() => {
    initTrendChart()
    initDepartmentChart()
  })
}

const handleDepartmentChange = () => {
  fetchData()
}

// 生命周期
onMounted(async () => {
  await fetchData()
  
  nextTick(() => {
    initTrendChart()
    initDepartmentChart()
  })
})
</script>

<style scoped>
.attendance-stats {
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

.stat-icon.attendance {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.normal {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-icon.late {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.absent {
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
</style>