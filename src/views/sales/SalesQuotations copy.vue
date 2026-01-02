<template>
  <div class="quotation-container">
    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-value">{{ quotationStats.total }}</div>
        <div class="stat-label">全部报价</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ quotationStats.pending }}</div>
        <div class="stat-label">待确认</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ quotationStats.confirmed }}</div>
        <div class="stat-label">已确认</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ quotationStats.converted }}</div>
        <div class="stat-label">已转订单</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ quotationStats.expired }}</div>
        <div class="stat-label">已过期</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ conversionRate }}%</div>
        <div class="stat-label">转化率</div>
      </div>
    </div>

    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>报价单管理</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <div class="search-container">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchQuery"
              placeholder="报价单号/客户名称"
              @keyup.enter="handleSearch"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          
          <el-col :span="4">
            <el-select v-model="statusFilter" placeholder="报价状态" clearable @change="handleSearch" style="width: 100%">
              <el-option
                v-for="item in quotationStatuses"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-col>
          
          <el-col :span="8">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              @change="handleSearch"
              style="width: 100%"
            />
          </el-col>
          
          <el-col :span="6">
            <div class="search-buttons">
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>查询
              </el-button>
              
              <el-button type="primary" @click="showCreateDialog">
                <el-icon><Plus /></el-icon>新增
              </el-button>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 报价单表格 -->
      <el-table 
        :data="quotations" 
        border
        style="width: 100%; margin-top: 16px;"
        v-loading="loading"
        :max-height="tableHeight"
      >
        <el-table-column prop="id" label="报价单号" width="150" />
        <el-table-column prop="customerName" label="客户名称" width="180" />
        <el-table-column prop="quotationDate" label="报价日期">
          <template #default="scope">
            {{ formatDate(scope.row.quotationDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="报价金额">
          <template #default="scope">
            ¥{{ scope.row.totalAmount.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleView(scope.row)">
              <el-icon><View /></el-icon>查看
            </el-button>
            <el-button link type="success" size="small" @click="handleConvert(scope.row)">
              转为订单
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>
    
    <!-- 创建/编辑报价单对话框 -->
    <el-dialog
      :title="dialogType === 'add' ? '新增订单' : '编辑订单'"
      v-model="dialogVisible"
      width="60%"
    >
      <el-form :model="quotationForm" :rules="rules" ref="quotationFormRef" label-width="100px">
        <el-form-item label="客户名称" prop="customer_id">
          <el-select 
            v-model="quotationForm.customer_id" 
            placeholder="请选择客户"
            filterable
            @change="handleCustomerChange"
            style="width: 100%"
          >
            <el-option
              v-for="item in customers"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="联系人" prop="contact">
          <el-input v-model="quotationForm.contact" placeholder="请输入联系人" />
        </el-form-item>
        
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="quotationForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        
        <el-form-item label="收货地址" prop="address">
          <el-input v-model="quotationForm.address" type="textarea" placeholder="请输入收货地址" />
        </el-form-item>
        
        <el-form-item label="交付日期" prop="deliveryDate">
          <el-date-picker
            v-model="quotationForm.deliveryDate"
            type="date"
            placeholder="选择交付日期"
          />
        </el-form-item>
        
        <el-form-item label="订单物料">
          <div class="materials-table">
            <el-table :data="quotationForm.items" border>
              <el-table-column label="物料">
                <template #default="{ row, $index }">
                  <el-select 
                    v-model="row.code" 
                    placeholder="选择物料"
                    filterable
                    clearable
                    @change="(val) => handleMaterialChange(val, $index)"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in products"
                      :key="item.code"
                      :label="item.label"
                      :value="item.code"
                    >
                      <div style="display: flex; justify-content: space-between; align-items: center; width: 100%">
                        <span style="font-weight: bold">{{ item.code }}</span>
                        <span style="color: #8492a6; font-size: 13px">{{ item.name }}</span>
                      </div>
                    </el-option>
                  </el-select>
                  <div style="font-size: 12px; color: #999; margin-top: 5px;" v-if="dialogType === 'edit'">
                    {{row.material_id ? `ID:${row.material_id}, 编码:${row.code}` : ''}}
                  </div>
                </template>
              </el-table-column>
              
              <el-table-column label="规格" width="180">
                <template #default="{ row }">
                  <el-input v-model="row.specification" disabled />
                </template>
              </el-table-column>
              
              <el-table-column label="数量" width="150">
                <template #default="{ row }">
                  <el-input-number 
                    v-model="row.quantity" 
                    :min="1"
                    @change="(val) => calculateItemAmount($index)" 
                  />
                </template>
              </el-table-column>
              
              <el-table-column label="单价" width="150">
                <template #default="{ row }">
                  <el-input-number
                    v-model="row.unit_price"
                    :min="0"
                    :precision="2"
                    :step="0.1"
                    @change="(val) => calculateItemAmount($index)"
                  />
                </template>
              </el-table-column>
              
              <el-table-column label="金额" width="120">
                <template #default="{ row }">
                  ¥{{ row.amount.toFixed(2) }}
                </template>
              </el-table-column>
              
              <el-table-column label="操作" width="100">
                <template #default="{ $index }">
                  <el-button
                    type="danger"
                    circle
                    @click="removeMaterial($index)"
                  >
                    <el-icon><delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <div class="add-material">
              <el-button type="primary" @click="addMaterial">
                <el-icon><plus /></el-icon>添加物料
              </el-button>
            </div>
          </div>
        </el-form-item>
        
        <el-form-item label="订单备注" prop="remark">
          <el-input
            v-model="quotationForm.remark"
            type="textarea"
            placeholder="请输入订单备注"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import dayjs from 'dayjs'
import { ref, onMounted, computed } from 'vue'
import { message } from 'ant-design-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from '@/services/api'
import { baseDataApi, salesApi, inventoryApi, productionApi } from '@/services/api'
import { Search, Refresh, Plus, Download, Upload, View } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(false)
const quotations = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const tableHeight = ref('calc(100vh - 280px)')
const searchQuery = ref('')
const statusFilter = ref('')
const dateRange = ref([])

// 报价单统计数据
const quotationStats = ref({
  total: 0,
  pending: 0,
  confirmed: 0,
  converted: 0,
  expired: 0
})

const monthlyQuotations = ref(0)
const monthlyAmount = ref(0)
const conversionRate = ref(0)
const customers = ref([])
const dialogVisible = ref(false)
const dialogType = ref('create')
const quotationFormRef = ref(null)

// 表单数据
const quotationForm = ref({
  customer_id: '',
  items: [
    {
      product_name: '',
      quantity: 1,
      unit_price: 0
    }
  ],
  remarks: ''
})

// 表单验证规则
const rules = {
  customer_id: [
    { required: true, message: '请选择客户', trigger: 'change' }
  ]
}

// 状态映射
const quotationStatuses = [
  { value: '待确认', label: '待确认' },
  { value: '已确认', label: '已确认' },
  { value: '已转订单', label: '已转订单' },
  { value: '已过期', label: '已过期' }
]

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    '待确认': 'info',
    '已确认': 'success',
    '已转订单': 'primary',
    '已过期': 'danger'
  }
  return statusMap[status] || 'info'
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

// 计算统计数据
const calculateQuotationStats = () => {
  const stats = {
    total: quotations.value.length,
    pending: 0,
    confirmed: 0,
    converted: 0,
    expired: 0
  }
  
  quotations.value.forEach(quotation => {
    if (quotation.status === '待确认') stats.pending++
    else if (quotation.status === '已确认') stats.confirmed++
    else if (quotation.status === '已转订单') stats.converted++
    else if (quotation.status === '已过期') stats.expired++
  })
  
  quotationStats.value = stats
}

// 搜索方法
const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

// 重置搜索方法
const resetSearch = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  dateRange.value = []
  fetchData()
}

// 获取报价单数据
const fetchData = async () => {
  loading.value = true
  try {
    // 这里应该从后端获取数据
    // 模拟API调用
    setTimeout(() => {
      quotations.value = [
        {
          id: 'QUO001',
          customerName: '张三',
          quotationDate: '2023-05-01',
          totalAmount: 10000,
          status: '待确认'
        },
        {
          id: 'QUO002',
          customerName: '李四',
          quotationDate: '2023-05-02',
          totalAmount: 15000,
          status: '已确认'
        }
      ]
      total.value = quotations.value.length
      calculateQuotationStats()
      loading.value = false
    }, 500)
  } catch (error) {
    ElMessage.error('获取报价单数据失败')
    loading.value = false
  }
}
const fetchCustomers = async () => {
  try {
    console.log('开始获取客户和物料数据...')
    const customersRes = await baseDataApi.getCustomers();
    
    // 处理客户数据 - 确保是数组
    if (customersRes.data && Array.isArray(customersRes.data)) {
      customers.value = customersRes.data
    } else if (customersRes.data && customersRes.data.list && Array.isArray(customersRes.data.list)) {
      customers.value = customersRes.data.list
    } else if (Array.isArray(customersRes.data)) {
      customers.value = customersRes.data
    } else if (Array.isArray(customersRes)) {
      customers.value = customersRes
    } else {
      customers.value = []
      console.error('客户数据格式不正确:', customersRes)
    }

    // 处理客户数据 - 确保是数组
    if (customersRes.data && Array.isArray(customersRes.data.list)) {
      customers.value = customersRes.data.list
    } else if (Array.isArray(customersRes.data)) {
      customers.value = customersRes.data
    } else {
      customers.value = []
      console.error('客户数据格式不正确:', customersRes)
    }

    console.log('处理后的客户数据:', customers.value)
  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取客户或产品数据失败')
  }
}
// 在组件挂载时获取数据
onMounted(() => {
  fetchData()
  // 获取客户数据
  fetchCustomers()
})

// 添加明细项
const addItem = () => {
  quotationForm.value.items.push({
    product_name: '',
    quantity: 1,
    unit_price: 0
  })
}

// 移除明细项
const removeItem = (index) => {
  quotationForm.value.items.splice(index, 1)
}

// 显示创建对话框
const showCreateDialog = () => {
  dialogType.value = 'create'
  quotationForm.value = {
    customer_id: '',
    items: [
      {
        product_name: '',
        quantity: 1,
        unit_price: 0
      }
    ],
    remarks: ''
  }
  dialogVisible.value = true
}

// 提交报价单
const submitQuotation = async () => {
  // 实现提交逻辑
  dialogVisible.value = false
  ElMessage.success('报价单已保存')
  fetchData()
}

// 刷新数据
const refreshData = () => {
  fetchData()
}

const handleView = (row) => {
  ElMessageBox.alert(`报价单号：${row.id}<br>客户：${row.customerName}<br>日期：${row.quotationDate}<br>金额：${row.totalAmount}`, '报价单详情', {
    dangerouslyUseHTMLString: true
  })
}

const handleConvert = (row) => {
  ElMessageBox.confirm('确定将此报价单转为销售订单？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success(`报价单 ${row.id} 已转为销售订单`)
  }).catch(() => {})
}
</script>

<style scoped>
.quotation-container {
  padding: 16px;
}

.search-container {
  margin-bottom: 16px;
}

.search-buttons {
  display: flex;
  gap: 8px;
}

.stat-cards {
  display: flex;
  margin-bottom: 16px;
  gap: 16px;
}

.stat-card {
  background-color: #fff;
  border-radius: 4px;
  padding: 16px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  flex: 1;
  text-align: center;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}
.orders-container {
  padding: 20px;
}
.order-detail {
  padding: 10px;
}
.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-row {
  margin-bottom: 16px;
  border-bottom: 1px dashed #eee;
  padding-bottom: 16px;
}
</style>