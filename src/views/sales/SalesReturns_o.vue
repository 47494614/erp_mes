<template>
  <div class="returns-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>销售退货管理</h2>
      <el-button type="primary" @click="showCreateDialog">
        <el-icon><Plus /></el-icon> 增加退货单
      </el-button>
    </div>
    
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="退货单号/客户">
          <el-input
            v-model="searchQuery"
            placeholder="退货单号/订单号/客户名称"
            @keyup.enter="handleSearch"
            clearable
          ></el-input>
        </el-form-item>
        
        <el-form-item label="退货状态">
          <el-select style="width: 120px;" v-model="statusFilter" placeholder="退货状态" clearable @change="handleSearch" >
            <el-option
              v-for="item in returnStatuses"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleSearch"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <div class="statistics-row">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-value">{{ returnStats.total }}</div>
        <div class="stat-label">全部退货</div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-value">{{ returnStats.pending }}</div>
        <div class="stat-label">待审批</div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-value">{{ returnStats.approved }}</div>
        <div class="stat-label">已审批</div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-value">{{ returnStats.completed }}</div>
        <div class="stat-label">已完成</div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-value">{{ returnStats.rejected }}</div>
        <div class="stat-label">已拒绝</div>
      </el-card>
    </div>

    <!-- 退货单表格 -->
    <el-card class="data-card">
      <el-table 
        :data="returnRecords" 
        border
        style="width: 100%" 
        v-loading="loading"
        :max-height="tableHeight"
        table-layout="fixed"
      >
        <el-table-column type="expand" width="50">
          <template #default="props">
            <div class="return-detail">
              <el-descriptions :column="3" border>
                <el-descriptions-item label="原订单号">{{ props.row.orderNo }}</el-descriptions-item>
                <el-descriptions-item label="客户名称">{{ props.row.customerName }}</el-descriptions-item>
                <el-descriptions-item label="退货日期">{{ formatDate(props.row.returnDate) }}</el-descriptions-item>
                <el-descriptions-item label="退款金额">¥{{ props.row.returnAmount.toFixed(2) }}</el-descriptions-item>
                <el-descriptions-item label="退货原因" :span="2">{{ props.row.reason || '无' }}</el-descriptions-item>
              </el-descriptions>
              
              <div class="products-title">退货物品</div>
              <el-table :data="props.row.items || []" border style="width: 100%" table-layout="fixed">
                <el-table-column prop="productCode" label="产品编码" width="120" />
                <el-table-column prop="productName" label="产品名称" />
                <el-table-column prop="specification" label="规格" />
                <el-table-column prop="quantity" label="数量" width="100" />
                <el-table-column prop="unitPrice" label="单价" width="120">
                  <template #default="{ row }">
                    ¥{{ row.unitPrice ? row.unitPrice.toFixed(2) : '0.00' }}
                  </template>
                </el-table-column>
                <el-table-column prop="amount" label="金额" width="120">
                  <template #default="{ row }">
                    ¥{{ row.amount ? row.amount.toFixed(2) : '0.00' }}
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="id" label="退货单号" width="150" fixed />
        <el-table-column prop="orderNo" label="原订单号" width="150" />
        <el-table-column prop="customerName" label="客户名称" min-width="150" />
        <el-table-column prop="returnDate" label="退货日期" width="120">
          <template #default="scope">
            {{ formatDate(scope.row.returnDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="returnAmount" label="退款金额" width="120">
          <template #default="scope">
            ¥{{ scope.row.returnAmount.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <div class="table-operations">
              <div class="operation-group">
                <el-button link type="primary" size="small" @click="handleView(scope.row)">
                  <el-icon><View /></el-icon>查看
                </el-button>
              </div>
              
              <div class="operation-group">
                <el-button link type="success" size="small" @click="handleApprove(scope.row)" :disabled="scope.row.status !== '待审批'">
                  <el-icon><Check /></el-icon>审批
                </el-button>
              </div>
            </div>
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
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '创建退货单' : '编辑退货单'"
      width="60%"
      destroy-on-close
    >
      <el-form :model="outboundForm" ref="outboundFormRef" :rules="rules" label-width="100px">
        <el-form-item label="销售出库单" prop="order_id">
          <el-select v-model="outboundForm.order_id" placeholder="请选择可发货状态的订单" @change="handleOrderChange" style="width: 100%">
            <el-option
              v-for="order in outbounds"
              :key="order.id"
              :label="`${order.outbound_no} - ${order.customer_name || ''} `"
              :value="order.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="客户名称">
          <el-input v-model="outboundForm.customer_name" placeholder="客户信息" disabled />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系人">
              <el-input v-model="outboundForm.contact" placeholder="联系人" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="outboundForm.phone" placeholder="联系电话" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="收货地址">
          <el-input v-model="outboundForm.address" placeholder="收货地址" disabled />
        </el-form-item>

        <el-form-item label="出库日期" prop="delivery_date">
          <el-date-picker
            v-model="outboundForm.delivery_date"
            type="date"
            placeholder="选择出库日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <!-- <el-form-item label="状态" prop="status">
          <el-select v-model="outboundForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option 
              v-for="item in outboundStatuses" 
              :key="item.value" 
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item> -->
        
        <!-- 出库明细 -->
        <el-form-item label="出库明细">
          <div class="materials-table-container">
            <el-table 
              :data="outboundForm.items" 
              border 
              style="width: 100%" 
              table-layout="fixed"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
              empty-text="请添加出库物料"
            >
              <el-table-column label="物料编码" prop="material_code" width="120" />
              <el-table-column label="物料名称" prop="product_name" width="180" />
              <el-table-column label="规格" prop="specification" width="120" />
              <el-table-column label="数量" width="100">
                <template #default="{ row }">
                  <el-input-number 
                    v-model="row.quantity" 
                    :min="1" 
                    controls-position="right"
                    size="small"
                    style="width: 90px"
                  />
                </template>
              </el-table-column>
              <el-table-column label="单位" prop="unit_name" width="70" />
              <el-table-column label="操作" width="70" fixed="right">
                <template #default="{ $index }">
                  <el-button
                    type="danger"
                    size="small"
                    circle
                    @click="removeItem($index)"
                  >
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <div class="add-material" style="margin-top: 10px;">
              <el-button type="primary" @click="addItem">
                <el-icon><Plus /></el-icon>添加物料
              </el-button>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="备注">
          <el-input type="textarea" v-model="outboundForm.remarks" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitOutbound">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import dayjs from 'dayjs'
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from '@/services/api'
import { salesApi } from '@/services/api'
import { Search, Refresh, Plus, View, Check } from '@element-plus/icons-vue'

const loading = ref(false)
const returnRecords = ref([
  {
    id: 'RET001',
    orderNo: 'ORD001',
    customerName: '张三',
    returnDate: '2023-05-05',
    returnAmount: 500,
    status: '待审批'
  },
  {
    id: 'RET002',
    orderNo: 'ORD002',
    customerName: '李四',
    returnDate: '2023-05-06',
    returnAmount: 750,
    status: '已完成'
  }
])
const dialogType = ref('create')
const dialogVisible = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(2)
const tableHeight = ref('calc(100vh - 280px)')
const searchQuery = ref('')
const statusFilter = ref('')
const dateRange = ref([])
const outboundFormRef = ref(null);
const outbounds = ref([]);//销售出库单

// 表单数据
const outboundForm = ref({
  id: '',
  order_id: '',
  customer_id: '',
  customer_name: '',
  contact: '',
  phone: '',
  address: '',
  delivery_date: '',
  status: 'draft',
  items: [],
  remarks: ''
})
// 退货单统计数据
const returnStats = ref({
  total: 2,
  pending: 1,
  approved: 0,
  completed: 1,
  rejected: 0
})

// 状态映射
const returnStatuses = [
  { value: '待审批', label: '待审批' },
  { value: '已审批', label: '已审批' },
  { value: '已完成', label: '已完成' },
  { value: '已拒绝', label: '已拒绝' }
]

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    '待审批': 'info',
    '已审批': 'warning',
    '已完成': 'success',
    '已拒绝': 'danger'
  }
  return statusMap[status] || 'info'
}

// 显示创建对话框
const showCreateDialog = () => {
  // 检查是否有可发货状态的订单
  
  dialogType.value = 'create'
  outboundForm.value = {
    order_id: '',
    customer_id: '',
    customer_name: '',
    contact: '',
    phone: '',
    address: '',
    delivery_date: new Date(),
    status: 'draft',
    items: [],
    remarks: ''
  }
  dialogVisible.value = true
}

// 显示编辑对话框
const showEditDialog = async (row) => {
  dialogType.value = 'edit'
  
  try {
    // 获取完整的出库单数据
    const response = await salesApi.getReturn(row.id)
    const fullOutboundData = response.data
    
    // 确保表单数据完整
    outboundForm.value = {
      id: row.id,
      order_id: fullOutboundData.order_id || row.order_id,
      customer_id: fullOutboundData.customer_id || row.customer_id,
      customer_name: fullOutboundData.customer_name || row.customer_name,
      contact: fullOutboundData.contact_person || row.contact_name,
      phone: fullOutboundData.contact_phone || row.contact_phone,
      address: fullOutboundData.delivery_address || row.address,
      delivery_date: fullOutboundData.delivery_date || row.delivery_date,
      status: fullOutboundData.status || row.status,
      items: fullOutboundData.items.map(item => ({ ...item,
        material_code: item.product_code || item.material_code || item.code || '',
        unit_name:  item.unit || '',
       })) || [],
      remarks: fullOutboundData.remarks || row.remarks || ''
    }
    
    console.log('编辑出库单表单数据:', outboundForm.value)
    
    dialogVisible.value = true
  } catch (error) {
    console.error('获取出库单详情失败:', error)
    ElMessage.error('获取出库单详情失败')
    
    // 如果获取失败，使用行数据
    outboundForm.value = { ...row }
    dialogVisible.value = true
  }
}

// 计算统计数据
const calculateReturnStats = () => {
  const stats = {
    total: returnRecords.value.length,
    pending: 0,
    approved: 0,
    completed: 0,
    rejected: 0
  }
  
  returnRecords.value.forEach(record => {
    if (record.status === '待审批') stats.pending++
    else if (record.status === '已审批') stats.approved++
    else if (record.status === '已完成') stats.completed++
    else if (record.status === '已拒绝') stats.rejected++
  })
  
  returnStats.value = stats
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

// 获取退货单数据
const fetchData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    setTimeout(() => {
      // 假数据
      returnRecords.value = [
        {
          id: 'RET001',
          orderNo: 'ORD001',
          customerName: '张三',
          returnDate: '2023-05-05',
          returnAmount: 500,
          status: '待审批'
        },
        {
          id: 'RET002',
          orderNo: 'ORD002',
          customerName: '李四',
          returnDate: '2023-05-06',
          returnAmount: 750,
          status: '已完成'
        }
      ]
      total.value = returnRecords.value.length
      calculateReturnStats()
      loading.value = false
    }, 500)
  } catch (error) {
    ElMessage.error('获取退货单数据失败')
    loading.value = false
  }
}
const getSalesOutbound=async () => {
    try {
      const params = {
        page: currentPage.value,
        pageSize: pageSize.value,
        search: searchQuery.value,
        status: statusFilter.value
      }
      const response = await salesApi.getOutboundsAll();
      outbounds.value = response.data.data;
    } catch (error) {
      console.error('获取销售出库单数据失败:', error);
      ElMessage.error('获取销售出库单数据失败');
    }
}
// 在组件挂载时获取数据
onMounted(() => {
  fetchData(),
  getSalesOutbound()
})

const handleView = (row) => {
  ElMessageBox.alert(`退货单号：${row.id}<br>原订单号：${row.orderNo}<br>客户：${row.customerName}<br>退货日期：${row.returnDate}<br>退款金额：${row.returnAmount}`, '退货单详情', {
    dangerouslyUseHTMLString: true
  })
}

const handleApprove = (row) => {
  ElMessageBox.confirm('确定要审批此退货单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success(`退货单 ${row.id} 已审批通过`)
    row.status = '已完成'
    calculateReturnStats()
  }).catch(() => {})
}
</script>

<style scoped>
.returns-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.search-card {
  margin-bottom: 16px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.action-buttons {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.statistics-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.stat-card {
  flex: 1;
  min-width: 200px;
  text-align: center;
  padding: 16px;
  transition: all 0.3s;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.data-card {
  margin-bottom: 20px;
}

.table-operations {
  display: flex;
  gap: 8px;
}

.operation-group {
  display: flex;
  gap: 4px;
}

.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.return-detail {
  padding: 16px;
}

.products-title {
  margin: 16px 0;
  font-weight: bold;
  font-size: 16px;
}
</style>