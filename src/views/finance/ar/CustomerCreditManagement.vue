<template>
  <div class="customer-credit-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h2>客户信用管理</h2>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/finance' }">财务管理</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/finance/ar' }">应收账款</el-breadcrumb-item>
          <el-breadcrumb-item>客户信用管理</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="exportReport" :loading="exporting">
          <el-icon><Download /></el-icon>
          导出信用报告
        </el-button>
      </div>
    </div>

    <!-- 信用统计概览 -->
    <el-row :gutter="20" class="credit-overview">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon low-risk">
              <el-icon size="24"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ creditStats.lowRiskCount }}</div>
              <div class="stat-label">低风险客户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon medium-risk">
              <el-icon size="24"><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ creditStats.mediumRiskCount }}</div>
              <div class="stat-label">中等风险客户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon high-risk">
              <el-icon size="24"><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ creditStats.highRiskCount }}</div>
              <div class="stat-label">高风险客户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon credit-usage">
              <el-icon size="24"><CreditCard /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ formatPercent(creditStats.avgCreditUsage) }}</div>
              <div class="stat-label">平均信用使用率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="客户名称">
          <el-input
            v-model="searchForm.customerName"
            placeholder="请输入客户名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="客户类型">
          <el-select v-model="searchForm.customerType" placeholder="全部类型" clearable style="width: 150px">
            <el-option label="VIP客户" value="VIP" />
            <el-option label="长期客户" value="长期客户" />
            <el-option label="普通客户" value="普通客户" />
            <el-option label="新客户" value="新客户" />
          </el-select>
        </el-form-item>
        <el-form-item label="风险等级">
          <el-select v-model="searchForm.riskLevel" placeholder="全部等级" clearable style="width: 120px">
            <el-option label="低风险" value="low" />
            <el-option label="中等风险" value="medium" />
            <el-option label="高风险" value="high" />
          </el-select>
        </el-form-item>
        <el-form-item label="信用使用率">
          <el-select v-model="searchForm.creditUsageRange" placeholder="全部范围" clearable style="width: 120px">
            <el-option label="0-50%" value="0-50" />
            <el-option label="50-80%" value="50-80" />
            <el-option label="80-100%" value="80-100" />
            <el-option label="100%+" value="100+" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 客户信用列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>客户信用列表</span>
          <div class="header-actions">
            <el-button size="small" @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="tableData"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="customer_name" label="客户名称" min-width="150">
          <template #default="{ row }">
            <el-link type="primary" @click="viewCustomerDetail(row)">
              {{ row.customer_name }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="customer_type" label="客户类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getCustomerTypeTagType(row.customer_type)">
              {{ row.customer_type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="credit_limit" label="信用额度" width="120" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.credit_limit) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalReceivable" label="应收金额" width="120" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.totalReceivable) }}
          </template>
        </el-table-column>
        <el-table-column prop="overdueAmount" label="逾期金额" width="120" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.overdueAmount > 0 }">
              {{ formatCurrency(row.overdueAmount) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="信用使用率" width="120" align="right">
          <template #default="{ row }">
            <el-progress
              :percentage="Math.min(row.creditUsageRate * 100, 100)"
              :color="getCreditUsageColor(row.creditUsageRate)"
              :stroke-width="6"
            />
          </template>
        </el-table-column>
        <el-table-column label="风险等级" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getRiskTagType(row.riskLevel)">
              {{ getRiskText(row.riskLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creditScore" label="信用评分" width="100" align="center">
          <template #default="{ row }">
            <span :class="getCreditScoreClass(row.creditScore)">
              {{ row.creditScore }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="avgPaymentDays" label="平均付款天数" width="120" align="center" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewCustomerDetail(row)">
              查看详情
            </el-button>
            <el-button type="warning" link size="small" @click="editCreditLimit(row)">
              调整额度
            </el-button>
            <el-button type="info" link size="small" @click="setRiskLevel(row)">
              风险评级
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 调整信用额度对话框 -->
    <el-dialog
      v-model="creditLimitDialog.visible"
      title="调整信用额度"
      width="500px"
    >
      <el-form :model="creditLimitDialog.form" label-width="120px">
        <el-form-item label="客户名称">
          <el-input v-model="creditLimitDialog.customerName" disabled />
        </el-form-item>
        <el-form-item label="当前额度">
          <el-input v-model="creditLimitDialog.currentLimit" disabled />
        </el-form-item>
        <el-form-item label="新额度" required>
          <el-input-number
            v-model="creditLimitDialog.newLimit"
            :min="0"
            :step="1000"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="调整原因">
          <el-input
            v-model="creditLimitDialog.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入调整原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="creditLimitDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmCreditLimitUpdate" :loading="creditLimitDialog.loading">
          确认调整
        </el-button>
      </template>
    </el-dialog>

    <!-- 风险评级对话框 -->
    <el-dialog
      v-model="riskLevelDialog.visible"
      title="风险评级"
      width="500px"
    >
      <el-form :model="riskLevelDialog.form" label-width="120px">
        <el-form-item label="客户名称">
          <el-input v-model="riskLevelDialog.customerName" disabled />
        </el-form-item>
        <el-form-item label="当前评级">
          <el-tag :type="getRiskTagType(riskLevelDialog.currentLevel)">
            {{ getRiskText(riskLevelDialog.currentLevel) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="新评级" required>
          <el-select v-model="riskLevelDialog.newLevel" style="width: 100%">
            <el-option label="低风险" value="low" />
            <el-option label="中等风险" value="medium" />
            <el-option label="高风险" value="high" />
          </el-select>
        </el-form-item>
        <el-form-item label="评级说明">
          <el-input
            v-model="riskLevelDialog.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入评级说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="riskLevelDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmRiskLevelUpdate" :loading="riskLevelDialog.loading">
          确认评级
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download,
  Search,
  Refresh,
  CircleCheck,
  Warning,
  CircleClose,
  CreditCard
} from '@element-plus/icons-vue'
import receivablesApi from '@/services/receivablesApi'

// 数据状态
const loading = ref(false)
const exporting = ref(false)
const tableData = ref([])

// 筛选表单
const searchForm = reactive({
  customerName: '',
  customerType: '',
  riskLevel: '',
  creditUsageRange: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 信用统计
const creditStats = ref({
  lowRiskCount: 0,
  mediumRiskCount: 0,
  highRiskCount: 0,
  avgCreditUsage: 0
})

// 信用额度调整对话框
const creditLimitDialog = reactive({
  visible: false,
  loading: false,
  customerId: null,
  customerName: '',
  currentLimit: 0,
  newLimit: 0,
  reason: ''
})

// 风险评级对话框
const riskLevelDialog = reactive({
  visible: false,
  loading: false,
  customerId: null,
  customerName: '',
  currentLevel: '',
  newLevel: '',
  reason: ''
})

// 格式化货币
const formatCurrency = (amount) => {
  if (!amount) return '¥0.00'
  return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`
}

// 格式化百分比
const formatPercent = (value) => {
  if (!value) return '0.00%'
  return `${(value * 100).toFixed(2)}%`
}

// 获取客户类型标签类型
const getCustomerTypeTagType = (type) => {
  const typeMap = {
    'VIP': 'danger',
    '长期客户': 'warning',
    '普通客户': 'info',
    '新客户': 'success'
  }
  return typeMap[type] || 'info'
}

// 获取信用使用率颜色
const getCreditUsageColor = (rate) => {
  if (rate > 0.8) return '#f56c6c'
  if (rate > 0.6) return '#e6a23c'
  return '#67c23a'
}

// 获取风险标签类型
const getRiskTagType = (level) => {
  const typeMap = {
    'low': 'success',
    'medium': 'warning',
    'high': 'danger'
  }
  return typeMap[level] || 'info'
}

// 获取风险文本
const getRiskText = (level) => {
  const textMap = {
    'low': '低风险',
    'medium': '中等风险',
    'high': '高风险'
  }
  return textMap[level] || level
}

// 获取信用评分样式
const getCreditScoreClass = (score) => {
  if (score >= 80) return 'text-success'
  if (score >= 60) return 'text-warning'
  return 'text-danger'
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    const response = await receivablesApi.getCustomerRiskAssessment()
    let data = response.data

    // 应用筛选条件
    if (searchForm.customerName) {
      data = data.filter(item => 
        item.customer_name.includes(searchForm.customerName)
      )
    }
    if (searchForm.customerType) {
      data = data.filter(item => item.customer_type === searchForm.customerType)
    }
    if (searchForm.riskLevel) {
      data = data.filter(item => item.riskLevel === searchForm.riskLevel)
    }
    if (searchForm.creditUsageRange) {
      const [min, max] = searchForm.creditUsageRange.split('-').map(Number)
      data = data.filter(item => {
        const rate = item.creditUsageRate * 100
        if (max) return rate >= min && rate <= max
        return rate >= min
      })
    }

    // 分页
    pagination.total = data.length
    const start = (pagination.page - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    tableData.value = data.slice(start, end)

    // 计算统计数据
    const stats = {
      lowRiskCount: data.filter(item => item.riskLevel === 'low').length,
      mediumRiskCount: data.filter(item => item.riskLevel === 'medium').length,
      highRiskCount: data.filter(item => item.riskLevel === 'high').length,
      avgCreditUsage: data.length > 0 ? 
        data.reduce((sum, item) => sum + item.creditUsageRate, 0) / data.length : 0
    }
    creditStats.value = stats
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadData()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    customerName: '',
    customerType: '',
    riskLevel: '',
    creditUsageRange: ''
  })
  handleSearch()
}

// 刷新数据
const refreshData = () => {
  loadData()
}

// 查看客户详情
const viewCustomerDetail = (customer) => {
  // 跳转到客户详情页
  console.log('查看客户详情:', customer)
}

// 编辑信用额度
const editCreditLimit = (customer) => {
  creditLimitDialog.customerId = customer.id
  creditLimitDialog.customerName = customer.customer_name
  creditLimitDialog.currentLimit = customer.credit_limit
  creditLimitDialog.newLimit = customer.credit_limit
  creditLimitDialog.reason = ''
  creditLimitDialog.visible = true
}

// 确认信用额度调整
const confirmCreditLimitUpdate = async () => {
  creditLimitDialog.loading = true
  try {
    await receivablesApi.updateCustomerCreditLimit(
      creditLimitDialog.customerId,
      {
        creditLimit: creditLimitDialog.newLimit,
        reason: creditLimitDialog.reason
      }
    )
    ElMessage.success('信用额度调整成功')
    creditLimitDialog.visible = false
    loadData()
  } catch (error) {
    console.error('调整信用额度失败:', error)
    ElMessage.error('调整信用额度失败')
  } finally {
    creditLimitDialog.loading = false
  }
}

// 设置风险等级
const setRiskLevel = (customer) => {
  riskLevelDialog.customerId = customer.id
  riskLevelDialog.customerName = customer.customer_name
  riskLevelDialog.currentLevel = customer.riskLevel
  riskLevelDialog.newLevel = customer.riskLevel
  riskLevelDialog.reason = ''
  riskLevelDialog.visible = true
}

// 确认风险等级设置
const confirmRiskLevelUpdate = async () => {
  riskLevelDialog.loading = true
  try {
    await receivablesApi.setCustomerRiskLevel(
      riskLevelDialog.customerId,
      {
        riskLevel: riskLevelDialog.newLevel,
        reason: riskLevelDialog.reason
      }
    )
    ElMessage.success('风险等级设置成功')
    riskLevelDialog.visible = false
    loadData()
  } catch (error) {
    console.error('设置风险等级失败:', error)
    ElMessage.error('设置风险等级失败')
  } finally {
    riskLevelDialog.loading = false
  }
}

// 导出报告
const exportReport = async () => {
  exporting.value = true
  try {
    const response = await receivablesApi.exportAgingReport(searchForm)
    
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `客户信用报告_${new Date().toISOString().split('T')[0]}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  loadData()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  loadData()
}

// 页面加载
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.customer-credit-management {
  padding: 20px;
  background: #f5f7fa;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 16px 20px;
  border-radius: 6px;
}

.header-left h2 {
  margin: 0 0 8px 0;
  color: #303133;
}

.credit-overview {
  margin-bottom: 20px;
}

.stat-card {
  height: 100px;
}

.stat-content {
  display: flex;
  align-items: center;
  height: 60px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  color: white;
}

.stat-icon.low-risk {
  background: #67c23a;
}

.stat-icon.medium-risk {
  background: #e6a23c;
}

.stat-icon.high-risk {
  background: #f56c6c;
}

.stat-icon.credit-usage {
  background: #409eff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.filter-card,
.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.text-success {
  color: #67c23a;
  font-weight: bold;
}

.text-warning {
  color: #e6a23c;
  font-weight: bold;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}
</style>