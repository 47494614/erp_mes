<template>
  <div class="outbound-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>销售退货管理</h2>
      <el-button v-permission="'sales:returns:add'" type="primary" @click="showCreateDialog">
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
            value-format="YYYY-MM-DD"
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
        
        <el-table-column type="index" label="序号" width="60" fixed />
        <el-table-column prop="return_no" label="退货单号" width="150" fixed />
        <el-table-column prop="order_no" label="原订单号" width="150" />
        <el-table-column prop="customer_name" label="客户名称" min-width="150" />
        <el-table-column prop="return_date" label="退货日期" width="120">
          <template #default="scope">
            {{ formatDate(scope.row.return_date) }}
          </template>
        </el-table-column>
        <el-table-column prop="returnAmount" label="退款金额" width="120">
          <template #default="scope">
            ¥{{ scope.row.returnAmount}}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="操作时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <div class="table-operations">
              <div class="operation-group">
                <el-button link type="primary" size="small" @click="showDetails(scope.row)">
                  <el-icon><View /></el-icon>查看
                </el-button>
                <el-dropdown v-if="['draft', 'pending','approved'].includes(scope.row.status)">
                <el-button link type="primary" size="small">
                  更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item  v-if="hasPermission('sales:returns:edit') && scope.row.status === 'draft'" @click="handleStatusChange(scope.row, 'pending')">
                      <el-icon><CaretRight /></el-icon>提交审核
                    </el-dropdown-item>
                    <el-dropdown-item  v-if="hasPermission('sales:returns:audit') && scope.row.status === 'pending'" @click="handleStatusChange(scope.row, 'approved')">
                      <el-icon><Check /></el-icon>审批
                    </el-dropdown-item>
                    <el-dropdown-item  v-if="hasPermission('sales:returns:audit') && scope.row.status === 'approved'" @click="handleStatusChange(scope.row, 'completed')">
                      <el-icon><Check /></el-icon>完成
                    </el-dropdown-item>
                    <el-dropdown-item v-if="hasPermission('sales:returns:audit')" @click="handleStatusChange(scope.row, 'rejected')">
                      <el-icon><Close /></el-icon>拒绝
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              </div>

              <el-button v-permission="'sales:returns:edit'" v-if="scope.row.status === 'draft'" link type="primary" size="small" @click="showEditDialog(scope.row)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button v-permission="'sales:returns:delete'" v-if="scope.row.status === 'draft'" link type="danger" size="small" @click="handleDelete(scope.row)">
                <el-icon><Delete /></el-icon>删除
              </el-button>
              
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
          @size-change="fetchRetrunLists"
          @current-change="fetchRetrunLists"
        />
      </div>
    </el-card>

    <!-- 退货单详情对话框 -->
    <el-dialog v-model="detailsVisible" title="退货单详情" width="50%">
      <div v-if="currentOutbound" v-loading="!currentOutbound">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="退货单号">{{ currentOutbound.return_no }}</el-descriptions-item>
          <el-descriptions-item label="销售出货单号">{{ currentOutbound.outbound_no }}</el-descriptions-item>
          <el-descriptions-item label="客户名称">{{ currentOutbound.customer_name }}</el-descriptions-item>
          <el-descriptions-item label="退货日期">{{ formatDate(currentOutbound.return_date) }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentOutbound.status)">{{ getStatusText(currentOutbound.status) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDateTime(currentOutbound.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="采购标题" :span="2">{{ currentOutbound.title || '' }}</el-descriptions-item>
          <el-descriptions-item label="退货原因" :span="2">{{ currentOutbound.return_reason || '' }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentOutbound.remarks || '' }}</el-descriptions-item>
        </el-descriptions>

        <h3 class="mt-4">退货明细</h3>
        <el-table :data="currentOutbound.items || []" style="width: 100%" border>
          <el-table-column prop="code" label="物料编码" width="120" />
          <el-table-column prop="material_name" label="物料名称" width="120" />
          <el-table-column prop="specification" label="规格" />
          <el-table-column prop="return_quantity" label="数量" width="100" />
          <el-table-column prop="price" label="价格" width="100" />
          <el-table-column prop="total_price" label="退款金额" width="100" />
          <el-table-column prop="unit_name" label="单位" width="80" />
          <el-table-column prop="remarks" label="备注" width="100" />
        </el-table>
      </div>
    </el-dialog>

    <!-- 创建/编辑退货单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '创建退货单' : '编辑退货单'"
      width="60%"
      destroy-on-close
    >
      <el-form :model="outboundForm" ref="outboundFormRef" :rules="rules" label-width="100px">
        <el-form-item label="销售出货单" prop="order_id">
          <el-select v-model="outboundForm.order_id" placeholder="请选择退货单" @change="handleOrderChange" style="width: 100%">
            <el-option
              v-for="order in orders"
              :key="order.id"
              :label="`${order.outbound_no} - ${order.customer_name || ''  } - ${order.remarks || ''  }`"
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

        <el-form-item label="退货日期" prop="return_date">
          <el-date-picker
            v-model="outboundForm.return_date"
            type="date"
            placeholder="选择退货日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="退货标题" prop="title">
          <el-input v-model="outboundForm.title" placeholder="写点什么好记的"  />
        </el-form-item>
        <el-form-item label="退货原因" prop="return_reason">
          <el-input v-model="outboundForm.return_reason" placeholder="退货原因"  />
        </el-form-item>
       
        
        <!-- 退货明细 -->
        <el-form-item label="退货明细">
          <div class="materials-table-container">
            <el-table 
              :data="outboundForm.items" 
              border 
              style="width: 100%" 
              table-layout="fixed"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
              empty-text="请选择退货单"
            >
              <el-table-column label="物料编码" prop="material_code" width="120" />
              <el-table-column label="物料名称" prop="product_name" width="180" />
              <el-table-column label="规格" prop="specification" width="120" />
              <el-table-column label="数量" prop="quantity" width="80" />
              <el-table-column label="退货数量" prop="return_quantity" width="100" />
              <!-- <el-table-column label="退货数量" width="100">
                <template #default="{ row }">
                  <el-input-number 
                    v-model="row.return_quantity" 
                    :min="0" 
                    controls-position="right"
                    size="small"
                    style="width: 90px"
                    @change="recalculatePrice(row)"
                  />
                </template>
              </el-table-column> -->
              <el-table-column label="单位" prop="unit_name" width="70" />
              <el-table-column label="单价" prop="unit_price" width="70" />
              <el-table-column prop="total_price" label="退货总价" width="100">
              
              </el-table-column>
              <el-table-column label="备注" width="100">
                <template #default="{ row }">
                  <el-input 
                    v-model="row.remarks" 
                    controls-position="right"
                    size="small"
                    style="width: 90px"
                  />
                </template>
              </el-table-column>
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
            
            
          </div>
        </el-form-item>

        <el-form-item label="备注">
          <el-input  v-model="outboundForm.remarks" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitOutbound">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 打印预览对话框 -->
    <el-dialog
      v-model="printVisible"
      title="退货单打印预览"
      width="80%"
      :before-close="() => printVisible = false"
      append-to-body
      class="print-dialog"
    >
      <div id="print-content" class="print-content">
        <div class="print-header">
          <h1>销售退货单</h1>
          <div class="print-no">退货单号: {{ currentOutbound?.outbound_no }}</div>
        </div>
        
        <el-descriptions :column="2" border>
          <el-descriptions-item label="退货单号">{{ currentOutbound?.outbound_no }}</el-descriptions-item>
          <el-descriptions-item label="关联订单号">{{ currentOutbound?.order_no }}</el-descriptions-item>
          <el-descriptions-item label="客户名称">{{ currentOutbound?.customer_name }}</el-descriptions-item>
          <el-descriptions-item label="退货日期">{{ formatDate(currentOutbound?.return_date) }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ currentOutbound?.contact || currentOutbound?.contact_person || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentOutbound?.phone || currentOutbound?.contact_phone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="收货地址" :span="2">{{ currentOutbound?.address || currentOutbound?.delivery_address || '-' }}</el-descriptions-item>
        </el-descriptions>

        <h3>退货物料清单</h3>
        <el-table :data="currentOutbound?.items || []" style="width: 100%" border>
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column prop="product_code" label="物料编码" min-width="120" />
          <el-table-column prop="product_name" label="物料名称" min-width="180" />
          <el-table-column prop="specification" label="规格" min-width="120" />
          <el-table-column prop="quantity" label="数量" width="100" />
          <el-table-column prop="unit_name" label="单位" width="80" />
        </el-table>
        
        <div class="print-footer">
          <div class="sign-area">
            <div class="sign-item">
              <div>仓库经办人：________________</div>
            </div>
            <div class="sign-item">
              <div>客户签收：________________</div>
            </div>
            <div class="sign-item">
              <div>日期：________________</div>
            </div>
          </div>
          <div class="print-remark">
            <div>备注：{{ currentOutbound?.remarks || '无' }}</div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="printVisible = false">关闭</el-button>
          <el-button type="primary" @click="doPrint">立即打印</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import dayjs from 'dayjs'
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { salesApi } from '@/services/api'
import { 
  Search, 
  Refresh, 
  Plus, 
  View, 
  Edit, 
  Delete, 
  CaretRight, 
  Check, 
  Close,
  ArrowDown,
  Printer
} from '@element-plus/icons-vue'
import { usePermission } from '@/composables/usePermission';
// 使用权限管理
const { hasPermission } = usePermission();
// 状态变量
const loading = ref(false)
const returnRecords = ref([])
const orders = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const tableHeight = ref('calc(100vh - 280px)')
const searchQuery = ref('')
const statusFilter = ref('')
const dateRange = ref([])
const dialogVisible = ref(false)
const detailsVisible = ref(false)
const dialogType = ref('create')
const outboundFormRef = ref(null)
const currentOutbound = ref(null)
const printVisible = ref(false)

// 表单数据
const outboundForm = ref({
  order_id: '',
  customer_id: '',
  customer_name: '',
  contact: '',
  phone: '',
  address: '',
  return_date: '',
  status: 'draft',
  items: [],
  return_reason:'',
  title:'',
  remarks: ''
})

// 表单验证规则
const rules = {
  order_id: [
    { required: true, message: '请选择关联订单', trigger: 'change' }
  ],
  return_date: [
    { required: true, message: '请选择退货日期', trigger: 'change' }
  ],
  
  title: [
    { required: true, message: '请填写标题', trigger: 'change' }
  ],
  return_reason: [
    { required: true, message: '请填写退货原因', trigger: 'change' }
  ]

}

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
  { value: 'draft', label: '草稿' },
  { value: 'pending', label: '处理中' },
  { value: 'approved', label: '已审批' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]
// 状态映射对象
const statusMap = {
  draft: { text: '草稿', type: 'info' },
  pending: { text: '处理中', type: 'warning' },
  approved: { text: '已审批', type: 'success' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'danger' }
}// 获取状态类型
const getStatusType = (status) => statusMap[status]?.type || 'info'
// 获取状态文本
const getStatusText = (status) => statusMap[status]?.text || status

// 格式化日期
const formatDate = (date) => date ? dayjs(date).format('YYYY-MM-DD') : '-'

// 格式化日期时间
const formatDateTime = (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-'

// 计算统计数据
const calculateOutboundStats = () => {
  const stats = {
    total: returnRecords.value.length,
    draft: 0,
    processing: 0,
    completed: 0,
    cancelled: 0
  }
  
  returnRecords.value.forEach(outbound => {
    stats[outbound.status] = (stats[outbound.status] || 0) + 1
  })
  
  returnStats.value = stats
}

// 搜索参数计算属性
const searchParams = computed(() => {
  const params = {
    page: currentPage.value,
    pageSize: pageSize.value,
    search: searchQuery.value,
    status: statusFilter.value
  }
  
  // 添加日期范围参数
  if (dateRange.value?.length === 2) {
    params.startDate = dayjs(dateRange.value[0]).format('YYYY-MM-DD')
    params.endDate = dayjs(dateRange.value[1]).format('YYYY-MM-DD')
  }
  
  return params
})

// 搜索方法
const handleSearch = () => {
  currentPage.value = 1
  fetchRetrunLists()
}

// 重置搜索方法
const resetSearch = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  dateRange.value = []
  fetchRetrunLists()
}

// 获取所有退货单
const fetchRetrunLists = async () => {
  try {
    loading.value = true
    const response = await salesApi.getReturns(searchParams.value)
    const data = response.data.items || response.data
    returnRecords.value = data.map(item => ({
      ...item,
      returnAmount: item.total_amount || 0,
    }));

    
    // 处理数据，确保每个退货单都有物料编码和产品型号信息
    // 一次等待所有详情请求完成
    total.value = response.data.total || returnRecords.value.length
    calculateOutboundStats()
  } catch (error) {
    ElMessage.error('获取退货单数据失败')
    console.error('获取退货单列表错误:', error)
  } finally {
    loading.value = false
  }
}

const getSalesOutbound=async () => {
    try {
      
      const response = await salesApi.getOutboundsAll();
      orders.value = response.data.items||response.data;
    } catch (error) {
      console.error('获取销售出库单数据失败:', error);
      ElMessage.error('获取销售出库单数据失败');
    }
}
// 在组件挂载时获取数据
onMounted(() => {
  fetchRetrunLists(),
  getSalesOutbound()
})

// 查看详情
const showDetails = async (row) => {
  currentOutbound.value = null
  loading.value = true
  
  try {
    const response = await salesApi.getReturn(row.id);

    currentOutbound.value = {
      ...response.data,
      items: response.data.items.map(item => ({ ...item,
        
        total_price:  ((item.price || 0) * item.return_quantity).toFixed(2),
       })) || [],
      
    }
    //currentOutbound.value = response.data
    
    // 确保items存在
    if (!currentOutbound.value.items) {
      currentOutbound.value.items = []
    }
    
    detailsVisible.value = true
  } catch (error) {
    ElMessage.error('获取退货单详情失败')
  } finally {
    loading.value = false
  }
}

// 显示创建对话框
const showCreateDialog = () => {
  // 检查是否有可发货状态的订单
  if (orders.value.length === 0) {
    ElMessage.warning('当前没有处于"可发货"状态的销售订单，请先确认订单状态')
    return
  }
  
  dialogType.value = 'create'
  outboundForm.value = {
    order_id: '',
    customer_id: '',
    customer_name: '',
    contact: '',
    phone: '',
    address: '',
    return_date: '',
    
    items: [],
    remarks: '',
    title:'',
    return_reason:''
  }
  dialogVisible.value = true
}

// 显示编辑对话框
const showEditDialog = async (row) => {
  dialogType.value = 'edit'
  
  try {
    // 获取完整的退货单数据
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
      address: fullOutboundData.address || row.address,
      return_date: formatDate(fullOutboundData.return_date || row.return_date),
      title: fullOutboundData.title || row.title,
      status: fullOutboundData.status || row.status,
      return_reason: fullOutboundData.return_reason || row.return_reason,
      items: fullOutboundData.items.map(item => ({ ...item,
        material_code: item.code || item.material_code  || '',
        product_name:  item.material_name || '',
        unit_price:  item.price || 0,
        total_price:  ((item.price || 0) * item.return_quantity).toFixed(2),
       })) || [],
      remarks: fullOutboundData.remarks || row.remarks || ''
    }
    
    console.log('编辑退货单表单数据:', outboundForm.value)
    
    dialogVisible.value = true
  } catch (error) {
    console.error('获取退货单详情失败:', error)
    ElMessage.error('获取退货单详情失败')
    
    // 如果获取失败，使用行数据
    outboundForm.value = { ...row }
    dialogVisible.value = true
  }
}

// 添加明细项
const addItem = () => {
  outboundForm.value.items.push({
    material_id: '',
    product_name: '请选择物料',
    material_code: '',
    specification: '',
    quantity: 1,
    unit_name: '',
    unit_id: '',
    unit_price: 0
  })
}

// 移除明细项
const removeItem = (index) => {
  outboundForm.value.items.splice(index, 1)
}

// 提交退货单
const submitOutbound = async () => {
  outboundFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      // 过滤掉无效的物料项
      const validItems = outboundForm.value.items.filter(item => 
        (item.material_id || item.product_id) && item.return_quantity > 0
      )
      
      if (validItems.length === 0) {
        ElMessage.warning('请至少添加一个有效的物料项')
        return
      }
      
      console.log('提交物料项:', validItems)
      
      // 构建提交数据
      const submitData = {
        return_date: outboundForm.value.return_date,
        order_id: outboundForm.value.order_id || '',
        customer_id: outboundForm.value.customer_id,
        warehouse_id: outboundForm.value.warehouse_id || 1,
        status: outboundForm.value.status || 'draft',
        remarks: outboundForm.value.remarks || '',
        title: outboundForm.value.title || '',
        return_reason: outboundForm.value.return_reason || '',
        items: validItems.map(item => ({
          material_id: item.material_id || item.product_id, // 发送物料ID
          product_id: item.material_id || item.product_id, // 向后兼容
          unit_id: item.unit_id,
          location_id: item.location_id,
          quantity: item.quantity,
          return_quantity:item.return_quantity,
          price: item.unit_price || 0,
          remarks: item.remarks || ''
        }))
      }
      
      console.log('提交数据:', submitData)
      
      if (dialogType.value === 'create') {
        await salesApi.createReturn(submitData)
        ElMessage.success('退货单创建成功')
      } else {
        await salesApi.updateReturn(outboundForm.value.id, submitData)
        ElMessage.success('退货单更新成功')
      }
      dialogVisible.value = false
      fetchRetrunLists()
    } catch (error) {
      ElMessage.error(`保存退货单失败: ${error.message || '未知错误'}`)
      console.error('保存退货单失败:', error)
    }
  })
}
// 重新计算价格
const recalculatePrice = (item) => {
  if (item.return_quantity <= 0) {
    item.return_quantity = 0;
  }
  if (item.return_quantity > item.quantity) {
    item.return_quantity = item.quantity;
  }
  item.total_price = item.return_quantity * item.unit_price;
};
// 处理删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该退货单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await salesApi.deleteReturn(row.id)
      ElMessage.success('删除成功')
      fetchRetrunLists()
    } catch (error) {
      if(error.response.data && error.response.data.message){
        if( String(error.response.data.message).indexOf('foreign key')>0){
          ElMessage.error('删除失败，有关联数据在使用中');
          return;
        }
      }
      ElMessage.error('删除退货单失败')
    }
  }).catch(() => {})
}

// 订单选择处理
const handleOrderChange = async (orderId) => {
  if (!orderId) return
  
  try {
    // 获取订单详情
    const response = await salesApi.getOutbound(orderId)
    const orderDetails = response.data
    
    // 自动填充客户信息
    if (orderDetails.customer_name || orderDetails.customer) {
      outboundForm.value.customer_name = orderDetails.customer_name || orderDetails.customer
      outboundForm.value.customer_id = orderDetails.customer_id
      outboundForm.value.contact = orderDetails.contact || orderDetails.contact_person
      outboundForm.value.phone = orderDetails.phone || orderDetails.contact_phone
      outboundForm.value.address = orderDetails.address || orderDetails.delivery_address
    }
    
    // 从订单中获取物料项
    outboundForm.value.items = []
    
    if (orderDetails.items?.length > 0) {
      console.log('订单物料项:', orderDetails.items)
      
      // 确保每个物料项都包含正确的ID
      outboundForm.value.items = orderDetails.items
        .filter(item => item.material_id || item.product_id) // 过滤掉没有ID的项
        .map(item => ({
          material_id: item.material_id || item.product_id, // 优先使用material_id
          product_name: item.material_name || item.product_name,
          material_code: item.product_code || item.material_code,
          specification: item.specification || item.specs,
          quantity: item.quantity,
          return_quantity: item.quantity,
          unit_name: item.unit_name || item.unit,
          unit_id: item.unit_id,
          unit_price: item.unit_price || item.price,
          location_id:item.location_id,
          total_price: parseFloat(item.quantity*item.unit_price).toFixed(2)
        }))
      
      console.log('转换后的退货单物料项:', outboundForm.value.items)
    }
  } catch (error) {
    ElMessage.error('获取订单详情失败')
    console.error('获取订单详情错误:', error)
  }
}

// 修改退货单状态
const handleStatusChange = async (row, status) => {
  // 确认对话框
  if (status === 'completed' || status === 'rejected') {
    const action = status === 'completed' ? '完成' : '拒绝'
    const message = status === 'completed' 
      ? '确定要将退货单标记为已完成吗？此操作将减少库存并更新订单状态。'
      : '确定要取消此退货单吗？如果退货单之前已完成，此操作将恢复库存。'
      
    try {
      await ElMessageBox.confirm(message, '确认操作', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
    } catch {
      return // 用户取消操作
    }
  }
  
  loading.value = true
  try {
   
    await salesApi.updateReturnStatus(row.id, status)
    
    // 更新本地数据
    const index = returnRecords.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      returnRecords.value[index].status = status
      calculateOutboundStats()
    }
    
    ElMessage.success(`退货单状态已更新为${getStatusText(status)}`)
    
    await fetchRetrunLists()
  } catch (error) {
    const errorMsg = error.response?.data?.error || '状态更新失败'
    ElMessage.error(errorMsg)
  } finally {
    loading.value = false
  }
}

// 重置状态过滤器
const resetStatusFilter = () => {
  statusFilter.value = ''
  fetchRetrunLists()
}

// 设置状态过滤器
const setStatusFilter = (status) => {
  statusFilter.value = status
  fetchRetrunLists()
}

// 打印退货单
const printOutbound = async (row) => {
  try {
    loading.value = true
    
    // 获取完整的退货单数据
    const response = await salesApi.getOutbound(row.id)
    currentOutbound.value = response.data
    
    // 确保items存在
    if (!currentOutbound.value.items) {
      currentOutbound.value.items = []
    }
    
    // 打开打印预览对话框
    printVisible.value = true
  } catch (error) {
    ElMessage.error('获取退货单打印数据失败')
    console.error('获取退货单打印数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 执行打印
const doPrint = () => {
  const printContent = document.getElementById('print-content')
  const originalContents = document.body.innerHTML
  
  // 创建打印样式
  const style = document.createElement('style')
  style.textContent = `
    @media print {
      body * {
        visibility: hidden;
      }
      #print-content, #print-content * {
        visibility: visible;
      }
      #print-content {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
      }
      .el-table__header {
        background-color: #f5f7fa !important;
      }
      .el-table th {
        background-color: #f5f7fa !important;
      }
    }
  `
  document.head.appendChild(style)
  
  window.print()
  
  // 移除打印样式
  document.head.removeChild(style)
}
</script>

<style scoped>
.outbound-container {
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

.statistics-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.stat-card {
  flex: 1;
  min-width: 140px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #409EFF;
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
  align-items: center;
  height: 100%;
}

.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.outbound-detail {
  padding: 16px;
}

.products-title {
  margin: 16px 0;
  font-weight: bold;
  font-size: 16px;
}

.materials-table-container {
  margin-bottom: 16px;
  width: 100%;
  overflow-x: auto;
}

.add-material {
  margin-top: 10px;
  text-align: right;
}

.mt-4 {
  margin-top: 16px;
}

.print-dialog {
  max-width: 210mm;
  margin: 0 auto;
}

.print-content {
  padding: 20px;
  background-color: white;
  font-size: 14px;
}

.print-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 2px solid #409EFF;
  padding-bottom: 10px;
}

.print-header h1 {
  font-size: 24px;
  color: #303133;
  margin: 0;
}

.print-no {
  font-size: 16px;
  font-weight: bold;
}

.print-footer {
  margin-top: 40px;
}

.sign-area {
  display: flex;
  justify-content: space-between;
  margin-top: 50px;
  border-top: 1px dashed #dcdfe6;
  padding-top: 20px;
}

.sign-item {
  margin-bottom: 10px;
  flex: 1;
}

.print-remark {
  margin-top: 20px;
  border-top: 1px dashed #dcdfe6;
  padding-top: 10px;
}

@media print {
  .print-dialog {
    box-shadow: none;
    width: 100%;
  }
  
  .el-button,
  .el-dialog__header,
  .el-dialog__footer {
    display: none !important;
  }
  
  .el-dialog__body {
    padding: 0 !important;
  }
  
  .print-content {
    margin: 0;
    padding: 10px;
    box-shadow: none;
  }
}
</style>