<template>
  <div class="expense-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>费用管理</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新增费用
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon blue">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.totalCount || 0 }}</div>
                <div class="stat-label">费用总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon green">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">¥{{ formatAmount(statistics.totalAmount) }}</div>
                <div class="stat-label">总金额</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon orange">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.pendingCount || 0 }}</div>
                <div class="stat-label">草稿</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon purple">
                <el-icon><Check /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.confirmedCount || 0 }}</div>
                <div class="stat-label">已确认</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 搜索筛选 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" @submit.prevent="handleSearch">
        <el-form-item label="费用单号">
          <el-input
            v-model="searchForm.expense_code"
            placeholder="请输入费用单号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="费用类型">
          <el-select
            v-model="searchForm.expense_type"
            placeholder="请选择费用类型"
            clearable
            style="width: 150px"
          >
            <el-option label="生产费用" value="production" />
            <el-option label="管理费用" value="admin" />
            <el-option label="销售费用" value="sales" />
            <el-option label="财务费用" value="finance" />
            <el-option label="采购费用" value="purchase" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="草稿" value="draft" />
            <el-option label="已确认" value="confirmed" />
            <!-- <el-option label="已批准" value="approved" />
            <el-option label="已驳回" value="rejected" />
            <el-option label="已支付" value="paid" /> -->
          </el-select>
        </el-form-item>
        
        <el-form-item label="日期范围">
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
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
          <el-button type="warning" @click="handlePrint">
            <el-icon><Printer /></el-icon>
            打印
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 费用列表 -->
    <el-card>
      <el-table
        :data="expenseList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="expense_date" label="费用日期" width="120" >
          <template #default="{ row }">
            {{ formatDate(row.expense_date) }}
          </template>
        </el-table-column>
        <el-table-column prop="expense_code" label="费用单号" width="160" />
        <el-table-column prop="cost_type_name" label="费用类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getExpenseTypeTag(row.cost_type_name)">
              {{ getExpenseTypeName(row.cost_type_name) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="department_name" label="部门" width="120" />
        <el-table-column prop="amount" label="费用金额" width="120">
          <template #default="{ row }">
            ¥{{ formatAmount(row.amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="employee_name" label="经手人" width="100" />
       
       
        <el-table-column prop="approval_status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.approval_status)">
              {{ getStatusName(row.approval_status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="费用说明" min-width="200" show-overflow-tooltip />
        <el-table-column prop="created_at" label="创建时间" min-width="160" >
          <template #default="{ row }">
            {{ formatDateTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="info" @click="handleViewDetail(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button
              v-if="row.approval_status === 'draft' || row.approval_status === 'rejected'"
              size="small"
              type="primary"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.approval_status === 'draft'||row.approval_status === 'pending'"
              size="small"
              type="success"
              @click="handleConfirm(row)"
            >
              确认
            </el-button>
            <el-button
              v-if="row.approval_status === 'approved' && row.payment_status !== 'paid'"
              size="small"
              type="warning"
              @click="handlePay(row)"
            >
              支付
            </el-button>
            <el-button size="small" type="success" @click="handlePrintExpense(row)">
              <el-icon><Printer /></el-icon>
              打印
            </el-button>
            <el-button
              v-if="row.approval_status === 'draft'"
              size="small"
              type="danger"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑费用' : '新增费用'"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="费用单号" prop="expense_code">
          <el-input
            v-model="form.expense_code"
            placeholder="系统自动生成"
            :disabled="isEdit"
          />
        </el-form-item>
        <el-form-item label="费用类型" prop="expense_type">
          
          <el-tree-select
              v-model="form.expense_type"
              placeholder="请选择费用类型"
              :data="costTreeList"
              :render-after-expand="false"
              style="width: 100%"
            />
        </el-form-item>
        <el-form-item label="经手人" prop="staff_name">
          <el-input readonly placeholder="请选择经手人" v-model="form.staff_name" @click="openChoiceStaffDlg()" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg()">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
        </el-form-item>
        <el-form-item label="费用金额" prop="amount">
          <el-input-number
            v-model="form.amount"
            :precision="2"
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="费用日期" prop="expense_date">
          <el-date-picker
            v-model="form.expense_date"
            type="date"
            placeholder="请选择费用日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="费用说明" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入费用说明"
          />
        </el-form-item>
        
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 审批对话框 -->
    <el-dialog v-model="approveDialogVisible" title="费用审批" width="500px">
      <el-form ref="approveFormRef" :model="approveForm" label-width="100px">
        <el-form-item label="审批结果" prop="approval_status">
          <el-radio-group v-model="approveForm.approval_status">
            <el-radio value="approved">批准</el-radio>
            <el-radio value="rejected">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审批意见" prop="approval_notes">
          <el-input
            v-model="approveForm.approval_notes"
            type="textarea"
            :rows="3"
            placeholder="请输入审批意见"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="approveDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleApproveSubmit" :loading="approving">
            确认审批
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 支付对话框 -->
    <el-dialog v-model="payDialogVisible" title="费用支付" width="500px">
      <el-form ref="payFormRef" :model="payForm" label-width="100px">
        <el-form-item label="支付金额" prop="payment_amount">
          <el-input-number
            v-model="payForm.payment_amount"
            :precision="2"
            :min="0"
            :max="payForm.max_amount"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="支付方式" prop="payment_method">
          <el-select v-model="payForm.payment_method" placeholder="请选择支付方式">
            <el-option label="现金" value="cash" />
            <el-option label="银行转账" value="bank_transfer" />
            <el-option label="支票" value="check" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="支付备注" prop="payment_notes">
          <el-input
            v-model="payForm.payment_notes"
            type="textarea"
            :rows="2"
            placeholder="请输入支付备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="payDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handlePaySubmit" :loading="paying">
            确认支付
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="费用详情"
      width="600px"
    >
      <div v-if="currentExpense" class="expense-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="费用单号">
            {{ currentExpense.expense_code }}
          </el-descriptions-item>
          <el-descriptions-item label="费用日期">
            {{ formatDate(currentExpense.expense_date) }}
          </el-descriptions-item>
          <el-descriptions-item label="费用类型">
            <el-tag :type="getExpenseTypeTag(currentExpense.cost_type_name)">
              {{ getExpenseTypeName(currentExpense.cost_type_name) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="经手人">
            {{ currentExpense.employee_name }}
          </el-descriptions-item>
          <el-descriptions-item label="费用金额">
            <span class="amount-highlight">¥{{ formatAmount(currentExpense.amount) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTag(currentExpense.approval_status)">
              {{ getStatusName(currentExpense.approval_status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="部门" :span="2">
            {{ currentExpense.department_name }}
          </el-descriptions-item>
          <el-descriptions-item label="费用说明" :span="2">
            {{ currentExpense.description || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">
            {{ formatDateTime(currentExpense.created_at) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handlePrintExpense(currentExpense)">
            <el-icon><Printer /></el-icon>
            打印
          </el-button>
        </span>
      </template>
    </el-dialog>

    <StaffChoiceDlg ref="refStaffChoiceDlg" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {MoreFilled,
  Plus,
  Document,
  Money,
  Clock,
  Check,
  Search,
  Refresh,
  Download,
  Printer,
  View
} from '@element-plus/icons-vue'
import { financeApi,baseDataApi } from '@/services/api'
import StaffChoiceDlg from '@/views/dialog/StaffChoiceDlg.vue';
import { formatDate,formatDateTime} from '@/utils/formatters';
import * as XLSX from 'xlsx'
const refStaffChoiceDlg = ref();


const choiceStaffCallback = (data) => {
  console.log(data);
  form.staff_name = data.user_name;
  form.staff_id = data.id;
}

const openChoiceStaffDlg = async () => {
  await refStaffChoiceDlg.value.openDlg(choiceStaffCallback,false);
}
const costTypeList = ref([]);
const costTreeList = ref([]);
// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const approving = ref(false)
const paying = ref(false)
const dialogVisible = ref(false)
const approveDialogVisible = ref(false)
const payDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEdit = ref(false)
const expenseList = ref([])
const departments = ref([])
const statistics = ref({})
const currentRow = ref(null)
const currentExpense = ref(null)

// 搜索表单
const searchForm = reactive({
  expense_code: '',
  expense_type: '',
  status: '',
  staff_id: null,
  dateRange: []
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 表单数据
const form = reactive({
  expense_code: '',
  expense_type: '',
  staff_id: null,
  staff_name: '',
  amount: 0,
  expense_date: '',
  expense_end_date: '',
  description: ''
})

// 审批表单
const approveForm = reactive({
  approval_status: 'approved',
  approval_notes: ''
})

// 支付表单
const payForm = reactive({
  payment_amount: 0,
  max_amount: 0,
  payment_method: '',
  payment_notes: ''
})

// 表单验证规则
const formRules = {
  expense_type: [{ required: true, message: '请选择费用类型', trigger: 'change' }],
  staff_id: [{ required: true, message: '请选择申请部门', trigger: 'change' }],
  amount: [{ required: true, message: '请输入费用金额', trigger: 'blur' }],
  expense_date: [{ required: true, message: '请选择费用日期', trigger: 'change' }],
  description: [{ required: true, message: '请输入费用说明', trigger: 'blur' }]
}

const approveFormRules = {
  approval_status: [{ required: true, message: '请选择审批结果', trigger: 'change' }],
  approval_notes: [{ required: true, message: '请输入审批意见', trigger: 'blur' }]
}

const payFormRules = {
  payment_amount: [{ required: true, message: '请输入支付金额', trigger: 'blur' }],
  payment_method: [{ required: true, message: '请选择支付方式', trigger: 'change' }]
}

// refs
const formRef = ref()
const approveFormRef = ref()
const payFormRef = ref()

// 生成费用单号
const generateExpenseCode = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `EXP${date}${random}`
}

// 获取费用列表
const getExpenseList = async () => {
  try {
    loading.value = true
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    
    const response = await financeApi.getExpenses(params)
    expenseList.value = response.data.data.list || []
    pagination.total = response.data.data.pagination.total || 0
  } catch (error) {
    console.error('获取费用列表失败:', error)
    ElMessage.error('获取费用列表失败')
  } finally {
    loading.value = false
  }
}

// 获取统计数据
const getStatistics = async () => {
  try {
    const response = await financeApi.getExpenseStatistics()
    statistics.value = response.data.data.overview || {}
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 获取部门列表
const getDepartments = async () => {
  try {
    const response = await financeApi.getDepartments()
    departments.value = response.data || []
  } catch (error) {
    console.error('获取部门列表失败:', error)
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getExpenseList()
}

// 重置搜索
const handleReset = () => {
  Object.assign(searchForm, {
    expense_code: '',
    expense_type: '',
    status: '',
    staff_id: null,
    staff_name: '',
    dateRange: []
  })
  handleSearch()
}

// 分页变化
const handleSizeChange = (size) => {
  pagination.pageSize = size
  getExpenseList()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  getExpenseList()
}

// 新增费用
const handleCreate = () => {
  isEdit.value = false
  Object.assign(form, {
    expense_code: generateExpenseCode(),
    expense_type: '',
    staff_id: null,
    staff_name: '',
    amount: 0,
    expense_date: new Date().toISOString().slice(0, 10),
    description: ''
  })
  dialogVisible.value = true
}

// 编辑费用
const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(form, { ...row })
  form.staff_name = row.employee_name;
  form.expense_type=row.cost_type_id;
  form.expense_date=formatDate(row.expense_date);
  dialogVisible.value = true
}

// 查看费用详情
const handleViewDetail = async (row) => {
  try {
    const response = await financeApi.getExpenseById(row.id)
    currentExpense.value = response.data.data
    viewDialogVisible.value = true
  } catch (error) {
    console.error('获取费用详情失败:', error)
    ElMessage.error('获取费用详情失败')
  }
}

// 删除费用
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这条费用记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await financeApi.deleteExpense(row.id)
    ElMessage.success('删除成功')
    getExpenseList()
    getStatistics()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}
const handleConfirm = async (row) => {
  try {
    await ElMessageBox.confirm('确定要操作吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await financeApi.confirmExpense(row.id,{})
    ElMessage.success('操作成功')
    getExpenseList()
    getStatistics()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}
// 审批费用
const handleApprove = (row) => {
  currentRow.value = row
  Object.assign(approveForm, {
    //approval_status: 'approved',
    approval_status: 'confirmed',
    approval_notes: ''
  })
  approveDialogVisible.value = true
}

// 支付费用
const handlePay = (row) => {
  currentRow.value = row
  Object.assign(payForm, {
    payment_amount: row.amount - (row.paid_amount || 0),
    max_amount: row.amount - (row.paid_amount || 0),
    payment_method: '',
    payment_notes: ''
  })
  payDialogVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitting.value = true
    costTypeList.value.filter(item => item.id === form.expense_type).forEach(item => {
      form.expenseCategory = item.category
    })
    if (parseFloat(form.amount)<=0) {
      ElMessage.error('费用必须大于0')
      return
    }
    if (isEdit.value) {
      await financeApi.updateExpense(form.id, form)
      ElMessage.success('更新成功')
    } else {
      await financeApi.createExpense(form)
      ElMessage.success('创建成功')
    }
    
    dialogVisible.value = false
    getExpenseList()
    getStatistics()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败')
  } finally {
    submitting.value = false
  }
}

// 审批提交
const handleApproveSubmit = async () => {
  try {
    await approveFormRef.value.validate()
    approving.value = true
    
    await financeApi.approveExpense(currentRow.value.id, approveForm)
    ElMessage.success('审批成功')
    approveDialogVisible.value = false
    getExpenseList()
    getStatistics()
  } catch (error) {
    console.error('审批失败:', error)
    ElMessage.error('审批失败')
  } finally {
    approving.value = false
  }
}

// 支付提交
const handlePaySubmit = async () => {
  try {
    await payFormRef.value.validate()
    paying.value = true
    
    await financeApi.payExpense(currentRow.value.id, payForm)
    ElMessage.success('支付成功')
    payDialogVisible.value = false
    getExpenseList()
    getStatistics()
  } catch (error) {
    console.error('支付失败:', error)
    ElMessage.error('支付失败')
  } finally {
    paying.value = false
  }
}

// 对话框关闭
const handleDialogClose = () => {
  formRef.value?.resetFields()
}

// 格式化金额
const formatAmount = (amount) => {
  return Number(amount || 0).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 获取费用类型标签
const getExpenseTypeTag = (type) => {
  const tags = {
    administrative: '',
    sales: 'success',
    financial: 'warning',
    other: 'info'
  }
  return tags[type] || ''
}

// 获取费用类型名称
const getExpenseTypeName = (type) => {
  const names = {
    administrative: '管理费用',
    sales: '销售费用',
    financial: '财务费用',
    other: '其他费用'
  }
  return names[type] || type
}

// 获取状态标签
const getStatusTag = (status) => {
  const tags = {
    draft: '',
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    paid: 'info'
  }
  return tags[status] || ''
}

// 获取状态名称
const getStatusName = (status) => {
  const names = {
    draft: '草稿',
    pending: '待审批',
    approved: '已批准',
    rejected: '已驳回',
    paid: '已支付',
    confirmed: '已确认'
  }
  return names[status] || status
}

// 导出费用数据（前端导出）
const handleExport = async () => {
  try {
    // 获取当前筛选条件下的所有数据
    const params = {
      page: 1,
      pageSize: 10000, // 获取大量数据用于导出
      ...searchForm
    }
    
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    
    delete params.dateRange
    
    // 获取费用数据
    const response = await financeApi.getExpenses(params)
    const exportData = response.data.data.list || []
    
    if (exportData.length === 0) {
      ElMessage.warning('没有可导出的数据')
      return
    }
    
    // 准备导出数据
    const exportList = exportData.map((item, index) => ({
      '序号': index + 1,
      '费用日期': formatDate(item.expense_date),
      '费用单号': item.expense_code,
      '费用类型': getExpenseTypeName(item.cost_type_name),
      '经手人': item.employee_name,
      '部门': item.department_name || '',
      '费用金额': item.amount,
      '状态': getStatusName(item.approval_status),
      '费用说明': item.description || '',
      '创建时间': formatDateTime(item.created_at)
    }))
    
    // 创建工作簿
    const wb = XLSX.utils.book_new()
    
    // 创建工作表
    const ws = XLSX.utils.json_to_sheet(exportList, {
      header: Object.keys(exportList[0]),
      skipHeader: false
    })
    
    // 设置列宽
    const colWidths = [
      { wch: 8 },   // 序号
      { wch: 12 },  // 费用日期
      { wch: 18 },  // 费用单号
      { wch: 12 },  // 费用类型
      { wch: 12 },  // 经手人
      { wch: 15 },  // 部门
      { wch: 15 },  // 费用金额
      { wch: 10 },  // 状态
      { wch: 30 },  // 费用说明
      { wch: 20 }   // 创建时间
    ]
    ws['!cols'] = colWidths
    
    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(wb, ws, '费用管理')
    
    // 生成文件名
    const fileName = `费用管理_${new Date().toISOString().slice(0, 10)}.xlsx`
    
    // 导出文件
    XLSX.writeFile(wb, fileName)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// 打印费用列表
const handlePrint = () => {
  // 创建打印窗口
  const printWindow = window.open('', '_blank')
  
  // 构建打印内容
  let printContent = `
    <html>
      <head>
        <title>费用管理报表</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { text-align: center; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f5f5f5; font-weight: bold; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .header-info { margin-bottom: 20px; }
          .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <h1>费用管理报表</h1>
        <div class="header-info">
          <p><strong>打印时间:</strong> ${formatDateTime(new Date())}</p>
          <p><strong>筛选条件:</strong> 
            ${searchForm.expense_code ? `费用单号: ${searchForm.expense_code}` : ''}
            ${searchForm.expense_type ? `费用类型: ${searchForm.expense_type}` : ''}
            ${searchForm.status ? `状态: ${getStatusName(searchForm.status)}` : ''}
            ${searchForm.dateRange && searchForm.dateRange.length === 2 ? `日期范围: ${searchForm.dateRange[0]} 至 ${searchForm.dateRange[1]}` : ''}
          </p>
        </div>
        <table>
          <thead>
            <tr>
              <th>序号</th>
              <th>费用日期</th>
              <th>费用单号</th>
              <th>费用类型</th>
              <th>经手人</th>
              <th>费用金额</th>
              <th>状态</th>
              <th>费用说明</th>
            </tr>
          </thead>
          <tbody>
  `
  
  // 添加表格数据
  expenseList.value.forEach((expense, index) => {
    printContent += `
      <tr>
        <td class="text-center">${index + 1}</td>
        <td>${formatDate(expense.expense_date)}</td>
        <td>${expense.expense_code}</td>
        <td>${getExpenseTypeName(expense.cost_type_name)}</td>
        <td>${expense.employee_name}</td>
        <td class="text-right">¥${formatAmount(expense.amount)}</td>
        <td class="text-center">${getStatusName(expense.approval_status)}</td>
        <td>${expense.description || ''}</td>
      </tr>
    `
  })
  
  printContent += `
          </tbody>
        </table>
        <div class="footer">
          <p>总计费用: ¥${formatAmount(statistics.value.totalAmount || 0)}</p>
          <p>费用记录数: ${statistics.value.totalCount || 0}</p>
        </div>
      </body>
    </html>
  `
  
  printWindow.document.write(printContent)
  printWindow.document.close()
  printWindow.print()
  printWindow.close()
  
  ElMessage.success('打印任务已发送')
}

// 打印单个费用单据
const handlePrintExpense = async (row) => {
  try {
    const response = await financeApi.printExpense(row.id)
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/pdf' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `费用单据_${row.expense_code}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('费用单据打印成功')
  } catch (error) {
    console.error('打印费用单据失败:', error)
    // 如果API不支持，则使用HTML打印方式
    printExpenseAsHTML(row)
  }
}

// HTML方式打印费用单据
const printExpenseAsHTML = (expense) => {
  const printWindow = window.open('', '_blank')
  
  const printContent = `
    <html>
      <head>
        <title>费用单据 - ${expense.expense_code}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { margin: 20px 0; }
          .info-row { display: flex; margin-bottom: 15px; }
          .info-label { width: 120px; font-weight: bold; }
          .info-value { flex: 1; }
          .amount { font-size: 18px; font-weight: bold; color: #e74c3c; }
          .status { padding: 4px 8px; border-radius: 4px; color: white; font-size: 12px; }
          .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #f8f9fa; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>费用单据</h1>
          <p>单号: ${expense.expense_code}</p>
        </div>
        
        <div class="content">
          <table>
            <tr>
              <td style="width: 50%;">
                <div class="info-row">
                  <span class="info-label">费用日期:</span>
                  <span class="info-value">${formatDate(expense.expense_date)}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">费用类型:</span>
                  <span class="info-value">${getExpenseTypeName(expense.cost_type_name)}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">经手人:</span>
                  <span class="info-value">${expense.employee_name}</span>
                </div>
              </td>
              <td style="width: 50%;">
                <div class="info-row">
                  <span class="info-label">费用金额:</span>
                  <span class="info-value amount">¥${formatAmount(expense.amount)}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">状态:</span>
                  <span class="info-value">
                    <span class="status" style="background-color: ${getStatusTag(expense.approval_status) === 'success' ? '#28a745' : getStatusTag(expense.approval_status) === 'danger' ? '#dc3545' : '#6c757d'};">
                      ${getStatusName(expense.approval_status)}
                    </span>
                  </span>
                </div>
                <div class="info-row">
                  <span class="info-label">部门:</span>
                  <span class="info-value">${expense.department_name || ''}</span>
                </div>
              </td>
            </tr>
          </table>
          
          <table>
            <tr>
              <th colspan="2">费用说明</th>
            </tr>
            <tr>
              <td colspan="2" style="height: 80px; vertical-align: top;">
                ${expense.description || '无'}
              </td>
            </tr>
          </table>
          
          <table>
            <tr>
              <th>创建时间</th>
              <td>${formatDateTime(expense.created_at)}</td>
            </tr>
          </table>
        </div>
        
        <div class="footer">
          <p>此单据由ERP系统自动生成</p>
          <p>打印时间: ${formatDateTime(new Date())}</p>
        </div>
      </body>
    </html>
  `
  
  printWindow.document.write(printContent)
  printWindow.document.close()
  printWindow.print()
  printWindow.close()
  
  ElMessage.success('费用单据打印成功')
}
const loadCostTypeList = async () => {
  try {
    
    const response = await baseDataApi.getCostTypesList()
    /*
    <el-option value="material" label="生产费用"></el-option>
                <el-option value="purchase" label="采购费用"></el-option>
                <el-option value="sales" label="销售费用"></el-option>
                <el-option value="admin" label="管理费用"></el-option>
                <el-option value="finance" label="财务费用"></el-option>
     */
    costTypeList.value = response.data.data.list;
    costTreeList.value = [
      {id:1,value: 'production',label: '生产费用',children: []},
      {id:2,value: 'purchase',label: '采购费用',children: []},
      {id:3,value: 'sales',   label: '销售费用',children: []},
      {id:4,value: 'admin',   label: '管理费用',children: []},
      {id:5,value: 'finance', label: '财务费用',children: []},
    ];
    for(let i = 0; i < response.data.data.list.length; i++) {
      const element = response.data.data.list[i];
      for (let j = 0; j < costTreeList.value.length; j++) {
        const element2 = costTreeList.value[j];
        if(element.category == element2.value){
          element2.children.push({id:element.id,value: element.id,label: element.name});
        }
      }
    }
    console.log('loadCostTypeList response:', costTreeList.value);
  } catch (error) {
    console.error('获取费用类型列表失败:', error)
  } finally {
  }
  
}
// 初始化
onMounted(() => {
  loadCostTypeList();
  getExpenseList()
  getStatistics()
})
</script>

<style scoped>
.expense-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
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
  font-size: 24px;
  color: white;
}

.stat-icon.blue {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.green {
  background: linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%);
}

.stat-icon.orange {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.purple {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.search-card {
  margin-bottom: 20px;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.expense-detail {
  margin: 20px 0;
}

.amount-highlight {
  font-weight: bold;
  color: #e74c3c;
  font-size: 16px;
}

.expense-detail .el-descriptions {
  margin-top: 20px;
}

.expense-detail .el-descriptions__label {
  font-weight: bold;
  background-color: #f8f9fa;
}
</style>