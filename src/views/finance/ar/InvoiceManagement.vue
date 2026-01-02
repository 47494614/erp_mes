<template>
  <div class="invoice-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>发票管理</h3>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/finance' }">财务管理</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/finance/ar' }">应收账款</el-breadcrumb-item>
          <el-breadcrumb-item>发票管理</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="createInvoice">
          <el-icon><Plus /></el-icon>
          新建发票
        </el-button>
        <el-button @click="batchOperation" :disabled="!selectedInvoices.length">
          <el-icon><Operation /></el-icon>
          批量操作
        </el-button>
        <el-button @click="exportInvoices">
          <el-icon><Download /></el-icon>
          导出
        </el-button>
      </div>
    </div>

    <!-- 高级搜索 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="发票号码">
          <el-input v-model="searchForm.invoiceNumber" placeholder="支持模糊查询" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="客户名称">
          <el-select v-model="searchForm.customerId" placeholder="选择客户" filterable clearable style="width: 200px">
            <el-option v-for="customer in customers" :key="customer.id" :label="customer.name" :value="customer.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="发票日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="到期日期">
          <el-date-picker
            v-model="searchForm.dueDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="发票状态">
          <el-select v-model="searchForm.status" placeholder="选择状态" clearable style="width: 150px">
            <el-option label="草稿" value="draft" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="部分收款" value="partial" />
            <el-option label="已收款" value="paid" />
            <el-option label="已作废" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额范围">
          <el-input-number v-model="searchForm.minAmount" placeholder="最小金额" :min="0" style="width: 120px" />
          <span style="margin: 0 8px">-</span>
          <el-input-number v-model="searchForm.maxAmount" placeholder="最大金额" :min="0" style="width: 120px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchInvoices">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card">
      <div class="table-toolbar">
        <div class="toolbar-left">
          <el-checkbox v-model="showOverdueOnly" @change="loadInvoices">仅显示逾期</el-checkbox>
          <el-checkbox v-model="showLargeAmount" @change="loadInvoices">仅显示大额发票</el-checkbox>
        </div>
        <div class="toolbar-right">
          <span>已选择 {{ selectedInvoices.length }} 项</span>
        </div>
      </div>

      <el-table
        v-loading="loading"
        :data="invoices"
        @selection-change="handleSelectionChange"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="invoiceNumber" label="发票号码" width="150" fixed="left">
          <template #default="{ row }">
            <el-link type="primary" @click="viewInvoice(row)">
              {{ row.invoiceNumber }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="customerName" label="客户名称" width="200" show-overflow-tooltip />
        <el-table-column prop="invoiceDate" label="发票日期" width="120" />
        <el-table-column prop="dueDate" label="到期日期" width="120">
          <template #default="{ row }">
            <span :class="{ 'text-danger': isOverdue(row.dueDate, row.status) }">
              {{ row.dueDate }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="发票金额" width="120" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.totalAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="paidAmount" label="已收金额" width="120" align="right">
          <template #default="{ row }">
            {{ formatCurrency(row.paidAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="balanceAmount" label="未收金额" width="120" align="right">
          <template #default="{ row }">
            <span :class="{ 'text-danger': row.balanceAmount > 0 }">
              {{ formatCurrency(row.balanceAmount) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="收款进度" width="120">
          <template #default="{ row }">
            <el-progress
              :percentage="getPaymentProgress(row)"
              :color="getProgressColor(row)"
              :stroke-width="6"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="salesperson" label="销售员" width="100" />
        <el-table-column prop="department" label="部门" width="100" />
        <el-table-column label="账龄" width="80">
          <template #default="{ row }">
            {{ getAgingDays(row.dueDate, row.status) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewInvoice(row)">查看</el-button>
            <el-button v-if="row.status === 'draft'" type="text" @click="editInvoice(row)">编辑</el-button>
            <el-button v-if="row.status === 'confirmed'" type="text" @click="recordPayment(row)">收款</el-button>
            <el-button v-if="['draft', 'confirmed'].includes(row.status)" type="text" @click="cancelInvoice(row)">作废</el-button>
            <el-dropdown @command="(command) => handleCommand(command, row)">
              <el-button type="text">
                更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="print">打印发票</el-dropdown-item>
                  <el-dropdown-item command="email">发送邮件</el-dropdown-item>
                  <el-dropdown-item command="copy">复制发票</el-dropdown-item>
                  <el-dropdown-item command="history">查看历史</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[20, 50, 100, 200]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadInvoices"
          @current-change="loadInvoices"
        />
      </div>
    </el-card>

    <!-- 批量操作对话框 -->
    <el-dialog v-model="batchDialogVisible" title="批量操作" width="500px">
      <el-form :model="batchForm" label-width="100px">
        <el-form-item label="操作类型">
          <el-select v-model="batchForm.operation" style="width: 100%">
            <el-option label="批量作废" value="cancel" />
            <el-option label="批量确认" value="confirm" />
            <el-option label="发送邮件" value="email" />
            <el-option label="批量打印" value="print" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="batchForm.notes" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="executeBatchOperation">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { receivablesApi } from '@/services/api'
import {
  Plus, Operation, Download, Search, Refresh, ArrowDown
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const showOverdueOnly = ref(false)
const showLargeAmount = ref(false)
const selectedInvoices = ref([])
const customers = ref([])
const invoices = ref([])
const batchDialogVisible = ref(false)

// 搜索表单
const searchForm = reactive({
  invoiceNumber: '',
  customerId: null,
  dateRange: [],
  dueDateRange: [],
  status: '',
  minAmount: null,
  maxAmount: null
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 批量操作表单
const batchForm = reactive({
  operation: '',
  notes: ''
})

// 格式化货币
const formatCurrency = (amount) => {
  if (!amount) return '¥0.00'
  return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`
}

// 判断是否逾期
const isOverdue = (dueDate, status) => {
  if (['paid', 'cancelled'].includes(status)) return false
  return new Date(dueDate) < new Date()
}

// 获取收款进度
const getPaymentProgress = (row) => {
  if (row.totalAmount === 0) return 0
  return Math.round((row.paidAmount / row.totalAmount) * 100)
}

// 获取进度条颜色
const getProgressColor = (row) => {
  const progress = getPaymentProgress(row)
  if (progress === 100) return '#67c23a'
  if (progress >= 50) return '#e6a23c'
  return '#f56c6c'
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const typeMap = {
    draft: 'info',
    confirmed: 'warning',
    partial: 'warning',
    paid: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const textMap = {
    draft: '草稿',
    confirmed: '已确认',
    partial: '部分收款',
    paid: '已收款',
    cancelled: '已作废'
  }
  return textMap[status] || status
}

// 获取账龄天数
const getAgingDays = (dueDate, status) => {
  if (['paid', 'cancelled'].includes(status)) return 0
  const days = Math.floor((new Date() - new Date(dueDate)) / (1000 * 60 * 60 * 24))
  return days > 0 ? `${days}天` : '未逾期'
}

// 加载发票列表
const loadInvoices = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      showOverdueOnly: showOverdueOnly.value,
      showLargeAmount: showLargeAmount.value,
      ...searchForm
    }

    // 处理日期范围
    if (searchForm.dateRange?.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    if (searchForm.dueDateRange?.length === 2) {
      params.dueStartDate = searchForm.dueDateRange[0]
      params.dueEndDate = searchForm.dueDateRange[1]
    }

    const response = await receivablesApi.getInvoices(params)
    invoices.value = response.data.items
    pagination.total = response.data.total
  } catch (error) {
    console.error('加载发票列表失败:', error)
    ElMessage.error('加载发票列表失败')
  } finally {
    loading.value = false
  }
}

// 加载客户列表
const loadCustomers = async () => {
  try {
    const response = await receivablesApi.getCustomers()
    customers.value = response.data
  } catch (error) {
    console.error('加载客户列表失败:', error)
  }
}

// 搜索发票
const searchInvoices = () => {
  pagination.page = 1
  loadInvoices()
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    invoiceNumber: '',
    customerId: null,
    dateRange: [],
    dueDateRange: [],
    status: '',
    minAmount: null,
    maxAmount: null
  })
  pagination.page = 1
  loadInvoices()
}

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedInvoices.value = selection
}

// 创建发票
const createInvoice = () => {
  router.push('/finance/ar/invoice/create')
}

// 查看发票
const viewInvoice = (invoice) => {
  router.push(`/finance/ar/invoice/${invoice.id}`)
}

// 编辑发票
const editInvoice = (invoice) => {
  router.push(`/finance/ar/invoice/${invoice.id}/edit`)
}

// 记录收款
const recordPayment = (invoice) => {
  router.push(`/finance/ar/receipt/create?invoiceId=${invoice.id}`)
}

// 作废发票
const cancelInvoice = async (invoice) => {
  try {
    await ElMessageBox.confirm(`确认作废发票 ${invoice.invoiceNumber} 吗？`, '提示', {
      type: 'warning'
    })
    
    await receivablesApi.cancelInvoice(invoice.id)
    ElMessage.success('发票已作废')
    loadInvoices()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('作废发票失败:', error)
      ElMessage.error('作废发票失败')
    }
  }
}

// 处理下拉菜单命令
const handleCommand = (command, invoice) => {
  switch (command) {
    case 'print':
      printInvoice(invoice)
      break
    case 'email':
      sendInvoiceEmail(invoice)
      break
    case 'copy':
      copyInvoice(invoice)
      break
    case 'history':
      viewInvoiceHistory(invoice)
      break
  }
}

// 打印发票
const printInvoice = async (invoice) => {
  try {
    await receivablesApi.printInvoice(invoice.id)
    ElMessage.success('打印任务已发送')
  } catch (error) {
    console.error('打印发票失败:', error)
    ElMessage.error('打印发票失败')
  }
}

// 发送发票邮件
const sendInvoiceEmail = async (invoice) => {
  try {
    await receivablesApi.emailInvoice(invoice.id)
    ElMessage.success('发票已发送至客户邮箱')
  } catch (error) {
    console.error('发送邮件失败:', error)
    ElMessage.error('发送邮件失败')
  }
}

// 复制发票
const copyInvoice = (invoice) => {
  router.push(`/finance/ar/invoice/create?copyFrom=${invoice.id}`)
}

// 查看发票历史
const viewInvoiceHistory = (invoice) => {
  router.push(`/finance/ar/invoice/${invoice.id}/history`)
}

// 批量操作
const batchOperation = () => {
  batchDialogVisible.value = true
}

// 执行批量操作
const executeBatchOperation = async () => {
  try {
    const invoiceIds = selectedInvoices.value.map(item => item.id)
    await receivablesApi.batchOperation({
      invoiceIds,
      operation: batchForm.operation,
      notes: batchForm.notes
    })
    
    ElMessage.success('批量操作执行成功')
    batchDialogVisible.value = false
    loadInvoices()
  } catch (error) {
    console.error('批量操作失败:', error)
    ElMessage.error('批量操作失败')
  }
}

// 导出发票
const exportInvoices = async () => {
  try {
    await receivablesApi.exportInvoices(searchForm)
    ElMessage.success('发票数据导出成功')
  } catch (error) {
    console.error('导出发票失败:', error)
    ElMessage.error('导出发票失败')
  }
}

// 页面加载
onMounted(() => {
  loadInvoices()
  loadCustomers()
})
</script>

<style scoped>
.invoice-management {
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

.search-card {
  margin-bottom: 20px;
}

.table-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 0 4px;
}

.toolbar-left {
  display: flex;
  gap: 20px;
}

.toolbar-right {
  color: #909399;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.text-danger {
  color: #f56c6c;
}

:deep(.el-table) {
  font-size: 13px;
}

:deep(.el-table th) {
  background: #fafafa;
  font-weight: 600;
}

:deep(.el-progress-bar__outer) {
  background-color: #e4e7ed;
}

:deep(.el-progress-bar__inner) {
  transition: width 0.6s ease;
}
</style>