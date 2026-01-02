<template>
  <div class="dashboard-container">
    <!-- 生产数据板块 -->
    <div class="production-section">
      <div class="section-header">
        <h2>生产数据总览</h2>
        <el-divider />
      </div>
      
      <!-- 生产指标卡片 -->
      <div class="production-overview-row">
        <div class="production-card-wrapper" v-for="(item, index) in productionData" :key="index">
          <div class="production-card-beautiful">
            <div class="production-icon-wrapper">
              <el-icon size="24" :class="`production-icon-${index + 1}`">
                <component :is="getProductionIconComponent(item.title)" />
              </el-icon>
            </div>
            <div class="production-content">
              <div class="production-value">{{ item.value }}</div>
              <div class="production-label">{{ item.title }}</div>
            </div>
            <div class="production-decoration"></div>
          </div>
        </div>
      </div>

      <!-- 生产趋势图表 -->
      <el-row :gutter="20" class="production-chart-section">
        <el-col :span="24">
          <el-card class="chart-card-modern" v-loading="chartLoading" shadow="hover">
            <template #header>
              <div class="chart-header-modern">
                <div class="chart-title">
                  <i class="el-icon-s-marketing"></i>
                  <span>生产趋势分析</span>
                </div>
                <div class="date-range-selector">
                  <el-date-picker
                    v-model="dateRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    size="small"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    @change="updateCharts"
                    style="margin-right: 10px;"
                  />
                  <el-button type="primary" size="small" @click="updateCharts">查询</el-button>
                </div>
              </div>
            </template>
            <div class="chart-container-medium" ref="productionChartRef"></div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 库存状态 -->
      <el-row :gutter="20" class="inventory-chart-section" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card class="chart-card-modern" v-loading="chartLoading" shadow="hover">
            <template #header>
              <div class="chart-header-modern">
                <div class="chart-title">
                  <i class="el-icon-box"></i>
                  <span>库存状态分布</span>
                </div>
              </div>
            </template>
            <div class="chart-container-medium" ref="inventoryChartRef"></div>
          </el-card>
        </el-col>
        
        <el-col :span="12">
          <el-card class="info-card-modern" shadow="hover">
            <template #header>
              <div class="chart-header-modern">
                <div class="chart-title">
                  <i class="el-icon-warning"></i>
                  <span>生产提醒</span>
                </div>
              </div>
            </template>
            <div class="reminder-list">
              <div class="reminder-item">
                <el-tag type="warning" size="small">在生产</el-tag>
                <span>今日进行生产任务 {{ taskAlertData?.todayProgress||0 }} 项</span>
              </div>
              <div class="reminder-item">
                <el-tag type="danger" size="small">已完成</el-tag>
                <span>昨日完成生产任务 {{ taskAlertData?.yestoCompleted||0 }} 项</span>
              </div>
              
              <div class="reminder-item">
                <el-tag type="success" size="small">已完成</el-tag>
                <span>今日完成生产任务 {{ taskAlertData?.todayCompleted||0 }} 项</span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-divider class="section-divider" />

    <!-- 销售数据板块 -->
    <div class="sales-section">
      <div class="section-header">
        <h2>销售数据总览</h2>
        <el-divider />
      </div>
      
      <!-- 收款统计卡片 -->
      <el-row :gutter="20" class="payment-overview">
        <el-col :span="6" v-for="item in paymentOverview" :key="item.title">
          <el-card class="payment-card-modern" v-loading="salesLoading" shadow="hover">
            <div class="payment-metric-modern">
              <div class="payment-icon">
                <i class="el-icon-coin"></i>
              </div>
              <div class="payment-content">
                <div class="payment-title-modern">{{ item.title }}</div>
                <div class="payment-value-modern">￥{{ formatNumber(item.value) }}</div>
                <!-- <div class="payment-count-modern">{{ item.count }}笔交易</div> -->
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 收款图表 -->
      <el-row :gutter="20" class="payment-chart-section">
        <el-col :span="12">
          <el-card class="chart-card-modern" v-loading="chartLoading" shadow="hover">
            <template #header>
              <div class="chart-header-modern">
                <div class="chart-title">
                  <i class="el-icon-s-data"></i>
                  <span>季度累计收款</span>
                </div>
              </div>
            </template>
            <div class="chart-container-medium" ref="quarterPaymentChartRef"></div>
          </el-card>
        </el-col>
        
        <el-col :span="12">
          <el-card class="chart-card-modern" v-loading="chartLoading" shadow="hover">
            <template #header>
              <div class="chart-header-modern">
                <div class="chart-title">
                  <i class="el-icon-s-finance"></i>
                  <span>全年收款趋势</span>
                </div>
              </div>
            </template>
            <div class="chart-container-medium" ref="yearPaymentChartRef"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 最近订单 -->
    <div class="orders-section">
      <div class="section-header">
        <h2>最近订单</h2>
        <el-divider />
      </div>
      
      <el-card class="recent-orders-modern" v-loading="ordersLoading" shadow="hover">
        <template #header>
          <div class="card-header-modern">
            <div class="header-title">
              <i class="el-icon-document"></i>
              <span>最新订单动态</span>
            </div>
            <el-button type="primary" size="small" @click="viewAllOrders">查看全部</el-button>
          </div>
        </template>
        
        <el-table :data="recentOrders" style="width: 100%" :row-class-name="tableRowClassName">
          <el-table-column prop="orderNumber" label="订单号" width="140" />
          <el-table-column prop="customerName" label="客户" width="200" />
          
          <el-table-column prop="quantity" label="数量" width="120" />
          <el-table-column prop="totalAmount" label="金额" width="150">
            <template #default="{ row }">
              ￥{{ formatNumber(row.totalAmount) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="120">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusText(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="orderDate" label="创建时间" width="180" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts/core'
import { 
  BarChart, 
  LineChart, 
  PieChart 
} from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { 
  Coin, 
  Warning, 
  Calendar, 
  SuccessFilled,
  DocumentChecked,
  Guide,
  ShoppingCartFull,
  House,
  Collection,
  Operation,
  Finished,
  ShoppingBag,
  Management
} from '@element-plus/icons-vue'

import { 
  inventoryApi, 
  salesApi, 
  purchaseApi,
  productionApi,
  commonApi
} from '@/services/api'

// 注册ECharts组件
echarts.use([
  BarChart,
  LineChart,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  CanvasRenderer
])

const router = useRouter()
const timeRange = ref('month')
const dateRange = ref([])

//库存状态分布数据
const inventoryStoreData= ref(null);
const taskAlertData = ref(null);
//季度收数据
const quarterData = ref([]);
//全年累计收数据
const yearRecvAmountData = ref([]);
//生产趋势数据
const productTrendData= ref(null);
// 加载状态
const chartLoading = ref(false)
const ordersLoading = ref(false)
const productionLoading = ref(false)
const salesLoading = ref(false)

// 图表引用
const productionChartRef = ref(null)
const inventoryChartRef = ref(null)
const quarterPaymentChartRef = ref(null)
const yearPaymentChartRef = ref(null)
let productionChart = null
let inventoryChart = null
let quarterPaymentChart = null
let yearPaymentChart = null



const salesStats = ref({
  monthlyRevenue: 0,
  change: 0,
  orderCount: 0,
  revenueChange: 0,
  customerCount: 0,
  pendingOrders: 0,
  orderChange: 0,
  paymentRate: 0,
  paidAmount: 0,
  paymentChange: 0
})
const productionSummary = reactive({
  planTotal: 0,
  procTotal: 0,
  completedTotal: 0,
  storeAmount: 0,
  summaryStore: 0,
})

const productionData = ref([
  { title: '生产计划', value: 0, unit: '项' },
  { title: '生产中', value: 0, unit: '项' },
  { title: '已完成', value: 0, unit: '项' },
  { title: '完工入库产品', value: 0, unit: '件' },
  { title: '库存总数', value: 0, unit: '件' }
])


const paymentOverview = ref([
  { title: '今日收款', value: 0, count: 0 },
  { title: '昨日收款', value: 0, count: 0 },
  { title: '本月收款', value: 0, count: 0 },
  { title: '上月收款', value: 0, count: 0 }
])

const productionStats = ref({
  efficiency: 0,
  change: 0,
  completionRate: 0,
  completedTasks: 0,
  totalTasks: 0,
  equipmentRate: 0,
  runningEquipment: 0,
  totalEquipment: 0,
  qualityRate: 0,
  qualifiedProducts: 0,
  totalProducts: 0
})



// 最近订单数据
const recentOrders = ref([])

// 订单状态对应的标签类型
const getStatusType = (status) => {
  const statusMap = {
    'completed': 'success',
    'processing': 'warning',
    'pending': 'info',
    'cancelled': 'danger',
    // 兼容中文状态
    '已完成': 'success',
    '生产中': 'warning',
    '待确认': 'info',
    '已取消': 'danger',
    'returned': 'danger'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusTextMap = {
    'pending': '待处理',
    'confirmed': '已确认',
    'shipped': '已发货',
    'in_production': '生产中',
    'ready_to_ship': '可发货',
    'completed': '已完成',
    'cancelled': '已取消',
    'returned': '已退货'
  }
  
  return statusTextMap[status] || status
}

const loadDashboardData = async () => {
  salesLoading.value = true
  try {
    if (dateRange.value && dateRange.value.length === 2) {
        const startDate = new Date(dateRange.value[0]);
        const endDate = new Date(dateRange.value[1]);
        const response = await commonApi.getDashboardData({
          startDate: startDate,
          endDate: endDate
        })
        const  data  = response.data;
        productTrendData.value = data.productPlanLine;
        return ;
    }
    const response = await commonApi.getDashboardData();
    const  data  = response.data;
    console.log(data) 
    productionData.value = [
        { title: '生产计划', value: data.production.total_tasks || 0, unit: '项' },
        { title: '生产中', value: data.production.running_tasks || 0, unit: '项' },
        { title: '已完成', value: data.production.completed_tasks || 0, unit: '项' },
        { title: '完工入库产品', value: data.production.completed_products || 0, unit: '件' },
        { title: '库存总数', value: parseFloat(data.production.total_inventory).toFixed(2) || 3892, unit: '件' }
      ];

      paymentOverview.value = [
      { title: '今日收款', value: data.saleRecvies.todayRecvAmount||0, count: 0 },
      { title: '昨日收款', value: data.saleRecvies.yesRecvAmount||0, count: 0 },
      { title: '本月收款', value: data.saleRecvies.thisMonthAmount||0, count: 0 },
      { title: '上月收款', value: data.saleRecvies.preMonthAmount||0, count: 0 }
    ];

    inventoryStoreData.value = data.stock;
    taskAlertData.value = data.task;
    quarterData.value=[0,0,0,0];
    yearRecvAmountData.value = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
    for (let i = 0; i < data.quarter.length; i++) {
      const quarter = data.quarter[i]?.current_quarter || 1;
      quarterData.value[quarter-1] = data.quarter[i]?.payment_amount || 0;
    }
    for (let i = 0; i < data.months.length; i++) {
      const mon = data.months[i]?.months || 1;
      yearRecvAmountData.value[mon-1] = data.months[i]?.payment_amount || 0;
    }
    productTrendData.value = data.productPlanLine;
  }
  catch (error) {
    console.error(error)
  } finally {
    salesLoading.value = false
  }
}

// 加载销售统计数据
const loadSalesStats = async () => {
  salesLoading.value = true
  try {
    const response = await salesApi.getSalesStatistics({
      startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0]
    })
    
    if (response && response.data && response.data.totalStats) {
      const monthlyRevenue = response.data.totalStats.total_amount || 0
      const change = Math.round(Math.random() * 20 - 5)
      
      salesStats.value = {
        monthlyRevenue,
        change,
        orderCount: response.data.order_count || 156,
        revenueChange: change,
        customerCount: response.data.customer_count || 48,
        pendingOrders: response.data.pending_orders || 12,
        orderChange: Math.round(Math.random() * 15 - 3),
        paymentRate: response.data.payment_rate || 88,
        paidAmount: response.data.paid_amount || monthlyRevenue * 0.88,
        paymentChange: Math.round(Math.random() * 10 - 2)
      }
    } else if (response && response.data) {
      // 备用数据处理
      const monthlyRevenue = response.data.total_amount || 0
      const change = Math.round(Math.random() * 20 - 5)
      
      salesStats.value = {
        monthlyRevenue,
        change,
        orderCount: 156,
        revenueChange: change,
        customerCount: 48,
        pendingOrders: 12,
        orderChange: Math.round(Math.random() * 15 - 3),
        paymentRate: 88,
        paidAmount: monthlyRevenue * 0.88,
        paymentChange: Math.round(Math.random() * 10 - 2)
      }
    } else {
      salesStats.value = {
        monthlyRevenue: 125430,
        change: 12,
        orderCount: 156,
        revenueChange: 12,
        customerCount: 48,
        pendingOrders: 12,
        orderChange: 8,
        paymentRate: 88,
        paidAmount: 110384,
        paymentChange: 5
      }
    }
  } catch (error) {
    console.error('加载销售统计失败:', error)
    salesStats.value = {
      monthlyRevenue: 125430,
      change: 12,
      orderCount: 156,
      revenueChange: 12,
      customerCount: 48,
      pendingOrders: 12,
      orderChange: 8,
      paymentRate: 88,
      paidAmount: 110384,
      paymentChange: 5
    }
  } finally {
    salesLoading.value = false
  }
}

// 加载生产统计数据
const loadProductionStats = async () => {
  productionLoading.value = true
  try {
    const response = await productionApi.getProductionStatistics({
      startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0]
    })
    
    if (response && response.data && response.data.success) {
      const data = response.data.data
      const efficiency = data.completion_rate || 0
      const change = Math.round(Math.random() * 10 - 2)
      
      productionStats.value = {
        efficiency,
        change,
        completionRate: Math.round(efficiency),
        completedTasks: data.completed_tasks || 28,
        totalTasks: data.total_tasks || 35,
        equipmentRate: data.equipment_rate || 85,
        runningEquipment: data.running_equipment || 17,
        totalEquipment: data.total_equipment || 20,
        qualityRate: data.quality_rate || 96,
        qualifiedProducts: data.qualified_products || 1250,
        totalProducts: data.total_products || 1300
      }
    } else {
      // 备用数据处理
      const efficiency = response?.data?.completion_rate || 0
      const change = Math.round(Math.random() * 10 - 2)
      
      productionStats.value = {
        efficiency,
        change,
        completionRate: 94,
        completedTasks: 28,
        totalTasks: 35,
        equipmentRate: 85,
        runningEquipment: 17,
        totalEquipment: 20,
        qualityRate: 96,
        qualifiedProducts: 1250,
        totalProducts: 1300
      }
    }
  } catch (error) {
    console.error('加载生产统计失败:', error)
    productionStats.value = {
      efficiency: 94,
      change: 5,
      completionRate: 94,
      completedTasks: 28,
      totalTasks: 35,
      equipmentRate: 85,
      runningEquipment: 17,
      totalEquipment: 20,
      qualityRate: 96,
      qualifiedProducts: 1250,
      totalProducts: 1300
    }
  } finally {
    productionLoading.value = false
  }
}

// 加载最近订单数据
const loadRecentOrders = async () => {
  ordersLoading.value = true
  try {
    const response = await salesApi.getOrders({ 
      size: 5, 
      sort: 'orderDate:desc' 
    })
    
    if (response && response.data) {
      const orders = response.data.data.items;
      console.log('orders:', orders)              
      recentOrders.value = orders.map(order => ({
        orderNumber: order.orderNumber || order.order_no || '未知订单号',
        customerName: order.customerName || order.customer_name || order.customer || '未知客户',
        productName: order.items.map(item => item.material_name).join(',')  || '未知产品',
        quantity: order.quantity || order.totalAmount || 0,
        totalAmount: order.totalAmount || 0,
        status: order.status || 'pending',
        orderDate: formatDate(order.orderDate || order.order_date|| order.deliveryDate)
      }))
    }
  } catch (error) {
    console.error('加载最近订单失败:', error)
    // 使用样例数据兜底
    
  } finally {
    ordersLoading.value = false
  }
}

// 加载生产趋势数据
const loadProductionTrendData = async () => {
  try {
    let startDate, endDate
    
    // 如果有选择的日期范围，使用选择的日期
    if (dateRange.value && dateRange.value.length === 2) {
      startDate = new Date(dateRange.value[0])
      endDate = new Date(dateRange.value[1])
    } else {
      // 默认使用最近30天
      endDate = new Date()
      startDate = new Date()
      startDate.setDate(startDate.getDate() - 30)
      // 设置默认日期范围
      dateRange.value = [
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      ]
    }
    
    const response = await productionApi.getProductionStatistics({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    })
    
    return response?.data?.data || {}
  } catch (error) {
    console.error('加载生产趋势数据失败:', error)
    return {}
  }
}

// 初始化生产趋势图表
const initProductionChart = async () => {
  if (productionChart) {
    productionChart.dispose()
  }
  
  productionChart = echarts.init(productionChartRef.value)
  
  // 加载真实数据
  //const productionData = await loadProductionTrendData()
  
  // 根据选择的日期范围生成日期标签
  let dateLabels = []
  let plannedData = []
  let actualData = []
  
  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = new Date(dateRange.value[0])
    const endDate = new Date(dateRange.value[1])
    
    // 生成日期范围内的所有日期
    const dateArray = []
    const currentDate = new Date(startDate)
    
    while (currentDate <= endDate) {
      dateArray.push(new Date(currentDate))
      currentDate.setDate(currentDate.getDate() + 1)
    }
    
    // 生成日期标签和对应的数据
    dateLabels = dateArray.map(date => {
      const month = date.getMonth() + 1
      const day = date.getDate()
      return `${month}/${day}`
    })
    
    const daysCount = dateArray.length
    plannedData = generateRandomData(daysCount, 800, 1500)
    actualData = generateRandomData(daysCount, 700, 1400);
    for (let i = 0; i < daysCount; i++) {
      plannedData[i] = 0;
      actualData[i] = 0;
    }

    for (let i = 0; i < productTrendData.value.length; i++) {
      const dat = productTrendData.value[i].dd;
      if (dat) {
        const index = dateLabels.indexOf(dat);
        if (index !== -1) {
          plannedData[index] = productTrendData.value[i].planQuantity;
          actualData[index] = productTrendData.value[i].completedQuantity;
        }
      } 
    }
  } else {
    // 默认显示最近30天
    const daysCount = 30
    dateLabels = Array.from({ length: daysCount }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (daysCount - 1 - i))
      const month = date.getMonth() + 1
      const day = date.getDate()
      return `${month}/${day}`
    });
    //console.log('dateLabels:', dateLabels)
    plannedData = generateRandomData(daysCount, 800, 1500)
    actualData = generateRandomData(daysCount, 700, 1400);
    
    for (let i = 0; i < daysCount; i++) {
      plannedData[i] = 0;
      actualData[i] = 0;
    }

    for (let i = 0; i < productTrendData.value.length; i++) {
      const dat = productTrendData.value[i].dd;
      if (dat) {
        const index = dateLabels.indexOf(dat);
        if (index !== -1) {
          plannedData[index] = productTrendData.value[i].planQuantity;
          actualData[index] = productTrendData.value[i].completedQuantity;
        }
      } 
    }
  }
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        crossStyle: {
          color: '#999'
        }
      },
      formatter: function(params) {
        let result = params[0].name + '<br/>'
        params.forEach(param => {
          result += `<span style="color:${param.color}">●</span> ${param.seriesName}: ${param.value.toLocaleString()}<br/>`
        })
        return result
      }
    },
    legend: {
      data: ['计划产量', '实际产量'],
      top: '5%',
      right: '5%',
      textStyle: {
        fontSize: 14,
        fontWeight: 500
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '8%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dateLabels,
      name: '日期',
      nameLocation: 'middle',
      nameGap: 30,
      axisLabel: {
        fontSize: 11,
        color: '#606266',
        rotate: dateLabels.length > 20 ? 45 : 0
      },
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '产量',
      nameLocation: 'middle',
      nameGap: 40,
      axisLabel: {
        fontSize: 12,
        color: '#606266',
        formatter: function(value) {
          return value >= 1000 ? (value/1000).toFixed(1) + 'k' : value
        }
      },
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#F5F7FA'
        }
      }
    },
    series: [
      {
        name: '计划产量',
        type: 'line',
        data: plannedData,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: {
          color: '#409EFF',
          borderColor: '#fff',
          borderWidth: 2
        },
        lineStyle: {
          width: 3,
          color: '#409EFF'
        },
        emphasis: {
          focus: 'series'
        }
      },
      {
        name: '实际产量',
        type: 'line',
        data: actualData,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: {
          color: '#67C23A',
          borderColor: '#fff',
          borderWidth: 2
        },
        lineStyle: {
          width: 3,
          color: '#67C23A'
        },
        emphasis: {
          focus: 'series'
        }
      }
    ]
  }
  
  productionChart.setOption(option)
  
  // 窗口大小变化时重新调整图表大小
  window.addEventListener('resize', () => {
    productionChart && productionChart.resize()
  })
}

// 加载库存分类数据
const loadInventoryCategoryData = async () => {
  try {
    const response = await inventoryApi.getStockCategoryStatistics()
    
    if (response && response.data) {
      return {
        categories: response.data.categories || ['原材料', '半成品', '成品', '备品备件', '低值易耗品'],
        values: response.data.values || [1048, 735, 580, 484, 300]
      }
    }
    
    // 如果没有数据，返回默认分类
    return {
      categories: ['原材料', '半成品', '成品', '备品备件', '低值易耗品'],
      values: [1048, 735, 580, 484, 300]
    }
  } catch (error) {
    console.error('加载库存分类数据失败:', error)
    return {
      categories: ['原材料', '半成品', '成品', '备品备件', '低值易耗品'],
      values: [1048, 735, 580, 484, 300]
    }
  }
}

// 初始化库存状态图表
const initInventoryChart = async () => {
  if (inventoryChart) {
    inventoryChart.dispose()
  }
  
  inventoryChart = echarts.init(inventoryChartRef.value)
  
  // 加载真实数据
  const inventoryData = inventoryStoreData.value; //await loadInventoryCategoryData()
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}件 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: '2%',
      top: 'middle',
      itemGap: 12,
      itemWidth: 10,
      itemHeight: 10,
      textStyle: {
        fontSize: 11,
        color: '#606266'
      },
      data: inventoryData.categories
    },
    series: [
      {
        name: '库存状态',
        type: 'pie',
        radius: ['35%', '70%'],
        center: ['65%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 3,
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.1)'
        },
        label: {
          show: false,
          position: 'outside',
          fontSize: 10,
          color: '#606266',
          formatter: '{b}\n{c}件'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          },
          itemStyle: {
            shadowBlur: 20,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        labelLine: {
          show: true,
          length: 15,
          length2: 10
        },
        data: inventoryData.categories.map((category, index) => ({
          value: inventoryData.values[index],
          name: category
        }))
      }
    ]
  }
  
  inventoryChart.setOption(option)
  
  // 窗口大小变化时重新调整图表大小
  window.addEventListener('resize', () => {
    inventoryChart && inventoryChart.resize()
  })
}

// 初始化季度收款图表
const initQuarterPaymentChart = async () => {
  if (quarterPaymentChart) {
    quarterPaymentChart.dispose()
  }
  
  quarterPaymentChart = echarts.init(quarterPaymentChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: function(params) {
        return `${params[0].name}<br/>${params[0].seriesName}: ￥${params[0].value.toLocaleString()}`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '8%',
      top: '5%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['Q1', 'Q2', 'Q3', 'Q4'],
      name: '季度',
      nameLocation: 'middle',
      nameGap: 25,
      axisLabel: {
        fontSize: 12,
        color: '#606266'
      },
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '金额',
      nameLocation: 'middle',
      nameGap: 40,
      axisLabel: {
        fontSize: 12,
        color: '#606266',
        formatter: function(value) {
          return '￥' + (value >= 1000 ? (value/1000).toFixed(0) + 'k' : value)
        }
      },
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#F5F7FA'
        }
      }
    },
    series: [{
      name: '收款金额',
      type: 'bar',
      data: quarterData.value, //generateRandomData(4, 100000, 500000),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#F7BA2A' },
          { offset: 1, color: '#E6A23C' }
        ]),
        borderRadius: [8, 8, 0, 0],
        shadowBlur: 10,
        shadowColor: 'rgba(230, 162, 60, 0.3)'
      },
      barWidth: '40%',
      emphasis: {
        itemStyle: {
          shadowBlur: 20,
          shadowColor: 'rgba(230, 162, 60, 0.5)'
        }
      }
    }]
  }
  
  quarterPaymentChart.setOption(option)
  
  window.addEventListener('resize', () => {
    quarterPaymentChart && quarterPaymentChart.resize()
  })
}

// 初始化全年收款图表
const initYearPaymentChart = async () => {
  if (yearPaymentChart) {
    yearPaymentChart.dispose()
  }
  
  yearPaymentChart = echarts.init(yearPaymentChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        crossStyle: {
          color: '#999'
        }
      },
      formatter: function(params) {
        return `${params[0].name}<br/>${params[0].seriesName}: ￥${params[0].value.toLocaleString()}`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '8%',
      top: '5%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      name: '月份',
      nameLocation: 'middle',
      nameGap: 25,
      axisLabel: {
        fontSize: 12,
        color: '#606266',
        rotate: 45
      },
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '金额',
      nameLocation: 'middle',
      nameGap: 40,
      axisLabel: {
        fontSize: 12,
        color: '#606266',
        formatter: function(value) {
          return '￥' + (value >= 1000 ? (value/1000).toFixed(0) + 'k' : value)
        }
      },
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#F5F7FA'
        }
      }
    },
    series: [{
      name: '收款金额',
      type: 'line',
      data:  yearRecvAmountData.value, //generateRandomData(12, 50000, 200000),
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      itemStyle: {
        color: '#F56C6C',
        borderColor: '#fff',
        borderWidth: 2,
        shadowBlur: 10,
        shadowColor: 'rgba(245, 108, 108, 0.5)'
      },
      lineStyle: {
        width: 3,
        color: '#F56C6C',
        shadowBlur: 10,
        shadowColor: 'rgba(245, 108, 108, 0.3)'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(245, 108, 108, 0.4)' },
          { offset: 1, color: 'rgba(245, 108, 108, 0.05)' }
        ])
      },
      emphasis: {
        focus: 'series',
        itemStyle: {
          shadowBlur: 20
        }
      }
    }]
  }
  
  yearPaymentChart.setOption(option)
  
  window.addEventListener('resize', () => {
    yearPaymentChart && yearPaymentChart.resize()
  })
}

// 更新图表数据
const updateCharts = async () => {
  chartLoading.value = true
  
  try {
    if (productionChart) {
      await loadDashboardData();
      await initProductionChart()
    }
    
    // if (inventoryChart) {
    //   await initInventoryChart()
    // }
    
    // if (quarterPaymentChart) {
    //   await initQuarterPaymentChart()
    // }
    
    // if (yearPaymentChart) {
    //   await initYearPaymentChart()
    // }
  } catch (error) {
    console.error('更新图表数据失败:', error)
  } finally {
    chartLoading.value = false
  }
}

// 生成随机数据
const generateRandomData = (length, min, max) => {
  return Array.from({ length }, () => Math.floor(min + Math.random() * (max - min)))
}

// 获取进度条颜色
const getProgressColor = (percentage) => {
  if (percentage >= 90) return '#67C23A'
  if (percentage >= 70) return '#E6A23C'
  return '#F56C6C'
}

// 数字格式化
const formatNumber = (num) => {
  return num ? num.toLocaleString() : '0'
}

// 日期格式化
const formatDate = (dateString) => {
  if (!dateString) return ''
  
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return dateString
  
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 获取生产图标组件
const getProductionIconComponent = (title) => {
  const iconMap = {
    '生产计划': Collection,           // 更现代化的文件夹图标
    '生产中': Operation,              // 更现代化的操作图标
    '已完成': Finished,               // 更现代化的完成图标
    '完工入库产品': ShoppingBag,      // 更现代化的购物袋图标
    '库存总数': Management            // 更现代化的管理图标
  }
  return iconMap[title] || DocumentChecked
}

// 表格行样式
const tableRowClassName = ({ row, rowIndex }) => {
  if (row.status === '已完成' || row.status === 'completed') {
    return 'success-row'
  }
  if (row.status === '生产中' || row.status === 'processing') {
    return 'warning-row'
  }
  return ''
}

// 查看全部订单
const viewAllOrders = () => {
  router.push('/sales/orders')
}

// 加载生产概览数据
const loadProductionOverview = async () => {
  productionLoading.value = true
  try {
    // 从API获取实际数据
    const response = await productionApi.getProductionStatistics({
      startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0]
    })
    
    if (response && response.data && response.data.data) {
      const data = response.data.data
      productionData.value = [
        { title: '生产计划', value: data.total_tasks || 35, unit: '项' },
        { title: '生产中', value: data.running_tasks || 12, unit: '项' },
        { title: '已完成', value: data.completed_tasks || 28, unit: '项' },
        { title: '完工入库产品', value: data.completed_products || 156, unit: '件' },
        { title: '库存总数', value: data.total_inventory || 3892, unit: '件' }
      ]
    } else {
      // 使用productionSummary的备用数据
      productionData.value = [
        { title: '生产计划', value: productionSummary.planTotal || 35, unit: '项' },
        { title: '生产中', value: productionSummary.procTotal || 12, unit: '项' },
        { title: '已完成', value: productionSummary.completedTotal || 28, unit: '项' },
        { title: '完工入库产品', value: productionSummary.storeAmount || 156, unit: '件' },
        { title: '库存总数', value: productionSummary.summaryStore || 3892, unit: '件' }
      ]
    }
  } catch (error) {
    console.error('加载生产概览失败:', error)
    // 使用productionSummary的默认数据
    productionData.value = [
      { title: '生产计划', value: productionSummary.planTotal || 35, unit: '项' },
      { title: '生产中', value: productionSummary.procTotal || 12, unit: '项' },
      { title: '已完成', value: productionSummary.completedTotal || 28, unit: '项' },
      { title: '完工入库产品', value: productionSummary.storeAmount || 156, unit: '件' },
      { title: '库存总数', value: productionSummary.summaryStore || 3892, unit: '件' }
    ]
  } finally {
    productionLoading.value = false
  }
}

// 加载收款概览数据
const loadPaymentOverview = async () => {
  salesLoading.value = true
  try {
    // 模拟数据或从API获取
    paymentOverview.value = [
      { title: '今日收款', value: 15680, count: 8 },
      { title: '昨日收款', value: 32450, count: 15 },
      { title: '本月收款', value: 458920, count: 156 },
      { title: '上月收款', value: 386750, count: 142 }
    ]
  } catch (error) {
    console.error('加载收款概览失败:', error)
  } finally {
    salesLoading.value = false
  }
}

// 加载数据
const loadData = async () => {
  chartLoading.value = true
  
  try {
    await Promise.all([
      // loadSalesStats(),
      // loadProductionStats(),
      // loadProductionOverview(),
      // loadPaymentOverview(),
      loadDashboardData(),
      loadRecentOrders()
    ])
    
    // 初始化图表
    initProductionChart()
    initInventoryChart()
    initQuarterPaymentChart()
    initYearPaymentChart()
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    chartLoading.value = false
  }
}

// 监听productionSummary变化，同步更新productionData
watch(productionSummary, (newValue) => {
  productionData.value = [
    { title: '生产计划', value: newValue.planTotal || 0, unit: '项' },
    { title: '生产中', value: newValue.procTotal || 0, unit: '项' },
    { title: '已完成', value: newValue.completedTotal || 0, unit: '项' },
    { title: '完工入库产品', value: newValue.storeAmount || 0, unit: '件' },
    { title: '库存总数', value: newValue.summaryStore || 0, unit: '件' }
  ]
}, { deep: true, immediate: true })

// 组件挂载时加载数据
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}



.production-overview {
  margin-bottom: 20px;
}

.production-card-mini {
  height: 100px;
}

.production-metric-mini {
  text-align: center;
  padding: 10px 0;
}

.metric-value-mini {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.metric-label-mini {
  font-size: 12px;
  color: #606266;
  margin-bottom: 2px;
}

.metric-unit-mini {
  font-size: 10px;
  color: #909399;
}

.production-card {
  height: 140px;
}

.production-metric {
  text-align: center;
  padding: 10px 0;
}

.metric-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.metric-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.metric-total {
  font-size: 12px;
  color: #909399;
  margin-bottom: 12px;
}

.metric-progress {
  width: 100%;
}

.metric-trend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 12px;
}

.payment-overview {
  margin-bottom: 20px;
}

.payment-card {
  height: 100px;
}

.payment-metric {
  text-align: center;
  padding: 10px 0;
}

.payment-title {
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.payment-value {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.payment-count {
  font-size: 10px;
  color: #909399;
}

.payment-chart-section {
  margin-bottom: 20px;
}

.sales-overview {
  margin-bottom: 20px;
}

.sales-card {
  height: 140px;
}

.sales-metric {
  text-align: center;
  padding: 10px 0;
}



.positive-change {
  color: #67C23A;
}

.negative-change {
  color: #F56C6C;
}

.chart-section {
  margin-bottom: 20px;
}

.chart-card {
  height: 450px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 390px;
  min-height: 390px;
  width: 100%;
}

.recent-orders {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 现代化设计样式 */
.section-header {
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.section-divider {
  margin: 30px 0;
  border-color: #E4E7ED;
}

.production-section,
.sales-section,
.orders-section {
  margin-bottom: 30px;
}

/* 生产数据卡片美观样式 */
.production-overview-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 15px;
  margin-bottom: 30px;
}

.production-card-wrapper {
  flex: 1;
}

.production-card-beautiful {
  height: 100px;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border: 1px solid #e9ecef;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  position: relative;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  width: 100%;
}

.production-card-beautiful:hover {
  transform: translateY(-3px) scale(1.01);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
  border-color: #409EFF;
}

.production-icon-wrapper {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.production-icon-1 .production-icon-wrapper {
  background: linear-gradient(135deg, #90caf9 0%, #64b5f6 100%);
  color: white;
}

.production-icon-2 .production-icon-wrapper {
  background: linear-gradient(135deg, #81d4fa 0%, #4fc3f7 100%);
  color: white;
}

.production-icon-3 .production-icon-wrapper {
  background: linear-gradient(135deg, #4dd0e1 0%, #26c6da 100%);
  color: white;
}

.production-icon-4 .production-icon-wrapper {
  background: linear-gradient(135deg, #80deea 0%, #4dd0e1 100%);
  color: white;
}

.production-icon-5 .production-icon-wrapper {
  background: linear-gradient(135deg, #b3e5fc 0%, #81d4fa 100%);
  color: white;
}

.production-card-beautiful:hover .production-icon-wrapper {
  transform: scale(1.05) rotate(3deg);
}

.production-content {
  padding: 60px 15px 15px;
  text-align: center;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
}

.production-value {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 2px;
  line-height: 1;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
}

.production-label {
  font-size: 12px;
  color: #606266;
  font-weight: 500;
  letter-spacing: 0.3px;
}

.production-unit {
  font-size: 10px;
  color: #909399;
  opacity: 0.8;
}

.production-decoration {
  position: absolute;
  top: -15px;
  right: -15px;
  width: 60px;
  height: 60px;
  background: radial-gradient(circle, rgba(64, 158, 255, 0.1) 0%, transparent 70%);
  border-radius: 50%;
  transition: all 0.3s ease;
}

.production-card-beautiful:hover .production-decoration {
  transform: scale(1.2);
  opacity: 0.6;
}

/* 浅色生产指标卡片 */
.production-card-light {
  height: 100px;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border: 1px solid #e9ecef;
  border-radius: 10px;
  transition: all 0.3s ease;
  overflow: hidden;
}

.production-card-light:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  border-color: #409EFF;
}

.production-metric-light {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 12px 8px;
  color: #303133;
  text-align: center;
}

.metric-icon-light {
  margin-bottom: 6px;
  width: 35px;
  height: 35px;
  background: linear-gradient(135deg, #409EFF 0%, #007BFF 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
  box-shadow: 0 3px 8px rgba(64, 158, 255, 0.3);
}

.metric-label-light {
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}

.metric-value-light {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 4px;
  line-height: 1;
  color: #303133;
}

.metric-unit-light {
  font-size: 10px;
  color: #909399;
}

/* 现代化收款卡片 */
.payment-card-modern {
  height: 110px;
  background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);
  border: none;
  border-radius: 12px;
  transition: all 0.3s ease;
  overflow: hidden;
}

.payment-card-modern:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(161, 196, 253, 0.3);
}

.payment-metric-modern {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 20px;
  color: white;
}

.payment-icon {
  margin-right: 15px;
  font-size: 20px;
  opacity: 0.9;
}

.payment-content {
  flex: 1;
}

.payment-title-modern {
  font-size: 11px;
  opacity: 0.9;
  margin-bottom: 6px;
  font-weight: 500;
}

.payment-value-modern {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 3px;
  line-height: 1;
}

.payment-count-modern {
  font-size: 9px;
  opacity: 0.8;
}

/* 现代化图表卡片 */
.chart-card-modern {
  border: none;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.chart-card-modern:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.chart-header-modern {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0;
}

.chart-title {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.chart-title i {
  margin-right: 8px;
  color: #409EFF;
}

.chart-container-medium {
  height: 160px;
  min-height: 160px;
  width: 100%;
}

/* 现代化信息卡片 */
.info-card-modern {
  border: none;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.info-card-modern:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.reminder-list {
  padding: 10px 0;
}

.reminder-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #F5F7FA;
  transition: all 0.2s ease;
}

.reminder-item:last-child {
  border-bottom: none;
}

.reminder-item:hover {
  background-color: #FAFAFA;
  margin: 0 -10px;
  padding: 12px 10px;
  border-radius: 6px;
}

.reminder-item .el-tag {
  margin-right: 12px;
  min-width: 60px;
  text-align: center;
}

.reminder-item span {
  font-size: 13px;
  color: #606266;
  flex: 1;
}

/* 现代化订单卡片 */
.recent-orders-modern {
  border: none;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.recent-orders-modern:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.card-header-modern {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0;
}

.header-title {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-title i {
  margin-right: 8px;
  color: #409EFF;
}

/* 表格行样式 */
.el-table .success-row {
  background-color: #f0f9ff;
}

.el-table .warning-row {
  background-color: #fdf6ec;
}

/* 日期范围选择器样式 */
.date-range-selector {
  display: flex;
  align-items: center;
}

.date-range-selector .el-date-editor {
  width: 240px;
}

.date-range-selector .el-button {
  flex-shrink: 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .production-card-modern {
    height: 100px;
  }
  
  .payment-card-modern {
    height: 95px;
  }
  
  .metric-value-modern {
    font-size: 20px;
  }
  
  .payment-value-modern {
    font-size: 18px;
  }
  
  .production-card-beautiful {
    height: 100px;
  }
  
  .production-value {
    font-size: 24px;
  }
  
  .production-icon-wrapper {
    width: 38px;
    height: 38px;
  }
  
  .date-range-selector .el-date-editor {
    width: 200px;
  }
}

@media (max-width: 768px) {
  .dashboard-container {
    padding: 10px;
  }
  
  .chart-container-large {
    height: 250px;
    min-height: 250px;
  }
  
  .chart-container {
    height: 200px;
    min-height: 200px;
  }
  
  .production-overview-row .el-col {
    margin-bottom: 10px;
  }
  
  .production-card-beautiful {
    height: 90px;
  }
  
  .production-value {
    font-size: 20px;
  }
  
  .production-label {
    font-size: 12px;
  }
  
  .production-icon-wrapper {
    width: 32px;
    height: 32px;
    top: 10px;
    left: 10px;
  }
  
  .production-content {
    padding: 55px 15px 15px;
  }
  
  .chart-header-modern {
    flex-direction: column;
    gap: 10px;
  }
  
  .date-range-selector {
    width: 100%;
    justify-content: space-between;
  }
  
  .date-range-selector .el-date-editor {
    width: 100%;
    max-width: 200px;
  }
}

/* 加载动画 */
.el-loading-mask {
  border-radius: 12px;
}

/* 渐变背景 */
.production-section {
  background: linear-gradient(135deg, #e3f2fd 0%, #f0f7ff 100%);
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 30px;
}

.sales-section {
  background: linear-gradient(135deg, #e6f4ff 0%, #d1e7f5 100%);
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 30px;
}

.orders-section {
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 30px;
}
</style>