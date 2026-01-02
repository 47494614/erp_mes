<template>
  <div class="personnel-stats">
    <!-- 查询条件 -->
    <el-form :model="searchForm" inline class="search-form">
      <el-form-item label="统计时间">
        <el-date-picker
          v-model="searchForm.dateRange"
          type="monthrange"
          range-separator="至"
          start-placeholder="开始月份"
          end-placeholder="结束月份"
          format="YYYY-MM"
          value-format="YYYY-MM"
          @change="handleSearch"
        />
      </el-form-item>
      <el-form-item label="部门">
        <el-tree-select style="width: 120px;"
                    v-model="searchForm.department"
                    :data="departmentTree"
                    :props="defaultProps"
                    check-strictly
                    node-key="id"
                    placeholder="请选择部门"
                  />
        
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon>查询
        </el-button>
        <el-button @click="handleReset">
          <el-icon><Refresh /></el-icon>重置
        </el-button>
      </el-form-item>
    </el-form>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalEmployees }}</div>
              <div class="stat-label">总人数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon active">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.activeEmployees }}</div>
              <div class="stat-label">在职人数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon new">
              <el-icon><Plus /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.newEmployees }}</div>
              <div class="stat-label">本月新增</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon leave">
              <el-icon><Minus /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.leftEmployees }}</div>
              <div class="stat-label">本月离职</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>部门人员分布</span>
          </template>
          <div ref="departmentChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>人员结构分析</span>
          </template>
          <div ref="structureChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>人员流动趋势</span>
          </template>
          <div ref="trendChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>年龄分布</span>
          </template>
          <div ref="ageChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细数据表格 -->
    <el-card class="data-table">
      <template #header>
        <div class="table-header">
          <span>人员明细</span>
          <el-button type="success" size="small" @click="handleExport">
            <el-icon><Download /></el-icon>导出
          </el-button>
        </div>
      </template>

      <el-table :data="personnelList" stripe v-loading="loading">
        <el-table-column prop="deptName" label="部门" width="120" />
        <el-table-column prop="user_name" label="姓名" width="100" />
        <el-table-column prop="jobName" label="职位" width="120" />
        <el-table-column prop="sex" label="性别" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.sex === '1' ? 'primary' : 'success'">
              {{ parseInt(row.sex) === 1 ? '男' : '女'}}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="age" label="年龄" width="80" align="center" />
        <el-table-column prop="education" label="学历" width="100" >
          <template #default="{ row }">
            {{ getEdutionText(row.education) }}
          </template>
        </el-table-column>
        <el-table-column prop="work_years" label="工龄" width="80" align="center">
          <template #default="{ row }">
            {{ row.work_years }} 年
          </template>
        </el-table-column>
        <el-table-column prop="work_date" label="入职日期" width="120" >
          <template #default="{ row }">
            {{ formatDate(row.work_date) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status===1 ? 'success' : 'danger'">
              {{ row.status===1 ? '在职' : '离职'}}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="base_wage" label="月薪" width="120" align="right">
          <template #default="{ row }">
            ¥{{ formatMoney(row.base_wage) }}
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          :current-page="pagination.page"
          :page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Download, User, UserFilled, Plus, Minus } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { handleTree } from '../../../utils/tree';
import { hrApi,api,staffApi } from '@/services/api'
import { formatDate,formatDateTime,getDaysBetween } from '@/utils/date';
// 响应式数据
const departmentTree = ref([]);
const departmentList = ref([]);
const loading = ref(false)
const departmentChart = ref(null)
const structureChart = ref(null)
const trendChart = ref(null)
const ageChart = ref(null)

// 图表实例
let departmentChartInstance = null
let structureChartInstance = null
let trendChartInstance = null
let ageChartInstance = null

// 搜索表单
const searchForm = reactive({
  dateRange: [],
  department: ''
})

// 统计数据
const stats = reactive({
  totalEmployees: 0,
  activeEmployees: 0,
  newEmployees: 0,
  leftEmployees: 0
})
const agesStatsList = ref([]);
const deptStatsList = ref([]);
// 分页
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 人员列表
const personnelList = ref([])
const loadDepartments = async () => {
  loading.value = true;
  try {
    
    const response = await api.get('/system/departments', {  });
    departmentList.value = response.data;
    // 确保我们处理的是数组数据
    let responseData = handleTree(response.data);
    console.log('Department response:', responseData);
    
    // 处理不同的响应数据格式
    if (Array.isArray(responseData)) {
      departmentTree.value = responseData;
    } else if (responseData && responseData.data && Array.isArray(responseData.data)) {
      // 如果数据在data字段中
      departmentTree.value = responseData.data;
    } else if (responseData && responseData.list && Array.isArray(responseData.list)) {
      // 如果数据在list字段中
      departmentTree.value = responseData.list;
    } else {
      console.error('Expected array but got:', typeof responseData, responseData);
      departmentTree.value = []; // 确保是空数组而不是null或undefined
    }
    
    console.log('Set departmentTree:', departmentTree.value);
  } catch (error) {
    console.error('加载部门列表失败:', error);
    departmentTree.value = [{ id: 0, name: '顶级部门', children: [] }];
  } finally {
    loading.value = false;
  }
};

const getStatitics= async () => { 
  try {
  const response = await staffApi.getStatitics();
  Object.assign(stats, response.data.data);
  Object.keys(response.data.ages).forEach(key => {
    agesStatsList.value.push(response.data.ages[key]);
  });
  //agesStatsList.value = response.data.ages;
  console.log('agesStatsList:', agesStatsList.value);
  deptStatsList.value = response.data.depts;
  } catch (error) {
    console.error('获取统计数据失败:', error);
  }
};
// 方法
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      limit: pagination.size,
      deptId: searchForm.department
    };
    const response = await staffApi.getList(params);
    let responseData = response.data.items;
    personnelList.value = responseData
    pagination.total = response.data.total
    // TODO: 调用API获取数据
    // const response = await hrApi.getPersonnelStats({
    //   page: pagination.page,
    //   size: pagination.size,
    //   ...searchForm
    // })
    
    // 模拟数据
    
    // Object.assign(stats, mockData.stats)
    // personnelList.value = mockData.items
    // pagination.total = mockData.total
    
    // 绘制图表
    await nextTick()
    drawCharts()
  } catch (error) {
    ElMessage.error('获取数据失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

const drawCharts = () => {
  drawDepartmentChart()
  drawStructureChart()
  drawTrendChart()
  drawAgeChart()
}

const drawDepartmentChart = () => {
  if (!departmentChart.value) return
  
  if (departmentChartInstance) {
    departmentChartInstance.dispose()
  }
  
  departmentChartInstance = echarts.init(departmentChart.value)
  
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
        name: '部门人员',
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
        data: deptStatsList.value.map(item => ({
          name: item.name,
          value: parseInt(item.value)
        }))
      }
    ]
  }
  
  departmentChartInstance.setOption(option)
}

const drawStructureChart = () => {
  if (!structureChart.value) return
  
  if (structureChartInstance) {
    structureChartInstance.dispose()
  }
  
  structureChartInstance = echarts.init(structureChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['正式工', '临时工', '实习生']
    },
    xAxis: {
      type: 'category',
      data: departmentList.value.map(item => item.name)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '正式工',
        type: 'bar',
        stack: 'total',
        data: [35, 22, 30, 18, 15, 6]
      },
      {
        name: '临时工',
        type: 'bar',
        stack: 'total',
        data: [8, 4, 3, 2, 2, 1]
      },
      {
        name: '实习生',
        type: 'bar',
        stack: 'total',
        data: [2, 2, 2, 2, 1, 1]
      }
    ]
  }
  
  structureChartInstance.setOption(option)
}

const drawTrendChart = () => {
  if (!trendChart.value) return
  
  if (trendChartInstance) {
    trendChartInstance.dispose()
  }
  
  trendChartInstance = echarts.init(trendChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['入职人数', '离职人数', '在职人数']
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
        name: '入职人数',
        type: 'line',
        data: [5, 8, 12, 6, 9, 8]
      },
      {
        name: '离职人数',
        type: 'line',
        data: [2, 3, 4, 2, 5, 3]
      },
      {
        name: '在职人数',
        type: 'line',
        data: [145, 150, 158, 162, 166, 171]
      }
    ]
  }
  
  trendChartInstance.setOption(option)
}

const drawAgeChart = () => {
  if (!ageChart.value) return
  
  if (ageChartInstance) {
    ageChartInstance.dispose()
  }
  
  ageChartInstance = echarts.init(ageChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: ['20-25岁', '26-30岁', '31-35岁', '36-40岁', '41-45岁', '46-50岁', '50岁以上']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '人数',
        type: 'bar',
        data: agesStatsList.value, 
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
  
  ageChartInstance.setOption(option)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  Object.assign(searchForm, {
    dateRange: [],
    department: ''
  })
  handleSearch()
}

const handleExport = () => {
  // TODO: 导出功能
  ElMessage.info('导出功能开发中...')
}

const handleSizeChange = (size) => {
  pagination.size = size
  fetchData()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  fetchData()
}

const formatMoney = (amount) => {
  return new Intl.NumberFormat('zh-CN').format(amount)
}

const getEdutionText = (edu) => {
  const eduMap = {
    '1': '小学',
    '2': '初中',
    '3': '高中',
    '4': '专科',
    '5': '本科',
    '6': '研究生',
    '7': '博士',
  }
  return eduMap[edu] || '未知'
}
const getStatusType = (status) => {
  const types = {
    '在职': 'success',
    '离职': 'danger',
    '休假': 'warning',
    '试用': 'info'
  }
  return types[status] || ''
}

const getStatusText = (status) => {
  return status || '未知'
}

const refresh = () => {
  fetchData()
}

// 生命周期
onMounted(() => {
  getStatitics();
  loadDepartments();
  fetchData()
  
  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    departmentChartInstance?.resize()
    structureChartInstance?.resize()
    trendChartInstance?.resize()
    ageChartInstance?.resize()
  })
})

// 暴露方法给父组件
defineExpose({
  refresh
})
</script>

<style scoped>
.personnel-stats {
  padding: 20px;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 4px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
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
  font-size: 24px;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.stat-icon.active {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.stat-icon.new {
  background: linear-gradient(135deg, #4facfe, #00f2fe);
}

.stat-icon.leave {
  background: linear-gradient(135deg, #43e97b, #38f9d7);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

.chart-section {
  margin-bottom: 20px;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.data-table {
  margin-top: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}
</style>