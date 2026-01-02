<template>
  <div class="outbound-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>销售出库管理</h2>
      <el-button v-permission="'sales:outbound:add'" type="primary" @click="showCreateDialog">
        <el-icon><Plus /></el-icon> 增加出库单
      </el-button>
    </div>
    
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="出库单号/客户">
          <el-input
            v-model="searchQuery"
            placeholder="出库单号/订单号/客户名称"
            @keyup.enter="handleSearch"
            clearable
          ></el-input>
        </el-form-item>
        
        <el-form-item label="出库状态">
          <el-select style="width: 120px;" v-model="statusFilter" placeholder="出库状态" clearable @change="handleSearch" >
            <el-option
              v-for="item in outboundStatuses"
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
      <el-card class="stat-card" shadow="hover" @click="resetStatusFilter">
        <div class="stat-value">{{ outboundStats.total }}</div>
        <div class="stat-label">全部出库单</div>
      </el-card>
      <el-card class="stat-card" shadow="hover" @click="setStatusFilter('draft')">
        <div class="stat-value">{{ outboundStats.returned }}</div>
        <div class="stat-label">已退货</div>
      </el-card>
      <el-card class="stat-card" shadow="hover" @click="setStatusFilter('processing')">
        <div class="stat-value">{{ outboundStats.processing }}</div>
        <div class="stat-label">处理中</div>
      </el-card>
      <el-card class="stat-card" shadow="hover" @click="setStatusFilter('completed')">
        <div class="stat-value">{{ outboundStats.completed }}</div>
        <div class="stat-label">已出库</div>
      </el-card>
      <el-card class="stat-card" shadow="hover" @click="setStatusFilter('cancelled')">
        <div class="stat-value">{{ outboundStats.cancelled }}</div>
        <div class="stat-label">已取消</div>
      </el-card>
    </div>

    <!-- 出库单表格 -->
    <el-card class="data-card">
      <el-table 
        :data="outbounds" 
        border
        style="width: 100%" 
        v-loading="loading"
        :max-height="tableHeight"
        table-layout="fixed"
      >
        <el-table-column type="index" label="序号" width="60" fixed />
        <el-table-column prop="outbound_no" label="出库单号" width="150" fixed />
        <el-table-column prop="order_no" label="关联订单号" width="150" />
        <el-table-column prop="product_codes" label="物料编码" width="120" />
        <el-table-column prop="product_names" label="物料名称" width="120">
         
        </el-table-column>
        <el-table-column prop="customer_name" label="客户名称" min-width="120" />
        <el-table-column prop="delivery_date" label="出库日期" width="120">
          <template #default="scope">
            {{ formatDate(scope.row.delivery_date) }}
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
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="scope">
            <div class="table-operations">
              <el-button link type="primary" size="small" @click="showDetails(scope.row)">
                <el-icon><View /></el-icon>查看
              </el-button>
              <el-dropdown v-if="['draft', 'processing'].includes(scope.row.status)">
                <el-button link type="primary" size="small">
                  更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item  v-if="hasPermission('sales:outbound:edit') &&scope.row.status === 'draft'" @click="handleStatusChange(scope.row, 'processing')">
                      <el-icon><CaretRight /></el-icon>开始处理
                    </el-dropdown-item>
                    <el-dropdown-item  v-if="hasPermission('sales:outbound:audit') &&scope.row.status === 'processing'" @click="handleStatusChange(scope.row, 'completed')">
                      <el-icon><Check /></el-icon>标记完成
                    </el-dropdown-item>
                    <el-dropdown-item v-if="hasPermission('sales:outbound:audit')"  @click="handleStatusChange(scope.row, 'cancelled')">
                      <el-icon><Close /></el-icon>取消出库
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-button v-permission="'sales:outbound:edit'"  v-if="scope.row.status === 'draft'" link type="primary" size="small" @click="showEditDialog(scope.row)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button v-permission="'sales:outbound:delete'"  v-if="scope.row.status === 'draft'" link type="danger" size="small" @click="handleDelete(scope.row)">
                <el-icon><Delete /></el-icon>删除
              </el-button>
              <el-button v-if="scope.row.status === 'completed'" link type="success" size="small" @click="printOutbound(scope.row)">
                <el-icon><Printer /></el-icon>打印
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
          @size-change="fetchOutbounds"
          @current-change="fetchOutbounds"
        />
      </div>
    </el-card>

    <!-- 出库单详情对话框 -->
    <el-dialog v-model="detailsVisible" title="出库单详情" width="60%">
      <div v-if="currentOutbound" v-loading="!currentOutbound">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="出库单号">{{ currentOutbound.outbound_no }}</el-descriptions-item>
          <el-descriptions-item label="关联订单号">{{ currentOutbound.order_no }}</el-descriptions-item>
          <el-descriptions-item label="客户名称">{{ currentOutbound.customer_name }}</el-descriptions-item>
          <el-descriptions-item label="出库日期">{{ formatDate(currentOutbound.delivery_date) }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentOutbound.status)">{{ getStatusText(currentOutbound.status) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDateTime(currentOutbound.created_at) }}</el-descriptions-item>
        </el-descriptions>

        <h3 class="mt-4">出库明细</h3>
        <el-table :data="currentOutbound.items || []" style="width: 100%" border>
          <el-table-column prop="product_code" label="物料编码" width="120" align="center"/>
          <el-table-column prop="product_name" label="物料名称" width="160" align="center" />
          <el-table-column prop="specification" label="规格" align="center"/>
          <el-table-column prop="quantity" label="数量" width="100" align="center"/>
          <el-table-column prop="unit_price" label="单价" width="100" align="center"/>
          <el-table-column prop="quantity" label="总价" width="160" align="center">
            <template #default="scope">
              ￥{{ parseFloat(scope.row.quantity * scope.row.unit_price).toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="unit" label="单位" width="80" align="center"/>
        </el-table>
      </div>
    </el-dialog>

    <!-- 创建/编辑出库单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '创建出库单' : '编辑出库单'"
      width="60%"
      destroy-on-close
    >
      <el-form :model="outboundForm" ref="outboundFormRef" :rules="rules" label-width="100px">
        <el-form-item label="关联订单" prop="order_id">
          <!-- <el-select v-model="outboundForm.order_id" placeholder="请选择可发货状态的订单" @change="handleOrderChange" style="width: 100%">
            <el-option
              v-for="order in orders"
              :key="order.id"
              :label="`${order.order_no} - ${order.customer || ''} (可发货)`"
              :value="order.id"
            />
          </el-select> -->
          <el-input readonly placeholder="选择销售订单号" v-model="outboundForm.order_info" @click="openChoiceOrderDlg" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceOrderDlg()">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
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
            <el-table-column label="仓库" width="120">
                <template #default="{ row, $index }">
                  <el-select 
                    v-model="row.location_id" 
                    placeholder="选择出库仓库"
                    filterable
                    clearable
                    @change="(val) => handleLocationChange(val, $index)"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in row.locations"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                    >
                      <div style="display: flex; justify-content: space-between; align-items: center; width: 100%">
                        <span style="font-weight: bold">{{ item.code }}</span>
                        <span style="color: #8492a6; font-size: 13px">{{ item.name }}</span>
                      </div>
                    </el-option>
                  </el-select>
                 
                </template>
              </el-table-column>
              <el-table-column label="物料编码" prop="material_code" width="120" />
              <el-table-column label="物料名称" prop="product_name" width="180" />
              <el-table-column label="规格" prop="specification" width="120" />
              <el-table-column label="当前库存" prop="total_quantity" width="100"></el-table-column>
              <el-table-column label="出库数量" width="100">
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

    <!-- 打印预览对话框 -->
    <el-dialog
      v-model="printVisible"
      title="出库单打印预览"
      width="80%"
      :before-close="() => printVisible = false"
      append-to-body
      class="print-dialog"
    >
      <div id="print-content" class="print-content">
        <div class="print-header">
          <h1>销售出库单</h1>
          <div class="print-no">出库单号: {{ currentOutbound?.outbound_no }}</div>
        </div>
        
        <el-descriptions :column="2" border>
          <el-descriptions-item label="出库单号">{{ currentOutbound?.outbound_no }}</el-descriptions-item>
          <el-descriptions-item label="关联订单号">{{ currentOutbound?.order_no }}</el-descriptions-item>
          <el-descriptions-item label="客户名称">{{ currentOutbound?.customer_name }}</el-descriptions-item>
          <el-descriptions-item label="出库日期">{{ formatDate(currentOutbound?.delivery_date) }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ currentOutbound?.contact || currentOutbound?.contact_person || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentOutbound?.phone || currentOutbound?.contact_phone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="收货地址" :span="2">{{ currentOutbound?.address || currentOutbound?.delivery_address || '-' }}</el-descriptions-item>
        </el-descriptions>

        <h3>出库物料清单</h3>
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
    <SalesOrdersChoiceDlg ref="refSalesOrdersChoiceDlg" />
  </div>
</template>

<script setup>
import dayjs from 'dayjs'
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { salesApi, baseDataApi, inventoryApi, materialApi } from '@/services/api';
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
  Printer,MoreFilled
} from '@element-plus/icons-vue'

import SalesOrdersChoiceDlg from '@/views/dialog/SalesOrdersChoiceDlg.vue';
import { usePermission } from '@/composables/usePermission';
// 使用权限管理
const { hasPermission } = usePermission();
import { init } from 'echarts';
const refSalesOrdersChoiceDlg = ref();

const choiceOrdersCallBack = async (data) => {
  outboundForm.value.order_info = data.order_no + "-" + data.customer_name ;
  outboundForm.value.order_id = data.id;
  
  await handleOrderChange(data.id);
}
const openChoiceOrderDlg = async () => {
  await refSalesOrdersChoiceDlg.value.openDlg(choiceOrdersCallBack,false,'ready_to_ship');
}
// 状态变量
const loading = ref(false)
const outbounds = ref([])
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
const locations= ref([]);

// 表单数据
const outboundForm = ref({
  order_id: '',
  order_info: '',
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

// 表单验证规则
const rules = {
  order_id: [
    { required: true, message: '请选择关联订单', trigger: 'change' }
  ],
  delivery_date: [
    { required: true, message: '请选择出库日期', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 出库单统计数据
const outboundStats = ref({
  total: 0,
  draft: 0,
  processing: 0,
  completed: 0,
  cancelled: 0,
  returned: 0
})

// 状态映射
const outboundStatuses = [
  { value: 'draft', label: '草稿' },
  { value: 'processing', label: '处理中' },
  { value: 'completed', label: '已出库' },
  { value: 'cancelled', label: '已取消' },
  { value: 'returned', label: '已退货' },
  { value: 'exched', label: '已换货' }
]

// 状态映射对象
const statusMap = {
  draft: { text: '草稿', type: 'info' },
  processing: { text: '处理中', type: 'warning' },
  completed: { text: '已出库', type: 'success' },
  cancelled: { text: '已取消', type: 'danger' },
  returned: { text: '已退货', type: 'danger' },
  exched: { text: '已换货', type: 'danger' }
}
// 获取状态类型
const getStatusType = (status) => statusMap[status]?.type || 'info'

// 获取状态文本
const getStatusText = (status) => statusMap[status]?.text || status

// 格式化日期
const formatDate = (date) => date ? dayjs(date).format('YYYY-MM-DD') : '-'

// 格式化日期时间
const formatDateTime = (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-'

// 处理仓库ID选择变化的函数
const handleLocationChange = async (location_id, index) => {
  if(!location_id) return;
  console.log('选择仓库ID:', location_id, '索引:', index)
  let items = outboundForm.value.items;
  console.log('items:',items)
  //let items = outboundForm.items[index];
  
  if ( !items[index] ){
    return
  }
  const material_id = items[index].material_id;
  
  if ( !material_id ){
    return
  }
  try {
    const respone = await inventoryApi.getMaterialStock(material_id,location_id);
    const materialInfo = respone.data;
    if(materialInfo.quantity < items[index].quantity){
      ElMessage.error(`库存数量不足，请重新选择数量`)
      return
    }
    items[index].total_quantity = materialInfo.quantity;
  } catch (error) {
    
  }
  
  
}
// 计算统计数据
const calculateOutboundStats = () => {
  const stats = {
    total: outbounds.value.length,
    draft: 0,
    processing: 0,
    completed: 0,
    cancelled: 0
  }
  
  outbounds.value.forEach(outbound => {
    stats[outbound.status] = (stats[outbound.status] || 0) + 1
  })
  
  outboundStats.value = stats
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
  fetchOutbounds()
}

// 重置搜索方法
const resetSearch = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  dateRange.value = []
  fetchOutbounds()
}
// 加载仓库列表
const loadLocations = async () => {
  try {
    const response = await baseDataApi.getLocations();
    console.log('仓库API响应数据:', response); // 添加详细的日志
    
    // 处理不同的数据格式
    if (response.data && Array.isArray(response.data)) {
      locations.value = response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      locations.value = response.data.data;
    } else if (response.data && response.data.list && Array.isArray(response.data.list)) {
      locations.value = response.data.list; 
    } else if (response.data && response.data.items && Array.isArray(response.data.items)) {
      locations.value = response.data.items;
    } else {
      console.error('意外的仓库数据格式:', response.data);
      locations.value = [];
    }
    
    console.log('处理后的仓库数据:', locations.value.length, '条记录'); // 添加日志
    
    if (locations.value.length === 0) {
      ElMessage.warning('未找到可用的仓库，请先在基础数据中添加仓库');
    }
  } catch (error) {
    console.error('加载仓库数据失败:', error);
    ElMessage.error('加载仓库数据失败: ' + (error.message || '未知错误'));
    locations.value = [];
  }
};
// 显示编辑对话框
const showEditDialog = async (row) => {
  dialogType.value = 'edit'
  
  try {
    // 获取完整的出库单数据
    const response = await salesApi.getOutbound(row.id)
    const fullOutboundData = response.data
    const locationPromises = []
   
    // 确保表单数据完整
    outboundForm.value = {
      id: row.id,
      order_info: fullOutboundData.order_no+"-"+fullOutboundData.customer_name,
      order_id: fullOutboundData.order_id || row.order_id,
      customer_id: fullOutboundData.customer_id || row.customer_id,
      customer_name: fullOutboundData.customer_name || row.customer_name,
      contact: fullOutboundData.contact_person || row.contact_name,
      phone: fullOutboundData.contact_phone || row.contact_phone,
      address: fullOutboundData.delivery_address || row.address,
      delivery_date: fullOutboundData.delivery_date || row.delivery_date,
      status: fullOutboundData.status || row.status,
      items: fullOutboundData.items.map(item => {
        let material_id = item.material_id || item.product_id;
          console.log('material_id:', material_id);
          //locationChangePromises.push(handleLocationChange(item.location_id,))
          locationPromises.push(inventoryApi.getMaterialsLocations(material_id).then(response => {
            const detailData = response.data;
            console.log(`material_id:locations:${material_id}`, detailData);
            return {
              material_id: material_id,
              items: detailData,
            };
          }).catch(error => {
            console.error('获取出库单详情失败:', error);
            return { material_id: material_id };
          }));
        return { ...item,
        material_code: item.product_code || item.material_code || item.code || '',
        unit_name:  item.unit || '',
       }
      }) || [],
      remarks: fullOutboundData.remarks || row.remarks || ''
    }
    if (locationPromises.length > 0) {
        const detailsResults = await Promise.all(locationPromises);
        
        // 更新主列表数据
        detailsResults.forEach(detail => {
          if (!detail || !detail.material_id) return;
          
          const index = outboundForm.value.items.findIndex(item => item.product_id === detail.material_id);
          if (index !== -1) {
            outboundForm.value.items[index].locations = detail.items;
          }
        });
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
// 订单选择处理
const handleOrderChange = async (orderId) => {
  if (!orderId) return
  
  try {
    // 获取订单详情
    const response = await salesApi.getOrder(orderId)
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
      const locationPromises = []
      // 确保每个物料项都包含正确的ID
      outboundForm.value.items = orderDetails.items
        .filter(item => item.material_id || item.product_id) // 过滤掉没有ID的项
        // .map(item => ({
        //   material_id: item.material_id || item.product_id, // 优先使用material_id
        //   product_name: item.material_name || item.name,
        //   material_code: item.code || item.material_code,
        //   specification: item.specification || item.specs,
        //   quantity: item.quantity,
        //   unit_name: item.unit_name || item.unit,
        //   unit_id: item.unit_id,
        //   unit_price: item.unit_price || item.price,
        //   location_id: "",
        //   total_quantity:0
        // }))
        .map(item => {
          let material_id = item.material_id || item.product_id;
          console.log('material_id:', material_id);
          locationPromises.push(inventoryApi.getMaterialsLocations(material_id).then(response => {
            const detailData = response.data;
            console.log(`material_id:locations:${material_id}`, detailData);
            return {
              material_id: material_id,
              items: detailData,
            };
          }).catch(error => {
            console.error('获取出库单详情失败:', error);
            return { material_id: material_id };
          }));
          return {
          material_id: material_id, // 优先使用material_id
          product_name: item.material_name || item.name,
          material_code: item.code || item.material_code,
          specification: item.specification || item.specs,
          quantity: item.quantity,
          unit_name: item.unit_name || item.unit,
          unit_id: item.unit_id,
          unit_price: item.unit_price || item.price,
          location_id: "",
          total_quantity:0,
          locations:[]
        }
      })
      // 一次等待所有详情请求完成
      if (locationPromises.length > 0) {
        const detailsResults = await Promise.all(locationPromises);
        
        // 更新主列表数据
        detailsResults.forEach(detail => {
          if (!detail || !detail.material_id) return;
          
          const index = outboundForm.value.items.findIndex(item => item.material_id === detail.material_id);
          if (index !== -1) {
            outboundForm.value.items[index].locations = detail.items;
          }
        });
      }
      console.log('转换后的出库单物料项:', outboundForm.value.items)
    }
  } catch (error) {
    ElMessage.error('获取订单详情失败')
    console.error('获取订单详情错误:', error)
  }
}
// 获取所有出库单
const fetchOutbounds = async (initial = false) => {
  try {
    loading.value = true
    const params = searchParams.value;
    if(initial) params.initial = 1;
    const response = await salesApi.getOutbounds(params)
    const data = response.data.items || response.data
    
    // 一次性处理所有数据，而不是逐条请求
    const outboundDetails = []
    const detailsPromises = []
    outbounds.value=data;
    // 处理数据，确保每个出库单都有物料编码和产品型号信息
    
    
    total.value = response.data.total || outbounds.value.length
    if (initial) {
      const stats = {
        total: 0,
        draft: 0,
        processing: 0,
        completed: 0,
        cancelled: 0
      };
      const totalStats = response.data.totalStats;
      totalStats.forEach(order => {
        stats.total += order.count;
        if (order.status === 'returned') stats.returned=order.count;
        else if (order.status === 'draft') stats.draft=order.count;
        
        else if (order.status === 'processing') stats.processing=order.count;
        else if (order.status === 'completed') stats.completed=order.count;
        else if (order.status === 'cancelled') stats.cancelled=order.count;
      })

      outboundStats.value = stats
    }
  } catch (error) {
    ElMessage.error('获取出库单数据失败')
    console.error('获取出库单列表错误:', error)
  } finally {
    loading.value = false
  }
}

// 获取订单列表
const fetchOrders = async () => {
  try {
    const response = await salesApi.getOrdersNoItems()
    const allOrders = response.data
    // 筛选状态为"可发货"的销售订单
    orders.value = allOrders.filter(order => order.status === 'ready_to_ship')
    console.log(`获取到 ${allOrders.length} 个订单，其中 ${orders.value.length} 个是可发货状态`)
    
    if (orders.value.length === 0 && allOrders.length > 0) {
      ElMessage.info('当前没有处于"可发货"状态的销售订单，请先在销售订单管理中将订单状态更新为"可发货"')
    }
  } catch (error) {
    ElMessage.error('获取订单列表失败')
    console.error('获取订单列表失败:', error)
  }
}

// 在组件挂载时获取数据
onMounted(() => {
  fetchOutbounds(true)
  //fetchOrders(),
  loadLocations()
})

// 查看详情
const showDetails = async (row) => {
  currentOutbound.value = null
  loading.value = true
  
  try {
    const response = await salesApi.getOutbound(row.id)
    currentOutbound.value = response.data
    
    // 确保items存在
    if (!currentOutbound.value.items) {
      currentOutbound.value.items = []
    }
    
    detailsVisible.value = true
  } catch (error) {
    ElMessage.error('获取出库单详情失败')
  } finally {
    loading.value = false
  }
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
    delivery_date: null,
    status: 'draft',
    items: [],
    remarks: ''
  }
  dialogVisible.value = true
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
    unit_price: 0,
    location_id: '',
    total_quantity:0,
    quantity:0
    
  })
}

// 移除明细项
const removeItem = (index) => {
  outboundForm.value.items.splice(index, 1)
}

// 提交出库单
const submitOutbound = async () => {
  outboundFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      // 过滤掉无效的物料项
      const validItems = outboundForm.value.items.filter(item => 
        (item.material_id || item.product_id) && item.quantity > 0
      )
       const noQuantityItems = outboundForm.value.items.filter(item => 
        (item.material_id || item.product_id) && (item.quantity > item.total_quantity || item.total_quantity==0)
      )
      if (validItems.length === 0) {
        ElMessage.warning('请至少添加一个有效的物料项')
        return
      }
      if (noQuantityItems.length > 0) {
        ElMessage.warning('有物料项的库存不足,请检查')
        return
      }
      console.log('提交物料项:', validItems)
      
      // 构建提交数据
      const submitData = {
        outbound_date: outboundForm.value.delivery_date,
        order_id: outboundForm.value.order_id || '',
        customer_id: outboundForm.value.customer_id,
        expected_delivery_date: outboundForm.value.delivery_date,
        warehouse_id: outboundForm.value.warehouse_id || 1,
        status: outboundForm.value.status || 'draft',
        remarks: outboundForm.value.remarks || '',
        items: validItems.map(item => ({
          material_id: item.material_id || item.product_id, // 发送物料ID
          product_id: item.material_id || item.product_id, // 向后兼容
          unit_id: item.unit_id,
          quantity: item.quantity,
          price: item.unit_price || 0,
          location_id: item.location_id || 0,
          remarks: item.remarks || ''
        }))
      }
      
      console.log('提交数据:', submitData)
      
      if (dialogType.value === 'create') {
        await salesApi.createOutbound(submitData)
        ElMessage.success('出库单创建成功')
      } else {
        await salesApi.updateOutbound(outboundForm.value.id, submitData)
        ElMessage.success('出库单更新成功')
      }
      dialogVisible.value = false
      fetchOutbounds()
    } catch (error) {
      ElMessage.error(`保存出库单失败: ${error.message || '未知错误'}`)
      console.error('保存出库单失败:', error)
    }
  })
}

// 处理删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该出库单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await salesApi.deleteOutbound(row.id)
      ElMessage.success('删除成功')
      fetchOutbounds()
    } catch (error) {
      ElMessage.error('删除出库单失败')
    }
  }).catch(() => {})
}



// 修改出库单状态
const handleStatusChange = async (row, status) => {
  // 确认对话框
  if (status === 'completed' || status === 'cancelled') {
    const action = status === 'completed' ? '完成' : '取消'
    const message = status === 'completed' 
      ? '确定要将出库单标记为已出库吗？此操作将减少库存并更新订单状态。'
      : '确定要取消此出库单吗？如果出库单之前已出库，此操作将恢复库存。'
      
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
    // 构建更新数据
    const updateData = {
      status: status,
      change_status: true,
      outbound_date: row.delivery_date,
      order_id: row.order_id,
      customer_id: row.customer_id,
      expected_delivery_date: row.delivery_date,
      warehouse_id: row.warehouse_id || 1,
      remarks: row.remarks || ''
    }
    
    await salesApi.updateOutbound(row.id, updateData)
    
    // 更新本地数据
    const index = outbounds.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      outbounds.value[index].status = status
      calculateOutboundStats()
    }
    
    ElMessage.success(`出库单状态已更新为${getStatusText(status)}`)
    
    await fetchOutbounds()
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
  fetchOutbounds()
}

// 设置状态过滤器
const setStatusFilter = (status) => {
  statusFilter.value = status
  fetchOutbounds()
}

// 打印出库单
const printOutbound = async (row) => {
  try {
    loading.value = true
    
    // 获取完整的出库单数据
    const response = await salesApi.getOutbound(row.id)
    currentOutbound.value = response.data
    
    // 确保items存在
    if (!currentOutbound.value.items) {
      currentOutbound.value.items = []
    }
    
    // 打开打印预览对话框
    printVisible.value = true
  } catch (error) {
    ElMessage.error('获取出库单打印数据失败')
    console.error('获取出库单打印数据失败:', error)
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