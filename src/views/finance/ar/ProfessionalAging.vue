<template>
  <div class="professional-aging">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>应收账款账龄分析</h3>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/finance' }">财务管理</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/finance/ar' }">应收账款</el-breadcrumb-item>
          <el-breadcrumb-item>账龄分析</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="header-actions">
        <el-button @click="generateReport" :loading="generating">
          <el-icon><Refresh /></el-icon>
          生成报表
        </el-button>
        <el-button @click="exportExcel" :disabled="!reportData.length">
          <el-icon><Download /></el-icon>
          导出Excel
        </el-button>
        <el-button @click="printReport" :disabled="!reportData.length">
          <el-icon><Printer /></el-icon>
          打印
        </el-button>
      </div>
    </div>

    <!-- 查询条件 -->
    <el-card class="filter-card">
      <template #header>
        <span>查询条件</span>
      </template>
      <el-form :model="queryParams" inline>
        <el-form-item label="截止日期">
          <el-date-picker
            v-model="queryParams.asOfDate"
            type="date"
            placeholder="选择截止日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="客户分类">
          <el-select v-model="queryParams.customerType" placeholder="选择分类" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="重要客户" value="important" />
            <el-option label="一般客户" value="normal" />
            <el-option label="小客户" value="small" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input v-model="queryParams.customerName" placeholder="输入客户名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="销售部门">
          <el-select v-model="queryParams.department" placeholder="选择部门" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="销售一部" value="sales1" />
            <el-option label="销售二部" value="sales2" />
            <el-option label="销售三部" value="sales3" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额范围">
          <el-input-number v-model="queryParams.minAmount" placeholder="最小金额" :min="0" style="width: 120px" />
          <span style="margin: 0 8px">-</span>
          <el-input-number v-model="queryParams.maxAmount" placeholder="最大金额" :min="0" style="width: 120px" />
        </el-form-item>
        <el-form-item label="显示方式">
          <el-radio-group v-model="queryParams.displayMode">
            <el-radio label="detailed">明细</el-radio>
            <el-radio label="summary">汇总</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 报表内容 -->
    <div v-if="reportData.length" class="report-content">
      <!-- 报表标题 -->
      <div class="report-header">
        <h2>应收账款账龄分析表</h2>
        <div class="report-subtitle">
          <span>截止日期：{{ formatDate(queryParams.asOfDate) }}</span>
          <span style="margin-left: 30px">单位：人民币元</span>
          <span style="margin-left: 30px">制表人：{{ currentUser }}</span>
        </div>
      </div>

      <!-- 账龄分布图表 -->
      <el-row :gutter="20" class="charts-row">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>账龄分布图</span>
            </template>
            <div ref="pieChart" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>账龄趋势图</span>
            </template>
            <div ref="trendChart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 账龄汇总统计 -->
      <el-card class="summary-card">
        <template #header>
          <span>账龄汇总统计</span>
        </template>
        <el-table :data="agingSummary" border>
          <el-table-column prop="period" label="账龄期间" width="120" />
          <el-table-column prop="count" label="发票数量" width="100" align="right" />
          <el-table-column prop="amount" label="金额" width="150" align="right">
            <template #default="{ row }">
              {{ formatCurrency(row.amount) }}
            </template>
          </el-table-column>
          <el-table-column prop="percentage" label="占比" width="100" align="right">
            <template #default="{ row }">
              {{ formatPercent(row.percentage) }}
            </template>
          </el-table-column>
          <el-table-column prop="riskLevel" label="风险等级" width="100">
            <template #default="{ row }">
              <el-tag :type="getRiskTagType(row.riskLevel)">
                {{ getRiskText(row.riskLevel) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 明细数据 -->
      <el-card class="detail-card">
        <template #header>
          <div class="card-header">
            <span>账龄明细表</span>
            <div class="header-actions">
              <el-checkbox v-model="showOverdueOnly">仅显示逾期</el-checkbox>
              <el-checkbox v-model="showLargeAmountOnly">仅显示大额</el-checkbox>
            </div>
          </div>
        </template>
        
        <el-table
          :data="filteredData"
          border
          show-summary
          :summary-method="getSummaries"
          max-height="500"
        >
          <el-table-column prop="customerName" label="客户名称" width="200" fixed="left" />
          <el-table-column prop="customerType" label="客户类型" width="100">
            <template #default="{ row }">
              {{ getCustomerTypeText(row.customerType) }}
            </template>
          </el-table-column>
          <el-table-column prop="department" label="销售部门" width="120" />
          <el-table-column prop="salesperson" label="销售员" width="100" />
          <el-table-column prop="totalAmount" label="应收总额" width="120" align="right">
            <template #default="{ row }">
              {{ formatCurrency(row.totalAmount) }}
            </template>
          </el-table-column>
          <el-table-column prop="currentAmount" label="未到期" width="120" align="right">
            <template #default="{ row }">
              {{ formatCurrency(row.currentAmount) }}
            </template>
          </el-table-column>
          <el-table-column prop="within30Days" label="1-30天" width="120" align="right">
            <template #default="{ row }">
              {{ formatCurrency(row.within30Days) }}
            </template>
          </el-table-column>
          <el-table-column prop="within60Days" label="31-60天" width="120" align="right">
            <template #default="{ row }">
              {{ formatCurrency(row.within60Days) }}
            </template>
          </el-table-column>
          <el-table-column prop="within90Days" label="61-90天" width="120" align="right">
            <template #default="{ row }">
              {{ formatCurrency(row.within90Days) }}
            </template>
          </el-table-column>
          <el-table-column prop="over90Days" label="90天以上" width="120" align="right">
            <template #default="{ row }">
              <span :class="{ 'text-danger': row.over90Days > 0 }">
                {{ formatCurrency(row.over90Days) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="逾期比例" width="100" align="right">
            <template #default="{ row }">
              {{ getOverduePercentage(row) }}
            </template>
          </el-table-column>
          <el-table-column prop="creditLimit" label="信用额度" width="120" align="right">
            <template #default="{ row }">
              {{ formatCurrency(row.creditLimit) }}
            </template>
          </el-table-column>
          <el-table-column label="信用使用率" width="120" align="right">
            <template #default="{ row }">
              <el-progress
                :percentage="getCreditUsageRate(row)"
                :color="getCreditUsageColor"
                :stroke-width="6"
              />
            </template>
          </el-table-column>
          <el-table-column prop="contactPerson" label="联系人" width="120" />
          <el-table-column prop="contactPhone" label="联系电话" width="130" />
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button type="text" @click="viewCustomerDetail(row)">客户详情</el-button>
              <el-button type="text" @click="viewInvoices(row)">查看发票</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 风险分析 -->
      <el-row :gutter="20" class="risk-analysis">
        <el-col :span="8">
          <el-card>
            <template #header>
              <span>高风险客户TOP10</span>
            </template>
            <div class="risk-list">
              <div v-for="(customer, index) in highRiskCustomers" :key="customer.id" class="risk-item">
                <div class="risk-rank">{{ index + 1 }}</div>
                <div class="risk-info">
                  <div class="risk-name">{{ customer.customerName }}</div>
                  <div class="risk-amount">{{ formatCurrency(customer.overdueAmount) }}</div>
                </div>
                <div class="risk-percentage">
                  {{ formatPercent(customer.overdueRate) }}
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card>
            <template #header>
              <span>大额逾期</span>
            </template>
            <div class="large-overdue">
              <div class="overdue-count">
                <div class="count-number">{{ largeOverdueCount }}</div>
                <div class="count-label">大额逾期笔数</div>
              </div>
              <div class="overdue-amount">
                <div class="amount-number">{{ formatCurrency(largeOverdueAmount) }}</div>
                <div class="amount-label">大额逾期金额</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card>
            <template #header>
              <span>催收建议</span>
            </template>
            <div class="collection-suggestions">
              <div v-for="suggestion in collectionSuggestions" :key="suggestion.id" class="suggestion-item">
                <el-icon :color="suggestion.priority === 'high' ? '#f56c6c' : '#e6a23c'">
                  <WarningFilled />
                </el-icon>
                <span>{{ suggestion.content }}</span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 空状态 -->
    <el-empty v-else description="请设置查询条件并点击生成报表" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { receivablesApi } from '@/services/api'
import {
  Refresh, Download, Printer, WarningFilled
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const generating = ref(false)
const showOverdueOnly = ref(false)
const showLargeAmountOnly = ref(false)
const reportData = ref([])
const currentUser = '当前用户'

// 查询参数
const queryParams = reactive({
  asOfDate: new Date().toISOString().split('T')[0],
  customerType: '',
  customerName: '',
  department: '',
  minAmount: null,
  maxAmount: null,
  displayMode: 'detailed'
})

// 图表实例
let pieChartInstance = null
let trendChartInstance = null
const pieChart = ref(null)
const trendChart = ref(null)

// 账龄汇总数据
const agingSummary = computed(() => {
  if (!reportData.value.length) return []
  
  const total = reportData.value.reduce((sum, item) => sum + (item.totalAmount || 0), 0)
  
  return [
    {
      period: '未到期',
      count: reportData.value.filter(item => item.currentAmount > 0).length,
      amount: reportData.value.reduce((sum, item) => sum + (item.currentAmount || 0), 0),
      percentage: total > 0 ? reportData.value.reduce((sum, item) => sum + (item.currentAmount || 0), 0) / total : 0,
      riskLevel: 'low'
    },
    {
      period: '1-30天',
      count: reportData.value.filter(item => item.within30Days > 0).length,
      amount: reportData.value.reduce((sum, item) => sum + (item.within30Days || 0), 0),
      percentage: total > 0 ? reportData.value.reduce((sum, item) => sum + (item.within30Days || 0), 0) / total : 0,
      riskLevel: 'medium'
    },
    {
      period: '31-60天',
      count: reportData.value.filter(item => item.within60Days > 0).length,
      amount: reportData.value.reduce((sum, item) => sum + (item.within60Days || 0), 0),
      percentage: total > 0 ? reportData.value.reduce((sum, item) => sum + (item.within60Days || 0), 0) / total : 0,
      riskLevel: 'high'
    },
    {
      period: '61-90天',
      count: reportData.value.filter(item => item.within90Days > 0).length,
      amount: reportData.value.reduce((sum, item) => sum + (item.within90Days || 0), 0),
      percentage: total > 0 ? reportData.value.reduce((sum, item) => sum + (item.within90Days || 0), 0) / total : 0,
      riskLevel: 'high'
    },
    {
      period: '90天以上',
      count: reportData.value.filter(item => item.over90Days > 0).length,
      amount: reportData.value.reduce((sum, item) => sum + (item.over90Days || 0), 0),
      percentage: total > 0 ? reportData.value.reduce((sum, item) => sum + (item.over90Days || 0), 0) / total : 0,
      riskLevel: 'severe'
    }
  ]
})

// 高风险客户
const highRiskCustomers = computed(() => {
  return [...reportData.value]
    .filter(item => (item.within30Days + item.within60Days + item.within90Days + item.over90Days) > 0)
    .sort((a, b) => {
      const aOverdue = a.within30Days + a.within60Days + a.within90Days + a.over90Days
      const bOverdue = b.within30Days + b.within60Days + b.within90Days + b.over90Days
      return bOverdue - aOverdue
    })
    .slice(0, 10)
    .map(customer => {
      const overdueAmount = customer.within30Days + customer.within60Days + customer.within90Days + customer.over90Days
      return {
        ...customer,
        overdueAmount,
        overdueRate: customer.totalAmount > 0 ? overdueAmount / customer.totalAmount : 0
      }
    })
})

// 大额逾期统计
const largeOverdueCount = computed(() => {
  return reportData.value.filter(item => {
    const overdue = item.within30Days + item.within60Days + item.within90Days + item.over90Days
    return overdue > 100000 // 大于10万元
  }).length
})

const largeOverdueAmount = computed(() => {
  return reportData.value.reduce((sum, item) => {
    const overdue = item.within30Days + item.within60Days + item.within90Days + item.over90Days
    return sum + (overdue > 100000 ? overdue : 0)
  }, 0)
})

// 催收建议
const collectionSuggestions = computed(() => {
  return [
    { id: 1, content: '联系90天以上逾期客户，制定还款计划', priority: 'high' },
    { id: 2, content: '对大额逾期客户进行实地走访', priority: 'high' },
    { id: 3, content: '更新客户信用评级，调整信用额度', priority: 'medium' },
    { id: 4, content: '加强61-90天逾期客户的催收力度', priority: 'medium' }
  ]
})

// 过滤后的数据
const filteredData = computed(() => {
  let data = [...reportData.value]
  
  if (showOverdueOnly.value) {
    data = data.filter(item => {
      return item.within30Days + item.within60Days + item.within90Days + item.over90Days > 0
    })
  }
  
  if (showLargeAmountOnly.value) {
    data = data.filter(item => item.totalAmount > 500000) // 大于50万元
  }
  
  return data
})

// 格式化函数
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

const formatCurrency = (amount) => {
  if (!amount) return '¥0.00'
  return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`
}

const formatPercent = (value) => {
  if (!value) return '0.00%'
  return `${(value * 100).toFixed(2)}%`
}

const getCustomerTypeText = (type) => {
  const typeMap = {
    important: '重要客户',
    normal: '一般客户',
    small: '小客户'
  }
  return typeMap[type] || type
}

const getRiskTagType = (level) => {
  const typeMap = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
    severe: 'danger'
  }
  return typeMap[level] || 'info'
}

const getRiskText = (level) => {
  const textMap = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
    severe: '严重风险'
  }
  return textMap[level] || level
}

const getOverduePercentage = (row) => {
  if (!row.totalAmount) return '0.00%'
  const overdue = row.within30Days + row.within60Days + row.within90Days + row.over90Days
  return formatPercent(overdue / row.totalAmount)
}

const getCreditUsageRate = (row) => {
  if (!row.creditLimit) return 0
  return Math.round((row.totalAmount / row.creditLimit) * 100)
}

const getCreditUsageColor = (rate) => {
  if (rate > 80) return '#f56c6c'
  if (rate > 60) return '#e6a23c'
  return '#67c23a'
}

// 表格合计
const getSummaries = (param) => {
  const { columns, data } = param
  const sums = []
  
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '总计'
      return
    }
    
    const values = data.map(item => Number(item[column.property]) || 0)
    if (!values.every(value => Number.isNaN(value))) {
      const sum = values.reduce((prev, curr) => prev + curr, 0)
      if (index >= 5 && index <= 10) { // 金额列
        sums[index] = formatCurrency(sum)
      } else if (index === 11) { // 逾期比例
        const totalAmount = data.reduce((prev, curr) => prev + (curr.totalAmount || 0), 0)
        const overdueAmount = data.reduce((prev, curr) => {
          return prev + (curr.within30Days || 0) + (curr.within60Days || 0) + 
                 (curr.within90Days || 0) + (curr.over90Days || 0)
        }, 0)
        sums[index] = totalAmount ? formatPercent(overdueAmount / totalAmount) : '0.00%'
      } else {
        sums[index] = ''
      }
    } else {
      sums[index] = ''
    }
  })
  
  return sums
}

// 生成报表
const generateReport = async () => {
  generating.value = true
  try {
    const response = await receivablesApi.getAgingAnalysis(queryParams)
    reportData.value = response.data
    
    nextTick(() => {
      initCharts()
    })
  } catch (error) {
    console.error('生成账龄报表失败:', error)
    ElMessage.error('生成账龄报表失败')
  } finally {
    generating.value = false
  }
}

// 初始化图表
const initCharts = () => {
  initPieChart()
  initTrendChart()
}

// 初始化饼图
const initPieChart = () => {
  if (!pieChart.value) return
  
  if (pieChartInstance) {
    pieChartInstance.dispose()
  }
  
  pieChartInstance = echarts.init(pieChart.value)
  
  const data = agingSummary.value.map(item => ({
    name: item.period,
    value: item.amount
  }))
  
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
        name: '账龄分布',
        type: 'pie',
        radius: ['40%', '70%'],
        data,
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
  
  pieChartInstance.setOption(option)
}

// 初始化趋势图
const initTrendChart = () => {
  if (!trendChart.value) return
  
  if (trendChartInstance) {
    trendChartInstance.dispose()
  }
  
  trendChartInstance = echarts.init(trendChart.value)
  
  // 模拟历史趋势数据
  const dates = []
  const overdueData = []
  for (let i = 5; i >= 0; i--) {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    dates.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
    overdueData.push(Math.random() * 1000000 + 500000)
  }
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: dates
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: value => formatCurrency(value)
      }
    },
    series: [
      {
        name: '逾期金额',
        type: 'line',
        data: overdueData,
        smooth: true,
        itemStyle: { color: '#f56c6c' }
      }
    ]
  }
  
  trendChartInstance.setOption(option)
}

// 导出Excel
const exportExcel = async () => {
  try {
    await receivablesApi.exportAgingAnalysis(queryParams)
    ElMessage.success('报表导出成功')
  } catch (error) {
    console.error('导出Excel失败:', error)
    ElMessage.error('导出Excel失败')
  }
}

// 打印报表
const printReport = () => {
  window.print()
}

// 查看客户详情
const viewCustomerDetail = (customer) => {
  router.push(`/finance/ar/customer/${customer.customerId}`)
}

// 查看发票
const viewInvoices = (customer) => {
  router.push(`/finance/ar/invoices?customerId=${customer.customerId}`)
}

// 页面加载
onMounted(() => {
  // 窗口大小变化时重绘图表
  window.addEventListener('resize', () => {
    if (pieChartInstance) pieChartInstance.resize()
    if (trendChartInstance) trendChartInstance.resize()
  })
})
</script>

<style scoped>
.professional-aging {
  padding: 20px;
  background: #f5f7fa;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.header-left h3 {
  margin: 0 0 8px 0;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.filter-card {
  margin-bottom: 20px;
}

.report-content {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.report-header {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #ebeef5;
}

.report-header h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.report-subtitle {
  color: #606266;
  font-size: 14px;
}

.charts-row {
  margin-bottom: 20px;
}

.chart-container {
  height: 300px;
}

.summary-card {
  margin-bottom: 20px;
}

.detail-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 16px;
}

.risk-analysis {
  margin-bottom: 20px;
}

.risk-list {
  max-height: 300px;
  overflow-y: auto;
}

.risk-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #ebeef5;
}

.risk-item:last-child {
  border-bottom: none;
}

.risk-rank {
  width: 30px;
  height: 30px;
  background: #f56c6c;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-right: 12px;
}

.risk-info {
  flex: 1;
}

.risk-name {
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.risk-amount {
  color: #f56c6c;
  font-weight: bold;
}

.risk-percentage {
  color: #e6a23c;
  font-weight: bold;
}

.large-overdue {
  text-align: center;
  padding: 20px 0;
}

.overdue-count, .overdue-amount {
  margin-bottom: 20px;
}

.count-number, .amount-number {
  font-size: 28px;
  font-weight: bold;
  color: #f56c6c;
  margin-bottom: 4px;
}

.count-label, .amount-label {
  color: #909399;
  font-size: 14px;
}

.collection-suggestions {
  max-height: 300px;
  overflow-y: auto;
}

.suggestion-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #ebeef5;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item .el-icon {
  margin-right: 8px;
}

.suggestion-item span {
  color: #303133;
  font-size: 14px;
}

.text-danger {
  color: #f56c6c;
}

/* 打印样式 */
@media print {
  .page-header, .filter-card, .header-actions {
    display: none;
  }
  
  .professional-aging {
    padding: 0;
    background: white;
  }
  
  .report-content {
    box-shadow: none;
    border: none;
    padding: 0;
  }
  
  .charts-row {
    page-break-before: always;
  }
  
  .risk-analysis {
    page-break-before: always;
  }
}
</style>