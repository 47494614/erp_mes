<template>
  <div class="sales-statistics">
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            @change="handleDateRangeChange"
          />
        </el-form-item>
        <el-form-item label="客户">
          <el-select
            v-model="filterForm.customerId"
            placeholder="选择客户"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="customer in customers"
              :key="customer.id"
              :label="customer.name"
              :value="customer.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadStatistics">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="resetFilter">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button type="success" @click="exportStatistics">
            <el-icon><Download /></el-icon>
            导出报表
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 概览卡片 -->
    <el-row :gutter="20" class="overview-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="30"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.total_orders }}</div>
              <div class="stat-label">总订单数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="30"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.total_customers }}</div>
              <div class="stat-label">客户数量</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="30"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ formatAmount(overview.total_amount) }}</div>
              <div class="stat-label">总销售额</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="30"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              
                <div class="stat-value" :class="{ 'growth-positive': overview.growth_rate > 0, 'growth-negative': overview.growth_rate < 0 }">
                  {{ overview.growth_rate > 0 ? '+' : '' }}{{ overview.growth_rate }}%
                </div>
                <el-tooltip
                  class="box-item"
                  effect="dark"
                  content="与上月销售额上月相比"
                  placement="top-start"
                >
                  <div class="stat-label">环比增长</div>
                </el-tooltip>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card title="月度销售趋势">
          <template #header>
            <span>月度销售趋势</span>
          </template>
          <div ref="monthlyTrendChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card title="产品销售排行">
          <template #header>
            <span>产品销售排行（TOP 10）</span>
          </template>
          <div ref="productRankingChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-section">
      <el-col :span="12">
        <el-card title="客户销售排行">
          <template #header>
            <span>客户销售排行（TOP 10）</span>
          </template>
          <div ref="customerRankingChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card title="订单状态分布">
          <template #header>
            <span>订单状态分布</span>
          </template>
          <div ref="statusDistributionChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据表格 -->
    <el-card title="详细数据" class="data-table-section">
      <template #header>
        <span>详细数据</span>
        <el-tabs v-model="activeTab" @tab-change="handleTabChange" class="data-tabs">
          <el-tab-pane label="产品销售明细" name="products"></el-tab-pane>
          <el-tab-pane label="客户销售明细" name="customers"></el-tab-pane>
          <el-tab-pane label="每日销售数据" name="daily"></el-tab-pane>
        </el-tabs>
      </template>

      <!-- 产品销售明细 -->
      <div v-show="activeTab === 'products'">
        <el-table :data="topProducts" stripe>
          <el-table-column prop="product_code" label="产品编码" width="120" />
          <el-table-column prop="product_name" label="产品名称" width="200" />
          <el-table-column prop="total_quantity" label="销售数量" width="100" align="right" />
          <el-table-column prop="total_amount" label="销售金额" width="120" align="right">
            <template #default="{ row }">
              ¥{{ formatAmount(row.total_amount) }}
            </template>
          </el-table-column>
          <el-table-column prop="order_count" label="订单数" width="80" align="right" />
        </el-table>
      </div>

      <!-- 客户销售明细 -->
      <div v-show="activeTab === 'customers'">
        <el-table :data="topCustomers" stripe>
          <el-table-column prop="customer_name" label="客户名称" width="200" />
          <el-table-column prop="order_count" label="订单数" width="100" align="right" />
          <el-table-column prop="total_amount" label="销售金额" width="150" align="right">
            <template #default="{ row }">
              ¥{{ formatAmount(row.total_amount) }}
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 每日销售数据 -->
      <div v-show="activeTab === 'daily'">
        <el-table :data="dailySales" stripe max-height="400">
          <el-table-column prop="date" label="日期" width="120" >
            <template #default="{ row }">
              {{ formatDate(row.date) }}
            </template>
          </el-table-column>
          <el-table-column prop="order_count" label="订单数" width="100" align="right" />
          <el-table-column prop="total_amount" label="销售金额" width="150" align="right">
            <template #default="{ row }">
              ¥{{ formatAmount(row.total_amount) }}
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Download, Document, User, Money, TrendCharts } from '@element-plus/icons-vue'
import { salesApi,baseDataApi } from '@/services/api'
import * as echarts from 'echarts'
import { formatDate } from '@/utils/date';
import { getSalesStatusText, getSalesStatusColor } from '@/constants/status'
// 响应式数据
const filterForm = reactive({
  startDate: '',
  endDate: '',
  customerId: ''
})

const dateRange = ref([])
const customers = ref([])
const overview = ref({
  total_orders: 0,
  total_customers: 0,
  total_amount: 0,
  avg_order_amount: 0,
  growth_rate: 0
})

const activeTab = ref('products')
const topProducts = ref([])
const topCustomers = ref([])
const dailySales = ref([])
const monthlyTrend = ref([])
const statusDistribution = ref([])

// 图表引用
const monthlyTrendChart = ref(null)
const productRankingChart = ref(null)
const customerRankingChart = ref(null)
const statusDistributionChart = ref(null)

// 加载统计数据
const loadStatistics = async () => {
  try {
    const params = {
      ...filterForm,
      startDate: filterForm.startDate || '',
      endDate: filterForm.endDate || ''
    }
    
    const response = await salesApi.getSalesStatistics(params)
    const data = response.data
    
    // 更新概览数据
    overview.value = data.overview
    
    // 更新详细数据
    topProducts.value = data.top_products
    topCustomers.value = data.top_customers
    dailySales.value = data.daily_sales
    monthlyTrend.value = data.monthly_trend
    statusDistribution.value = data.status_distribution
    
    // 等待DOM更新后绘制图表
    await nextTick()
    renderCharts()
    
  } catch (error) {
    console.error('获取销售统计数据失败:', error)
    ElMessage.error('获取销售统计数据失败')
  }
}

// 绘制图表
const renderCharts = () => {
  // 月度销售趋势图
  if (monthlyTrendChart.value) {
    const monthlyChart = echarts.init(monthlyTrendChart.value)
    const option = {
      title: {
        text: '月度销售趋势'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross'
        }
      },
      legend: {
        data: ['订单数', '销售额']
      },
      xAxis: {
        type: 'category',
        data: monthlyTrend.value.map(item => item.month)
      },
      yAxis: [
        {
          type: 'value',
          name: '订单数',
          position: 'left'
        },
        {
          type: 'value',
          name: '销售额（元）',
          position: 'right'
        }
      ],
      series: [
        {
          name: '订单数',
          type: 'line',
          data: monthlyTrend.value.map(item => item.order_count),
          smooth: true
        },
        {
          name: '销售额',
          type: 'bar',
          yAxisIndex: 1,
          data: monthlyTrend.value.map(item => item.total_amount),
          itemStyle: {
            color: '#409EFF'
          }
        }
      ]
    }
    monthlyChart.setOption(option)
  }
  
  // 产品销售排行图
  if (productRankingChart.value) {
    const productChart = echarts.init(productRankingChart.value)
    const option = {
      title: {
        text: '产品销售排行'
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
        data: topProducts.value.map(item => item.product_name)
      },
      series: [
        {
          name: '销售数量',
          type: 'bar',
          data: topProducts.value.map(item => item.total_quantity),
          itemStyle: {
            color: '#67C23A'
          }
        }
      ]
    }
    productChart.setOption(option)
  }
  
  // 客户销售排行图
  if (customerRankingChart.value) {
    const customerChart = echarts.init(customerRankingChart.value)
    const option = {
      title: {
        text: '客户销售排行'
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
        data: topCustomers.value.map(item => item.customer_name)
      },
      series: [
        {
          name: '销售金额',
          type: 'bar',
          data: topCustomers.value.map(item => item.total_amount),
          itemStyle: {
            color: '#E6A23C'
          }
        }
      ]
    }
    customerChart.setOption(option)
  }
  
  // 订单状态分布图
  if (statusDistributionChart.value) {
    const statusChart = echarts.init(statusDistributionChart.value)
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
          name: '订单状态',
          type: 'pie',
          radius: '50%',
          data: statusDistribution.value.map(item => ({
            name: getSalesStatusText(item.status),
            value: item.count
          })),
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
    statusChart.setOption(option)
  }
}

// 处理日期范围变化
const handleDateRangeChange = (dates) => {
  if (dates) {
    filterForm.startDate = dates[0]
    filterForm.endDate = dates[1]
  } else {
    filterForm.startDate = ''
    filterForm.endDate = ''
  }
}

// 重置筛选条件
const resetFilter = () => {
  dateRange.value = []
  filterForm.startDate = ''
  filterForm.endDate = ''
  filterForm.customerId = ''
  loadStatistics()
}

// 导出统计数据
const exportStatistics = async () => {
  try {
    const params = {
      ...filterForm,
      startDate: filterForm.startDate || '',
      endDate: filterForm.endDate || ''
    }
    
    const response = await salesApi.exportSalesStatistics(params)
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `销售统计报表_${new Date().toISOString().split('T')[0]}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// 处理标签页切换
const handleTabChange = (tabName) => {
  activeTab.value = tabName
}

// 格式化金额
const formatAmount = (amount) => {
  return parseFloat(amount || 0).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 加载客户列表
const loadCustomers = async () => {
  try {
    const response = await baseDataApi.getCustomersList()
    customers.value = response.data.list || []
  } catch (error) {
    console.error('获取客户列表失败:', error)
  }
}

// 组件挂载时加载数据
onMounted(async () => {
  await loadCustomers()
  await loadStatistics()
})
</script>

<style scoped>
.sales-statistics {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.overview-cards {
  margin-bottom: 20px;
}

.stat-card {
  height: 120px;
}

.stat-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  margin-right: 20px;
  color: #409EFF;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

.growth-positive {
  color: #67C23A;
}

.growth-negative {
  color: #F56C6C;
}

.chart-section {
  margin-bottom: 20px;
}

.chart-container {
  height: 350px;
  width: 100%;
}

.data-table-section {
  margin-top: 20px;
}

.data-tabs {
  margin-left: auto;
}

:deep(.el-card__header) {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>