<template>
  <div class="salary-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>薪酬管理</span>
          <div>
            <el-button v-if="hasPermission('hr:salary:add')" type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>新增薪资
            </el-button>
            <el-button  type="success" @click="handleBatchCalculate">
              <el-icon><Plus /></el-icon>批量计算
            </el-button>
            <el-button type="warning" @click="handleExport">
              <el-icon><Download /></el-icon>导出工资条
            </el-button>
            <el-button  type="info" @click="handleBatchPrint">
              <el-icon><Download /></el-icon>批量打印
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="员工姓名">
            <el-input placeholder="选择员工" readonly v-model="searchForm.staff_name" @click="openChoiceStaffDlg(seachStaffCallback)" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg(seachStaffCallback)">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
          </el-form-item>
        
          <el-form-item label="部门">
            <el-tree-select style="width: 120px;"
                    v-model="searchForm.deptId"
                    :data="departmentTree"
                    :props="defaultProps"
                    check-strictly
                    node-key="id"
                    placeholder="请选择部门"
                  />
          </el-form-item>
          <el-form-item label="月份">
            <el-date-picker
              v-model="searchForm.month"
              type="month"
              placeholder="选择月份"
              format="YYYY-MM"
              value-format="YYYY-MM"
            />
          </el-form-item>
          <el-form-item label="发放状态">
            <el-select style="width: 120px;" v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="未发放" :value="0" />
              <el-option label="已发放" :value="1" />
              <el-option label="已取消" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-row">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalEmployees }}</div>
              <div class="stat-label">应发人数</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">¥{{ stats.totalSalary }}</div>
              <div class="stat-label">应发总额</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.paidCount }}</div>
              <div class="stat-label">已发人数</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.unpaidCount }}</div>
              <div class="stat-label">待发人数</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 数据表格 -->
      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="employeeCode" label="员工编号" width="120" />
        <el-table-column prop="staff_name" label="员工姓名" width="120" />
        <el-table-column prop="department" label="部门" width="120" />
        <el-table-column prop="month" label="月份" width="100" />
        <el-table-column prop="base_salary" label="基本工资" width="120">
          <template #default="{ row }">
            ¥{{ row.base_salary }}
          </template>
        </el-table-column>
        <el-table-column prop="performance_bonus" label="奖金" width="100">
          <template #default="{ row }">
            ¥{{ row.performance_bonus }}
          </template>
        </el-table-column>
        <el-table-column prop="overtime_pay" label="加班费" width="100">
          <template #default="{ row }">
            ¥{{ row.overtime_pay }}
          </template>
        </el-table-column>
        <el-table-column prop="allowance" label="补贴" width="100">
          <template #default="{ row }">
            ¥{{ row.allowance}}
          </template>
        </el-table-column>
        <el-table-column prop="deduction" label="扣款" width="100">
          <template #default="{ row }">
            ¥{{ row.deduction }}
          </template>
        </el-table-column>
        <el-table-column prop="total_salary" label="实发工资" width="120">
          <template #default="{ row }">
            <span class="salary-amount">¥{{ row.total_salary }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="payment_status" label="发放状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.payment_status)">
              {{ getStatusText(row.payment_status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="payment_date" label="发放日期" width="120" >
          <template #default="{ row }">
            {{ row.payment_status==1 && row.payment_date ? formatDateTime(row.payment_date) : '--' }}
          </template>
        </el-table-column>
      
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button  type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="hasPermission('hr:salary:edit')" type="warning" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button 
              v-if="hasPermission('hr:salary:edit') && row.status === 0" 
              type="success" 
              size="small" 
              @click="handlePay(row)"
            >
              发放
            </el-button>
            <el-dropdown @command="(command) => handleMoreAction(command, row)">
              <el-button type="info" size="small">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="payslip">工资条</el-dropdown-item>
                  <el-dropdown-item v-if="hasPermission('hr:salary:delete')" command="delete" divided>删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="员工姓名" prop="staff_name">
              <el-input placeholder="选择员工" readonly v-model="form.staff_name" @click="openChoiceStaffDlg(editStaffCallback)" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg(editStaffCallback)">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="月份" prop="month">
              <el-date-picker
                v-model="form.month"
                type="month"
                placeholder="选择月份"
                format="YYYY-MM"
                value-format="YYYY-MM"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="加班费" prop="overtime_pay">
              <el-input-number 
                v-model="form.overtime_pay" 
                :min="0" 
                :precision="2"
                placeholder="请输入加班费"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="基本工资" prop="baseSalary">
              <el-input-number 
                v-model="form.baseSalary" 
                :min="0" 
                :precision="2"
                placeholder="请输入基本工资"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="奖金" prop="bonus">
              <el-input-number 
                v-model="form.bonus" 
                :min="0" 
                :precision="2"
                placeholder="请输入奖金"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="补贴" prop="allowance">
              <el-input-number 
                v-model="form.allowance" 
                :min="0" 
                :precision="2"
                placeholder="请输入补贴"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="扣款" prop="deduction">
              <el-input-number 
                v-model="form.deduction" 
                :min="0" 
                :precision="2"
                placeholder="请输入扣款"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="实发工资" prop="totalSalary">
              <el-input-number 
                v-model="form.totalSalary" 
                :min="0" 
                :precision="2"
                placeholder="自动计算"
                :disabled="true"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发放状态" prop="status">
              <el-select v-model="form.status" placeholder="请选择状态">
                <el-option label="未发放" :value="0" />
                <el-option label="已发放" :value="1" />
                <el-option label="已取消" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remarks">
          <el-input v-model="form.remarks" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 工资条对话框 -->
    <el-dialog
      v-model="payslipDialogVisible"
      title="工资条详情"
      width="600px"
    >
      <div v-if="currentPayslip" class="payslip-content">
        <div class="payslip-header">
          <h3>{{ currentPayslip.staff_name }} - {{ currentPayslip.month }} 工资条</h3>
        </div>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="员工编号">{{ currentPayslip.employeeCode }}</el-descriptions-item>
          <el-descriptions-item label="员工姓名">{{ currentPayslip.staff_name }}</el-descriptions-item>
          <el-descriptions-item label="部门">{{ currentPayslip.department }}</el-descriptions-item>
          <el-descriptions-item label="基本工资">¥{{ currentPayslip.base_salary }}</el-descriptions-item>
          <el-descriptions-item label="奖金">¥{{ currentPayslip.performance_bonus }}</el-descriptions-item>
          <el-descriptions-item label="加班费">¥{{ currentPayslip.overtime_pay }}</el-descriptions-item>
          <el-descriptions-item label="补贴">¥{{ currentPayslip.allowance }}</el-descriptions-item>
          <el-descriptions-item label="扣款">¥{{ currentPayslip.deduction }}</el-descriptions-item>
          <el-descriptions-item label="实发工资">
            <span class="salary-total">¥{{ currentPayslip.total_salary }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="发放状态">
            <el-tag :type="getStatusType(currentPayslip.payment_status)">
              {{ getStatusText(currentPayslip.payment_status) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
        <div v-if="currentPayslip.remarks" class="payslip-remark">
          <strong>备注：</strong>{{ currentPayslip.remarks }}
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="payslipDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handlePrintPayslip">打印工资条</el-button>
        </span>
      </template>
    </el-dialog>
    <StaffChoiceDlg ref="refStaffChoiceDlg" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'
import { MoreFilled,Plus, Download, Search, Refresh, User, Money, CircleCheck, Clock, ArrowDown } from '@element-plus/icons-vue'
import {api, hrApi } from '@/services/api'
import { handleTree } from '../../utils/tree';
import { formatDateTime } from '@/utils/formatters'
import { usePermission } from '@/composables/usePermission'
import StaffChoiceDlg from '@/views/dialog/StaffChoiceDlg.vue';
const refStaffChoiceDlg = ref();

// 使用权限管理
const { hasPermission } = usePermission()
const departmentTree=ref([]);
const defaultProps = {
  children: 'children',
  label: 'name',
  value: 'id'
};
const loadDepartments = async () => {
  loading.value = true;
  try {
    
    const response = await api.get('/system/departments', {  });
    
    // 确保我们处理的是数组数据
    let responseData = handleTree(response.data);
    console.log('Department response:', responseData);
    departmentTree.value = responseData;
    
  } catch (error) {
    console.error('加载部门列表失败:', error);
    departmentTree.value = [{ id: 0, name: '顶级部门', children: [] }];
  } finally {
    loading.value = false;
  }
};
const choiceStaffCallback = (data) => {
  checkInForm.staff_id = data.id;
  checkInForm.staff_name = data.user_name;
}
const editStaffCallback = (data) => {
  form.staff_id = data.id;
  form.staff_name = data.user_name;
}
const seachStaffCallback = (data) => {
  searchForm.staff_id = data.id;
  searchForm.staff_name = data.user_name;
}
const openChoiceStaffDlg = async (callback) => {
  await refStaffChoiceDlg.value.openDlg(callback,false);
}
// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const payslipDialogVisible = ref(false)
const submitting = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)

// 表单引用
const formRef = ref(null)



// 搜索表单
const searchForm = reactive({
  staff_id: '',
  staff_name: '',
  deptId: '',
  month: '',
  status: ''
})

// 新增/编辑表单
const form = reactive({
  id: '',
  staff_id: '',
  staff_name: '',
  overtime_pay: 0,
  month: '',
  baseSalary: 0,
  bonus: 0,
  allowance: 0,
  deduction: 0,
  totalSalary: 0,
  status: 0,
  remarks: ''
})

// 当前工资条
const currentPayslip = ref(null)

// 分页数据
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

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

// 统计数据
const stats = ref({
  totalEmployees: 0,
  totalSalary: 0,
  paidCount: 0,
  unpaidCount: 0
})

// 表单验证规则
const rules = {
  staff_name: [
    { required: true, message: '请选择员工', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
 
  month: [
    { required: true, message: '请选择月份', trigger: 'change' }
  ],
  baseSalary: [
    { required: true, message: '请输入基本工资', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择发放状态', trigger: 'change' }
  ]
}

// 监听工资变化，自动计算实发工资
watch(
  () => [form.baseSalary, form.bonus, form.allowance, form.deduction,form.overtime_pay],
  () => {
    form.totalSalary =form.overtime_pay+ form.baseSalary + form.bonus + form.allowance - form.deduction
  }
)

// 方法
const getStatusType = (status) => {
  const types = {
    0: 'warning',
    1: 'success',
    2: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    0: '未发放',
    1: '已发放',
    2: '已取消'
  }
  return texts[parseInt(status)] || '未知'
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      staff_id: searchForm.staff_id,
      deptId: searchForm.deptId,
      month: searchForm.month,
      status: searchForm.status
    }
    
    const response = await hrApi.getSalaryList(params)
    
    if (response.data.data) {
      tableData.value = response.data.data.items || []
      total.value = response.data.data.total || 0
      
      // 更新统计数据
      if (response.data.data.statistics) {
        stats.value = {
          totalEmployees: response.data.data.statistics.total_employees || 0,
          totalSalary: response.data.data.statistics.total_salary || 0,
          paidCount: response.data.data.statistics.pay_count || 0,
          unpaidCount: response.data.data.statistics.unpaid_count || response.data.data.statistics.total_employees-response.data.data.statistics.pay_count
        }
      }
    } else {
      tableData.value = []
      total.value = 0
      stats.value = {
        totalEmployees: 0,
        totalSalary: 0,
        paidCount: 0,
        unpaidCount: 0
      }
    }
  } catch (error) {
    ElMessage.error('获取数据失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  //searchForm.month = dayjs().format('YYYY-MM')
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新增薪资记录'
  resetForm()
  dialogVisible.value = true
}

const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.keys(form).forEach(key => {
    if (key === 'baseSalary' || key === 'bonus' || key === 'allowance' || key === 'deduction' || key === 'totalSalary'|| key === 'overtime_pay') {
      form[key] = 0
    } else if (key === 'status') {
      form[key] = 0
    } else {
      form[key] = ''
    }
  })
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑薪资记录'
  Object.keys(form).forEach(key => {
    form[key] = row[key] !== undefined ? row[key] : (key === 'baseSalary' || key === 'bonus' || key === 'allowance' || key === 'deduction' || key === 'totalSalary' ? 0 : '')
  });
  form.bonus = row.performance_bonus || 0;
  form.totalSalary = row.base_salary || 0;
  form.baseSalary = row.base_salary || 0;
  form.status = row.payment_status || 0;
  form.id = row.id
  dialogVisible.value = true
}

const handleView = (row) => {
  currentPayslip.value = row
  payslipDialogVisible.value = true
}

const handlePay = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要发放"${row.name}"${row.month}的工资吗？金额：¥${row.totalSalary}`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const payData = {
      payment_date: new Date().toISOString().split('T')[0],
      payment_method: 'bank_transfer',
      remarks: '系统自动发放'
    }
    
    await hrApi.paySalary(row.id, payData)
    ElMessage.success('工资发放成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发放失败：' + (error.response?.data?.message || error.message))
      console.error(error)
    }
  }
}

const handleBatchCalculate = async () => {
  try {
    await ElMessageBox.confirm('确定要批量计算本月工资吗？这将根据考勤、绩效等数据自动计算工资。', '批量计算', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    loading.value = true
    
    const calculateData = {
      month: new Date().toISOString().slice(0, 7), // 当前月份
      include_overtime: true,
      include_performance: true,
      recalculate: false
    }
    
    const response = await hrApi.batchCalculateSalary(calculateData)
    
    ElMessage.success(`批量计算完成，共处理 ${response.data.processed_count} 条记录`)
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量计算失败：' + (error.response?.data?.message || error.message))
      console.error(error)
    }
  } finally {
    loading.value = false
  }
}

const handleExport = async () => {
  try {
    loading.value = true
    
    const params = {
      staff_id: searchForm.staff_id,
      deptId: searchForm.deptId,
      month: searchForm.month,
      status: searchForm.status,
      export_type: 'payslip' // payslip: 工资条, summary: 汇总表
    }
    
    const response = await hrApi.exportSalaryReport(params)
    
    // 从响应头获取文件名
    const contentDisposition = response.headers['content-disposition']
    const filename = contentDisposition 
      ? contentDisposition.split('filename=')[1].replace(/"/g, '')
      : `工资条_${new Date().toISOString().split('T')[0]}.xlsx`
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功！')
  } catch (error) {
    ElMessage.error('导出失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleMoreAction = (command, row) => {
  switch (command) {
    case 'payslip':
      handleView(row)
      break
    
    case 'delete':
      handleDelete(row)
      break
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除"${row.name}"${row.month}的薪资记录吗？金额：¥${row.totalSalary}`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await hrApi.deleteSalary(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败：' + (error.response?.data?.message || error.message))
      console.error(error)
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true
    
    const submitData = { ...form }
    
    if (isEdit.value) {
      await hrApi.updateSalary(form.id, submitData)
      ElMessage.success('编辑成功')
    } else {
      await hrApi.createSalary(submitData)
      ElMessage.success('新增成功')
    }
    
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    if (error !== false) {
      ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
      console.error(error)
    }
  } finally {
    submitting.value = false
  }
}

const handleDialogClose = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

const handlePrintPayslip = () => {
  if (!currentPayslip.value) return
  
  const printContent = createPayslipContent(currentPayslip.value)
  
  // 创建新窗口进行打印
  const printWindow = window.open('', '_blank')
  printWindow.document.write(printContent)
  printWindow.document.close()
  printWindow.focus()
  
  // 等待内容加载完成后打印
  setTimeout(() => {
    printWindow.print()
    printWindow.close()
  }, 500)
}

// 将数字转换为中文大写
const toChineseNumber = (num) => {
  if (!num || num === 0) return '零元整'
  
  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']
  const units = ['', '拾', '佰', '仟', '万', '拾', '佰', '仟', '亿']
  
  const integerPart = Math.floor(parseFloat(num))
  const decimalPart = Math.round((parseFloat(num) - integerPart) * 100)
  
  let result = ''
  
  // 处理整数部分
  if (integerPart > 0) {
    let integerStr = integerPart.toString()
    let zeroCount = 0
    
    for (let i = 0; i < integerStr.length; i++) {
      const digit = parseInt(integerStr[i])
      const unit = units[integerStr.length - 1 - i]
      
      if (digit === 0) {
        zeroCount++
        if (i === integerStr.length - 1 || integerStr[i + 1] !== '0') {
          if (zeroCount === 1) result += digits[digit]
        }
      } else {
        zeroCount = 0
        result += digits[digit] + unit
      }
    }
    result += '元'
  }
  
  // 处理小数部分
  if (decimalPart > 0) {
    const jiao = Math.floor(decimalPart / 10)
    const fen = decimalPart % 10
    
    if (jiao > 0) result += digits[jiao] + '角'
    if (fen > 0) result += digits[fen] + '分'
  } else {
    result += '整'
  }
  
  return result
}

// 创建工资条打印内容
const createPayslipContent = (data) => {
  const currentDate = dayjs().format('YYYY年MM月DD日')
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>工资条 - ${data.staff_name} (${data.month})</title>
      <style>
        @page { margin: 20mm; }
        body { 
          font-family: 'Microsoft YaHei', Arial, sans-serif; 
          font-size: 14px; 
          line-height: 1.8;
          margin: 0;
          padding: 30px;
        }
        .header { 
          text-align: center; 
          margin-bottom: 40px;
          border-bottom: 3px double #333;
          padding-bottom: 20px;
        }
        .header h1 { 
          margin: 0; 
          font-size: 28px;
          font-weight: bold;
          letter-spacing: 2px;
        }
        .employee-info {
          margin-bottom: 30px;
          padding: 15px;
          background: #f9f9f9;
          border-left: 4px solid #409EFF;
        }
        .info-row {
          display: flex;
          margin-bottom: 10px;
        }
        .info-label {
          width: 100px;
          font-weight: bold;
          color: #333;
        }
        .info-value {
          flex: 1;
          color: #666;
        }
        .salary-details {
          margin-bottom: 30px;
        }
        .details-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 15px;
          color: #333;
          border-bottom: 1px solid #ddd;
          padding-bottom: 5px;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-bottom: 20px;
        }
        th, td { 
          border: 1px solid #ddd; 
          padding: 12px; 
          text-align: left;
          vertical-align: middle;
        }
        th { 
          background-color: #f5f5f5; 
          font-weight: bold;
          text-align: center;
          font-size: 14px;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .money { 
          font-weight: bold; 
          color: #333;
          font-size: 16px;
        }
        .total-row {
          background-color: #f0f8ff;
          font-weight: bold;
        }
        .total { 
          font-weight: bold; 
          color: #e74c3c;
          font-size: 18px;
        }
        .negative { color: #e74c3c; }
        .chinese-amount {
          font-size: 16px;
          font-weight: bold;
          color: #2c3e50;
          padding: 10px;
          background: #ecf0f1;
          border-radius: 5px;
          margin-bottom: 20px;
        }
        .footer { 
          margin-top: 50px;
          text-align: center;
          font-size: 12px;
          color: #666;
        }
        .signature-area {
          margin-top: 40px;
          display: flex;
          justify-content: space-between;
        }
        .signature-box {
          width: 200px;
          text-align: center;
        }
        .signature-line {
          border-bottom: 1px solid #333;
          height: 30px;
          margin-bottom: 5px;
        }
        .seal {
          position: absolute;
          right: 100px;
          top: 100px;
          width: 120px;
          height: 120px;
          border: 2px solid red;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: red;
          font-size: 20px;
          font-weight: bold;
          transform: rotate(-15deg);
          opacity: 0.7;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>工资条</h1>
      </div>
      
      <div class="employee-info">
        <div class="info-row">
          <span class="info-label">员工编号：</span>
          <span class="info-value">${data.employeeCode}</span>
        </div>
        <div class="info-row">
          <span class="info-label">员工姓名：</span>
          <span class="info-value">${data.staff_name}</span>
        </div>
        <div class="info-row">
          <span class="info-label">所属部门：</span>
          <span class="info-value">${data.department}</span>
        </div>
        <div class="info-row">
          <span class="info-label">工资月份：</span>
          <span class="info-value">${data.month}</span>
        </div>
        <div class="info-row">
          <span class="info-label">发放状态：</span>
          <span class="info-value">${getStatusText(data.payment_status)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">发放时间：</span>
          <span class="info-value">${data.payment_status == 1 && data.payment_date ? formatDateTime(data.payment_date) : '未发放'}</span>
        </div>
      </div>
      
      <div class="salary-details">
        <div class="details-title">工资明细</div>
        <table>
          <thead>
            <tr>
              <th style="width: 30%">项目</th>
              <th style="width: 35%">金额（元）</th>
              <th style="width: 35%">备注</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>基本工资</td>
              <td class="text-right money">¥${data.base_salary || 0}</td>
              <td class="text-center">月度基本工资</td>
            </tr>
            <tr>
              <td>绩效奖金</td>
              <td class="text-right money">¥${data.performance_bonus || 0}</td>
              <td class="text-center">绩效奖励</td>
            </tr>
            <tr>
              <td>加班费</td>
              <td class="text-right money">¥${data.overtime_pay || 0}</td>
              <td class="text-center">加班补偿</td>
            </tr>
            <tr>
              <td>补贴</td>
              <td class="text-right money">¥${data.allowance || 0}</td>
              <td class="text-center">各类补贴</td>
            </tr>
            <tr>
              <td>扣款</td>
              <td class="text-right negative">-¥${data.deduction || 0}</td>
              <td class="text-center">各类扣款</td>
            </tr>
            <tr class="total-row">
              <td><strong>实发工资</strong></td>
              <td class="text-right total">¥${data.total_salary || 0}</td>
              <td class="text-center">实际发放金额</td>
            </tr>
          </tbody>
        </table>
        
        <div class="chinese-amount">
          人民币大写：${toChineseNumber(data.total_salary || 0)}
        </div>
        
        ${data.remarks ? `
        <div style="margin-top: 20px; padding: 15px; background: #fef5e7; border-left: 4px solid #f39c12; border-radius: 5px;">
          <strong style="color: #333;">备注说明：</strong>
          <p style="margin: 10px 0 0 0; color: #666; line-height: 1.6;">${data.remarks}</p>
        </div>
        ` : ''}
      </div>
      
      <div class="signature-area">
        <div class="signature-box">
          <div class="signature-line"></div>
          <div>员工签字</div>
        </div>
        <div class="signature-box">
          <div class="signature-line"></div>
          <div>财务审核</div>
        </div>
        <div class="signature-box">
          <div class="signature-line"></div>
          <div>部门主管</div>
        </div>
      </div>
      
      <div class="footer">
        <p>打印日期：${currentDate} &nbsp;&nbsp;&nbsp;&nbsp; 系统生成工资条</p>
        <p>如有疑问，请联系人事部门</p>
      </div>
      
      <div class="seal">财务专用章</div>
    </body>
    </html>
  `
  
  return html
}

const handleSizeChange = (val) => {
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchData()
}

// 批量打印工资条
const handleBatchPrint = () => {
  if (tableData.value.length === 0) {
    ElMessage.warning('没有数据可打印')
    return
  }
  
  const printContent = createBatchPayslipContent(tableData.value)
  
  // 创建新窗口进行打印
  const printWindow = window.open('', '_blank')
  printWindow.document.write(printContent)
  printWindow.document.close()
  printWindow.focus()
  
  // 等待内容加载完成后打印
  setTimeout(() => {
    printWindow.print()
    printWindow.close()
  }, 500)
}

// 创建批量工资条打印内容
const createBatchPayslipContent = (data) => {
  const currentDate = dayjs().format('YYYY年MM月DD日')
  const month = searchForm.month || dayjs().format('YYYY-MM')
  
  // 计算统计数据
  const totalEmployees = data.length
  const totalSalary = data.reduce((sum, item) => sum + (parseFloat(item.total_salary) || 0), 0)
  const paidCount = data.filter(item => parseInt(item.payment_status) === 1).length
  const unpaidCount = totalEmployees - paidCount
  
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>工资表 - ${month}</title>
      <style>
        @page { margin: 20mm; }
        body { 
          font-family: 'Microsoft YaHei', Arial, sans-serif; 
          font-size: 12px; 
          line-height: 1.5;
          margin: 0;
          padding: 20px;
        }
        .header { 
          text-align: center; 
          margin-bottom: 30px;
          border-bottom: 2px solid #333;
          padding-bottom: 10px;
        }
        .header h1 { 
          margin: 0; 
          font-size: 24px;
          font-weight: bold;
        }
        .header p { 
          margin: 5px 0 0 0; 
          font-size: 14px;
          color: #666;
        }
        .summary { 
          margin-bottom: 20px;
          padding: 15px;
          background: #f5f5f5;
          border-radius: 5px;
        }
        .summary-item {
          display: inline-block;
          margin-right: 30px;
          font-weight: bold;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-bottom: 20px;
        }
        th, td { 
          border: 1px solid #ddd; 
          padding: 8px; 
          text-align: left;
          vertical-align: middle;
        }
        th { 
          background-color: #f2f2f2; 
          font-weight: bold;
          text-align: center;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .money { font-weight: bold; color: #333; }
        .total { 
          font-weight: bold; 
          color: #409EFF;
          font-size: 14px;
        }
        .negative { color: #F56C6C; }
        .footer { 
          margin-top: 30px;
          text-align: right;
          font-size: 12px;
          color: #666;
        }
        .page-break { page-break-before: always; }
        .payslip-section {
          margin-bottom: 40px;
          page-break-inside: avoid;
        }
        .employee-header {
          font-size: 16px;
          font-weight: bold;
          color: #333;
          margin-bottom: 10px;
          padding: 8px;
          background: #f0f8ff;
          border-left: 4px solid #409EFF;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>工资表</h1>
        <p>月份：${month} &nbsp;&nbsp;&nbsp;&nbsp; 打印日期：${currentDate}</p>
      </div>
      
      <div class="summary">
        <span class="summary-item">总人数：${totalEmployees}人</span>
        <span class="summary-item">应发总额：¥${totalSalary.toFixed(2)}</span>
        <span class="summary-item">已发人数：${paidCount}人</span>
        <span class="summary-item">待发人数：${unpaidCount}人</span>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>序号</th>
            <th>员工编号</th>
            <th>员工姓名</th>
            <th>部门</th>
            <th>基本工资</th>
            <th>奖金</th>
            <th>加班费</th>
            <th>补贴</th>
            <th>扣款</th>
            <th>实发工资</th>
            <th>发放状态</th>
          </tr>
        </thead>
        <tbody>
  `
  var testHtml='';
  data.forEach((item, index) => {
    
    html += `
      <tr>
        <td class="text-center">${index + 1}</td>
        <td>${item.employeeCode}</td>
        <td>${item.staff_name}</td>
        <td>${item.department}</td>
        <td class="text-right money">¥${item.base_salary || 0}</td>
        <td class="text-right money">¥${item.performance_bonus || 0}</td>
        <td class="text-right money">¥${item.overtime_pay || 0}</td>
        <td class="text-right money">¥${item.allowance || 0}</td>
        <td class="text-right negative">-¥${item.deduction || 0}</td>
        <td class="text-right total">¥${item.total_salary || 0}</td>
        <td class="text-center">${getStatusText(item.payment_status)}</td>
      </tr>
    `
  })
  
  html += `
        </tbody>
      </table>
      
      <div class="footer">
        <p>制表人：系统管理员 &nbsp;&nbsp;&nbsp;&nbsp; 审核人：___________________</p>
        <p>签字确认：___________________ &nbsp;&nbsp;&nbsp;&nbsp; 日期：___________________</p>
      </div>
      
      <!-- 详细工资条 -->
      <div class="page-break"></div>
      <div class="header">
        <h1>工资条详情</h1>
        <p>月份：${month} &nbsp;&nbsp;&nbsp;&nbsp; 打印日期：${currentDate}</p>
      </div>
  `
  
  // 添加每个人的详细工资条
  data.forEach((item, index) => {
    if (index > 0) {
      html += '<div class="page-break"></div>'
    }
    
    html += `
      <div class="payslip-section">
        <div class="employee-header">
          ${index + 1}. ${item.staff_name} - ${item.employeeCode}
        </div>
        
        <table style="margin-bottom: 10px;">
          <tr>
            <td style="width: 25%; background: #f9f9f9; font-weight: bold;">员工姓名</td>
            <td style="width: 25%;">${item.staff_name}</td>
            <td style="width: 25%; background: #f9f9f9; font-weight: bold;">员工编号</td>
            <td style="width: 25%;">${item.employeeCode}</td>
          </tr>
          <tr>
            <td style="background: #f9f9f9; font-weight: bold;">所属部门</td>
            <td>${item.department}</td>
            <td style="background: #f9f9f9; font-weight: bold;">工资月份</td>
            <td>${item.month}</td>
          </tr>
          <tr>
            <td style="background: #f9f9f9; font-weight: bold;">发放状态</td>
            <td>${getStatusText(item.payment_status)}</td>
            <td style="background: #f9f9f9; font-weight: bold;">发放时间</td>
            <td>${item.payment_status == 1 && item.payment_date ? formatDateTime(item.payment_date) : '未发放'}</td>
          </tr>
        </table>
        
        <table>
          <thead>
            <tr>
              <th style="width: 30%">项目</th>
              <th style="width: 35%">金额（元）</th>
              <th style="width: 35%">备注</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>基本工资</td>
              <td class="text-right money">¥${item.base_salary || 0}</td>
              <td class="text-center">月度基本工资</td>
            </tr>
            <tr>
              <td>绩效奖金</td>
              <td class="text-right money">¥${item.performance_bonus || 0}</td>
              <td class="text-center">绩效奖励</td>
            </tr>
            <tr>
              <td>加班费</td>
              <td class="text-right money">¥${item.overtime_pay || 0}</td>
              <td class="text-center">加班补偿</td>
            </tr>
            <tr>
              <td>补贴</td>
              <td class="text-right money">¥${item.allowance || 0}</td>
              <td class="text-center">各类补贴</td>
            </tr>
            <tr>
              <td>扣款</td>
              <td class="text-right negative">-¥${item.deduction || 0}</td>
              <td class="text-center">各类扣款</td>
            </tr>
            <tr style="background-color: #f0f8ff; font-weight: bold;">
              <td>实发工资</td>
              <td class="text-right total">¥${item.total_salary || 0}</td>
              <td class="text-center">实际发放金额</td>
            </tr>
          </tbody>
        </table>
        
        <div style="margin-top: 10px; padding: 8px; background: #ecf0f1; border-radius: 5px; text-align: center; font-weight: bold; color: #2c3e50;">
          人民币大写：${toChineseNumber(item.total_salary || 0)}
        </div>
        
        ${item.remarks ? `
        <div style="margin-top: 10px; padding: 10px; background: #fef5e7; border-left: 3px solid #f39c12;">
          <strong>备注：</strong>${item.remarks}
        </div>
        ` : ''}
        
        <div style="margin-top: 15px; display: flex; justify-content: space-between; font-size: 11px;">
          <span>员工签字：___________________</span>
          <span>日期：___________________</span>
        </div>
      </div>
    `
  })
  
  html += `
    </body>
    </html>
  `
  
  return html
}

// 生命周期
onMounted(() => {
  loadDepartments();
  fetchData()
})
</script>

<style scoped>
.salary-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 10px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: white;
  font-size: 20px;
}

.stat-content {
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

.salary-amount {
  font-weight: bold;
  color: #67c23a;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.payslip-content {
  padding: 20px;
}

.payslip-header {
  text-align: center;
  margin-bottom: 20px;
}

.payslip-header h3 {
  margin: 0;
  color: #303133;
}

.salary-total {
  font-weight: bold;
  color: #67c23a;
  font-size: 16px;
}

.payslip-remark {
  margin-top: 20px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}
</style>