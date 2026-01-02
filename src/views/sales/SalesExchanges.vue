<template>
  <div class="outbound-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>销售换货管理</h2>
      <el-button v-permission="'sales:exchanges:add'" type="primary" @click="showCreateDialog">
        <el-icon><Plus /></el-icon> 增加换货单
      </el-button>
    </div>
    
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="换货单号/客户">
          <el-input
            v-model="searchQuery"
            placeholder="换货单号/订单号/客户名称"
            @keyup.enter="handleSearch"
            clearable
          ></el-input>
        </el-form-item>
        
        <el-form-item label="换货状态">
          <el-select style="width: 120px;" v-model="statusFilter" placeholder="换货状态" clearable @change="handleSearch" >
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
        <div class="stat-label">全部换货</div>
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

    <!-- 换货单表格 -->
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
        <el-table-column prop="exchange_no" label="换货单号" width="150"   />
        <el-table-column prop="order_no" label="原订单号" width="150" />
        <el-table-column prop="outbound_no" label="销售出库单号" width="150" />
        <el-table-column prop="customer_name" label="客户名称" min-width="150" />
        <el-table-column prop="exchange_date" label="换货日期" width="120">
          <template #default="scope">
            {{ formatDate(scope.row.exchange_date) }}
          </template>
        </el-table-column>
        <el-table-column prop="returnAmount" label="换货金额" width="120">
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
                    <el-dropdown-item v-if="hasPermission('sales:exchanges:edit') && scope.row.status === 'draft'" @click="handleStatusChange(scope.row, 'pending')">
                      <el-icon><CaretRight /></el-icon>提交审核
                    </el-dropdown-item>
                    <el-dropdown-item v-if="hasPermission('sales:exchanges:audit') && scope.row.status === 'pending'" @click="handleStatusChange(scope.row, 'approved')">
                      <el-icon><Check /></el-icon>审批
                    </el-dropdown-item>
                    <el-dropdown-item v-if="hasPermission('sales:exchanges:audit') && scope.row.status === 'approved'" @click="handleStatusChange(scope.row, 'completed')">
                      <el-icon><Check /></el-icon>完成
                    </el-dropdown-item>
                    <el-dropdown-item v-if="hasPermission('sales:exchanges:audit')" @click="handleStatusChange(scope.row, 'rejected')">
                      <el-icon><Close /></el-icon>拒绝
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              </div>

              <el-button v-permission="'sales:exchanges:edit'" v-if="scope.row.status === 'draft'" link type="primary" size="small" @click="showEditDialog(scope.row)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button v-permission="'sales:exchanges:delete'" v-if="scope.row.status === 'draft'" link type="danger" size="small" @click="handleDelete(scope.row)">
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

    <!-- 换货单详情对话框 -->
    <el-dialog v-model="detailsVisible" title="换货单详情" width="50%">
      <div v-if="currentOutbound" v-loading="!currentOutbound">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="换货单号">{{ currentOutbound.exchange_no }}</el-descriptions-item>
          <el-descriptions-item label="销售出货单号">{{ currentOutbound.outbound_no }}</el-descriptions-item>
          <el-descriptions-item label="客户名称">{{ currentOutbound.customer_name }}</el-descriptions-item>
          <el-descriptions-item label="换货日期">{{ formatDate(currentOutbound.exchange_date) }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentOutbound.status)">{{ getStatusText(currentOutbound.status) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDateTime(currentOutbound.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="换货标题" :span="2">{{ currentOutbound.title || '' }}</el-descriptions-item>
          <el-descriptions-item label="换货原因" :span="2">{{ currentOutbound.exchange_reason || '' }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ currentOutbound.remarks || '' }}</el-descriptions-item>
        </el-descriptions>

        <h3 class="mt-4">换货明细</h3>
        <el-table :data="currentOutbound.exch_items || []" style="width: 100%" border>
          <el-table-column prop="code" label="物料编码" width="120" />
          <el-table-column prop="material_name" label="物料名称" width="120" />
          <el-table-column prop="specification" label="规格" />
          <el-table-column prop="exch_quantity" label="数量" width="100" />
          <el-table-column prop="price" label="价格" width="100" />
          <el-table-column prop="total_price" label="换货金额" width="100" />
          <el-table-column prop="unit_name" label="单位" width="80" />
          <el-table-column prop="remarks" label="备注" width="100" />
        </el-table>
      </div>
    </el-dialog>

    <!-- 创建/编辑换货单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '创建换货单' : ( dialogType === 'view' ? '查看换货单' :'编辑换货单')"
      width="60%"
      destroy-on-close
    >
      <el-form :model="outboundForm" ref="outboundFormRef" :rules="rules" label-width="100px">
        <el-form-item v-if=" dialogType != 'view'" label="销售出货单" prop="order_id">
          <el-select v-model="outboundForm.order_id" placeholder="请选择换货单" @change="handleOrderChange" style="width: 100%">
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

        <el-form-item label="换货日期" prop="exchange_date">
          <el-date-picker
            v-model="outboundForm.exchange_date"
            type="date"
            placeholder="选择换货日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="换货标题" prop="title">
          <el-input v-model="outboundForm.title" placeholder="写点什么好记的"  />
        </el-form-item>
        <el-form-item label="换货原因" prop="exchange_reason">
          <el-input v-model="outboundForm.exchange_reason" placeholder="换货原因"  />
        </el-form-item>
       
        
        <!-- 换货明细 -->
        <el-form-item label="原货物">
          <div class="materials-table-container">
            <el-table 
              :data="outboundForm.items" 
              border 
              style="width: 100%" 
              table-layout="fixed"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
              empty-text="请选择换货单"
            >
              <el-table-column label="物料编码" prop="material_code" width="120" />
              <el-table-column label="物料名称" prop="product_name" width="180" />
              <el-table-column label="规格" prop="specification" width="120" />
              <el-table-column label="数量" prop="quantity" width="80" />
              
              <el-table-column label="单位" prop="unit_name" width="70" />
              <el-table-column label="单价" prop="unit_price" width="70" />
              <el-table-column prop="total_price" label="换货总价" width="100">
              
              </el-table-column>
              <el-table-column v-if=" dialogType != 'view'" label="操作" width="70" fixed="right">
                <template #default="{ $index }">
                  <el-button label="添加"
                    type="primary"
                    size="small"
                    @click="openMaterialSelectDialog(true,$index)"
                  >
                  添加换货
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            
          </div>
        </el-form-item>
        <!-- 换货明细 -->
        <el-form-item label="换货明细">
          <div class="materials-table-container">
            <el-table 
              :data="outboundForm.exch_items" 
              border 
              style="width: 100%" 
              table-layout="fixed"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
              empty-text="请选择换货单"
            >
              <el-table-column label="出库仓库" width="120">
                <template #default="{ row, $index }">
                  <el-select 
                    v-model="row.location_id" 
                    placeholder="选择出库仓库"
                    filterable
                    clearable
                    @change="(val) => handleLocationChange(val, $index)"
                    style="width: 100%" :disabled="dialogType == 'view' "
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
              <el-table-column label="库存" prop="quantity" width="80" />
              <el-table-column label="换货数量" width="150">
                <template #default="{ row }">
                  <el-input-number 
                    v-model="row.exch_quantity" 
                    :min="0" 
                    controls-position="right"
                    size="small"
                    style="width: 100%"
                    @change="recalculatePrice(row)"
                  />
                </template>
              </el-table-column>
              
              <el-table-column label="单价" prop="unit_price" width="150" >
                <template #default="{ row }">
                  <el-input-number 
                    v-model="row.unit_price" 
                    :min="0" 
                    :step="1"
                    :precision="2"
                    controls-position="right"
                    size="small"
                    style="width: 100%"
                    @change="recalculatePrice(row)"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="total_price" label="换货总价" width="100">
              
              </el-table-column>
              <el-table-column label="单位" prop="unit_name" width="70" />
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
              <el-table-column v-if=" dialogType != 'view'" label="操作" width="130" fixed="right">
                <template #default="{ $index }">
                  <el-button label="编辑"
                    type="primary"
                    size="small"
                    @click="openMaterialSelectDialog(false,$index)"
                  >
                  编辑
                    <el-icon><Edit /></el-icon>
                  </el-button>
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
          <el-button v-if=" dialogType != 'view'" type="primary" @click="submitOutbound">确认</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog
      v-model="materialDialog.visible"
      title="选择物料"
      width="800px"
      destroy-on-close
    >
      <div class="material-search">
        <el-input
          v-model="materialDialog.keyword"
          placeholder="请输入物料编码或名称"
          clearable
          @keyup.enter="searchMaterials"
          @clear="() => { materialDialog.keyword = ''; materialDialog.list = []; }"
        >
          <template #append>
            <el-button @click="searchMaterials">
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>
      </div>

      <el-table
        v-loading="materialDialog.loading"
        :data="materialDialog.list"
        border
        style="width: 100%"
        @selection-change="handleMaterialSelectionChange"
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column label="物料编码" min-width="120">
          <template #default="{ row }">
            {{ row.code || row.material_code || '' }}
          </template>
        </el-table-column>
        <el-table-column label="物料名称" min-width="150">
          <template #default="{ row }">
            {{ row.name || row.material_name || '' }}
          </template>
        </el-table-column>
        <el-table-column label="规格" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.specification || row.spec || '' }}
          </template>
        </el-table-column>
        <el-table-column label="单位" min-width="50">
          <template #default="{ row }">
            {{ row.unit_name || row.unit || '' }}
          </template>
        </el-table-column>
      </el-table>

      <!-- 添加分页组件 -->
      <div class="pagination-container" style="margin-top: 16px;">
        <el-pagination
          v-model:current-page="materialDialog.pagination.page"
          v-model:page-size="materialDialog.pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :small="false"
          :background="true"
          layout="total, sizes, prev, pager, next, jumper"
          :total="materialDialog.pagination.total"
          @size-change="handleMaterialSizeChange"
          @current-change="handleMaterialCurrentChange"
        ></el-pagination>
      </div>

      <template #footer>
        <el-button @click="materialDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="handleMaterialConfirm">确认</el-button>
      </template>
    </el-dialog>
    <!-- 打印预览对话框 -->
    <el-dialog
      v-model="printVisible"
      title="换货单打印预览"
      width="80%"
      :before-close="() => printVisible = false"
      append-to-body
      class="print-dialog"
    >
      <div id="print-content" class="print-content">
        <div class="print-header">
          <h1>销售换货单</h1>
          <div class="print-no">换货单号: {{ currentOutbound?.outbound_no }}</div>
        </div>
        
        <el-descriptions :column="2" border>
          <el-descriptions-item label="换货单号">{{ currentOutbound?.outbound_no }}</el-descriptions-item>
          <el-descriptions-item label="关联订单号">{{ currentOutbound?.order_no }}</el-descriptions-item>
          <el-descriptions-item label="客户名称">{{ currentOutbound?.customer_name }}</el-descriptions-item>
          <el-descriptions-item label="换货日期">{{ formatDate(currentOutbound?.exchange_date) }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ currentOutbound?.contact || currentOutbound?.contact_person || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentOutbound?.phone || currentOutbound?.contact_phone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="收货地址" :span="2">{{ currentOutbound?.address || currentOutbound?.delivery_address || '-' }}</el-descriptions-item>
        </el-descriptions>

        <h3>换货物料清单</h3>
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
    <MaterialsChoiceDlg ref="refMaterialsChoiceDlg" />
  </div>
</template>

<script setup>
import dayjs from 'dayjs'
import { ref,reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { salesApi,baseDataApi,inventoryApi } from '@/services/api'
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
import MaterialsChoiceDlg from '@/views/dialog/MaterialsChoiceDlg.vue';
const refMaterialsChoiceDlg = ref();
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

// 物料选择对话框
const materialDialog = reactive({
  visible: false,
  loading: false,
  keyword: '',
  list: [],
  selection: [],
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0
  }
});
// 表单数据
const outboundForm = ref({
  order_id: '',
  customer_id: '',
  customer_name: '',
  contact: '',
  phone: '',
  address: '',
  exchange_date: '',
  status: 'draft',
  items: [],
  exch_items: [],
  exchange_reason:'',
  title:'',
  remarks: ''
})

// 表单验证规则
const rules = {
  order_id: [
    { required: true, message: '请选择关联订单', trigger: 'change' }
  ],
  exchange_date: [
    { required: true, message: '请选择换货日期', trigger: 'change' }
  ],
  
  title: [
    { required: true, message: '请填写标题', trigger: 'change' }
  ],
  exchange_reason: [
    { required: true, message: '请填写换货原因', trigger: 'change' }
  ]

}

// 换货单统计数据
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
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]
// 状态映射对象
const statusMap = {
  draft: { text: '草稿', type: 'info' },
  pending: { text: '处理中', type: 'warning' },
  approved: { text: '已审核', type: 'success' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'danger' }
}// 获取状态类型


const choiceMaterialsCallback = async (detailedMaterial) => {
  const material=detailedMaterial;
  // const findIdx = outboundForm.value.items.findIndex(item => item.product_id === material.id);
  // if( findIdx >=0 ){
  //   ElMessage.warning('不能换相同的物料！');
  //   return;
  // }
  if( materialDialog.index <0 ) return;
  let exch_item = {};
  if( materialDialog.isAdd ){
    const lastIdx = outboundForm.value.exch_items.push({
    });
    exch_item = outboundForm.value.exch_items[lastIdx-1];
  }else{
    exch_item = outboundForm.value.exch_items[materialDialog.index];
  }
  exch_item.exch_index = materialDialog.index;
  exch_item.material_id= material.id ;// 优先使用material_id
  exch_item.product_name=material.name;
  exch_item.material_code=material.code;
  exch_item.specification=material.specs;
  exch_item.quantity=exch_item.quantity;
  exch_item.exch_quantity=exch_item.quantity;
  exch_item.unit_name=material.unit_name || exch_item.unit;
  exch_item.unit_id=material.unit_id;
  exch_item.unit_price=material.price || exch_item.unit_price ;
  exch_item.location_id=exch_item.location_id;
  exch_item.total_price= ((material.price || exch_item.unit_price)*exch_item.quantity).toFixed(2);
  exch_item.locations=[];
  const locationPromises = []
  
  try {
    let response = await inventoryApi.getMaterialsLocations(material.id);
    const detailData = response.data;
    exch_item.locations = detailData||[];
    if( exch_item.locations.length>0){
      exch_item.location_id = exch_item.locations[0].id;
      response = await inventoryApi.getMaterialStock(material.id,exch_item.location_id);
      const materialInfo = response.data;
      if(materialInfo.quantity>0)
        exch_item.exch_quantity=1;
      else exch_item.exch_quantity=0;
      exch_item.quantity = materialInfo.quantity;
      exch_item.total_price= ((material.price || exch_item.unit_price)*exch_item.exch_quantity).toFixed(2);
    }
  } catch (error) {
    console.error('获取库存失败:', error);
  }
}
const openChoiceMaterialsDlg = async (isAdd,index) => {
  materialDialog.index = index;
  materialDialog.isAdd = isAdd;
  await refMaterialsChoiceDlg.value.openDlg(choiceMaterialsCallback,false);
}
const getStatusType = (status) => statusMap[status]?.type || 'info'
// 获取状态文本
const getStatusText = (status) => statusMap[status]?.text || status

// 格式化日期
const formatDate = (date) => date ? dayjs(date).format('YYYY-MM-DD') : '-'

// 格式化日期时间
const formatDateTime = (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-'

// 打开物料选择对话框
const openMaterialSelectDialog = (isAdd , index) => {
  /*materialDialog.visible = true;
  materialDialog.keyword = '';
  materialDialog.pagination.page = 1;
  materialDialog.pagination.pageSize = 10;
  materialDialog.index = index;
  materialDialog.isAdd = isAdd;
 
  loadMaterials(1);*/
  openChoiceMaterialsDlg(isAdd,index);
};
// 加载物料列表
const loadMaterials = async (page = materialDialog.pagination.page) => {
  try {
    materialDialog.loading = true;
    const params = {
      page,
      pageSize: materialDialog.pagination.pageSize,
      code: materialDialog.keyword || undefined,
      name: materialDialog.keyword || undefined,
      category_id:3,
      status: 1
    };
    
    console.log('发送物料搜索请求，参数:', JSON.stringify(params, null, 2));
    const response = await baseDataApi.getMaterials(params);
    console.log('物料搜索API响应:', JSON.stringify(response, null, 2));
    
    if (response.data && response.data.data) {
      materialDialog.list = response.data.data.map(item => ({
        id: item.id,
        code: item.code || item.material_code,
        name: item.name || item.material_name,
        specification: item.specification || 
                      item.spec || 
                      item.model || 
                      item.model_number || 
                      item.specs || 
                      item.specification_model || 
                      item.model_spec || 
                      item.standard || 
                      item.standard_spec || 
                      '',
        unit_name: item.unit_name || item.unit,
        unit_id: item.unit_id,
        price: item.price || item.unit_price || 0, 
      }));
      
      // 更新分页信息
      materialDialog.pagination.total = response.data.pagination?.total || 0;
      materialDialog.pagination.page = page;
      materialDialog.pagination.pageSize = response.data.pagination?.pageSize || 10;
      
      console.log('更新后的分页信息:', JSON.stringify(materialDialog.pagination, null, 2));
    } else {
      console.warn('物料数据格式不符合预期:', response);
      materialDialog.list = [];
      materialDialog.pagination.total = 0;
    }
  } catch (error) {
    console.error('加载物料列表失败:', error);
    ElMessage.error('加载物料列表失败');
    materialDialog.list = [];
    materialDialog.pagination.total = 0;
  } finally {
    materialDialog.loading = false;
  }
};

// 搜索物料
const searchMaterials = () => {
  materialDialog.pagination.page = 1; // 重置到第一页
  loadMaterials(1);
};

// 物料分页大小变更
const handleMaterialSizeChange = (newSize) => {
  materialDialog.pagination.pageSize = newSize;
  materialDialog.pagination.page = 1; // 切换每页显示数量时重置到第一页
  loadMaterials(1);
};

// 物料页码变更
const handleMaterialCurrentChange = (newPage) => {
  console.log('切换页码:', newPage);
  loadMaterials(newPage);
};

// 物料选择变更处理
const handleMaterialSelectionChange =  (selection) => {
  materialDialog.selection = selection;
};

// 确认选择物料
const handleMaterialConfirm =async () => {
  if (materialDialog.selection.length === 0) {
    ElMessage.warning('请至少选择一个物料');
    return;
  }
  
  // 检查是否有重复物料
  const newMaterials = materialDialog.selection.map(material => {
    console.log('选择的物料数据，所有可用字段:', Object.keys(material));
    const processedMaterial = {
      materialId: material.id || null,
      materialCode: material.code || material.material_code || '',
      materialName: material.name || material.material_name || '',
      specification: material.specification || 
                    material.spec || 
                    material.model || 
                    material.model_number || 
                    material.specs || 
                    material.specification_model || 
                    material.model_spec || 
                    material.standard || 
                    material.standard_spec || 
                    '',
      unit: material.unit_name || material.unit || '',
      unitId: material.unit_id || null,
      price:material.price || 0 ,
      quantity: 1
    };
    console.log('处理后的物料数据:', JSON.stringify(processedMaterial, null, 2));
    return processedMaterial;
  });
  const material=newMaterials[0];
  if( materialDialog.index <0 ) return;
  let exch_item = {};
  if( materialDialog.isAdd ){
    const lastIdx = outboundForm.value.exch_items.push({
    });
    exch_item = outboundForm.value.exch_items[lastIdx-1];
  }else{
    exch_item = outboundForm.value.exch_items[materialDialog.index];
  }
  exch_item.exch_index = materialDialog.index;
  exch_item.material_id= material.materialId ;// 优先使用material_id
  exch_item.product_name=material.materialName;
  exch_item.material_code=material.materialCode;
  exch_item.specification=material.specification;
  exch_item.quantity=exch_item.quantity;
  exch_item.exch_quantity=exch_item.quantity;
  exch_item.unit_name=material.unit || exch_item.unit;
  exch_item.unit_id=material.unitId;
  exch_item.unit_price=material.price || exch_item.unit_price ;
  exch_item.location_id=exch_item.location_id;
  exch_item.total_price= ((material.price || exch_item.unit_price)*exch_item.quantity).toFixed(2);
  exch_item.locations=[];
  const locationPromises = []
  // outboundForm.value.exch_items=outboundForm.value.exch_items
  //       .map(item => ({
  //         material_id: material.materialId , // 优先使用material_id
  //         product_name: material.materialName,
  //         material_code: material.materialCode,
  //         specification: material.specification,
  //         quantity: item.quantity,
  //         exch_quantity: item.quantity,
  //         unit_name: material.unit || item.unit,
  //         unit_id: material.unitId,
  //         unit_price:material.price || item.unit_price ,
  //         location_id:item.location_id,
  //         total_price: ((material.price || item.unit_price)*item.quantity).toFixed(2),
  //         locations:[]
  //       }));
  
  // 过滤重复项
  // const existingIds = outboundForm.value.exch_items.map(m => m.materialId);
  // const uniqueMaterials = newMaterials.filter(m => !existingIds.includes(m.materialId));
  
  // if (uniqueMaterials.length === 0) {
  //   ElMessage.warning('所选物料已全部添加');
  //   materialDialog.visible = false;
  //   return;
  // }
  try {
    let response = await inventoryApi.getMaterialsLocations(material.materialId);
    const detailData = response.data;
    exch_item.locations = detailData||[];
    if( exch_item.locations.length>0){
      exch_item.location_id = exch_item.locations[0].id;
      response = await inventoryApi.getMaterialStock(material.materialId,exch_item.location_id);
      const materialInfo = response.data;
      if(materialInfo.quantity>0)
        exch_item.exch_quantity=1;
      else exch_item.exch_quantity=0;
      exch_item.quantity = materialInfo.quantity;
      exch_item.total_price= ((material.price || exch_item.unit_price)*exch_item.exch_quantity).toFixed(2);
    }
  } catch (error) {
    console.error('获取库存失败:', error);
  }
  
  /*
  locationPromises.push(inventoryApi.getMaterialsLocations(material.materialId).then(response => {
    const detailData = response.data;
    return {
      material_id: material.materialId,
      items: detailData,
    };
  }).catch(error => {
    console.error('获取出库单详情失败:', error);
    return { material_id: material.materialId };
  }));
  if (locationPromises.length > 0) {
        const detailsResults = await Promise.all(locationPromises);
        
        // 更新主列表数据
        detailsResults.forEach(detail => {
          if (!detail || !detail.material_id) return;
          exch_item.locations = detail.items;
          // const index = outboundForm.value.items.findIndex(item => item.material_id === detail.material_id);
          // if (index !== -1) {
          //   outboundForm.value.items[materialDialog.index].locations = detail.items;
          // }
        });
      }
  */
  // requisitionForm.materials = [...requisitionForm.materials, ...uniqueMaterials];
  materialDialog.visible = false;
};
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

// 获取所有换货单
const fetchRetrunLists = async () => {
  try {
    loading.value = true
    const response = await salesApi.getExchanges(searchParams.value)
    const data = response.data.items || response.data
    returnRecords.value = data.map(item => ({
      ...item,
      returnAmount: item.total_amount || 0,
    }));

    
    // 处理数据，确保每个换货单都有物料编码和产品型号信息
    // 一次等待所有详情请求完成
    total.value = response.data.total || returnRecords.value.length
    calculateOutboundStats()
  } catch (error) {
    ElMessage.error('获取换货单数据失败')
    console.error('获取换货单列表错误:', error)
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
  dialogType.value = 'view'
  
  try {
    await getExchData(row);
    dialogVisible.value = true
  } catch (error) {
    console.error('获取换货单详情失败:', error)
    ElMessage.error('获取换货单详情失败')
    
    // 如果获取失败，使用行数据
    outboundForm.value = { ...row }
    dialogVisible.value = true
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
    exchange_date: '',
    
    items: [],
    remarks: '',
    title:'',
    exchange_reason:''
  }
  dialogVisible.value = true
}
const getExchData = async ( row ) => { 
  try {
    // 获取完整的换货单数据
    const response = await salesApi.getExchange(row.id)
    const fullOutboundData = response.data
    outboundForm.value.items=[];
    let items = [];
    const locationPromises = []
    const locationMaterialStorePromises = [];
    // 确保表单数据完整
    outboundForm.value = {
      id: row.id,
      order_id: fullOutboundData.order_id || row.order_id,
      customer_id: fullOutboundData.customer_id || row.customer_id,
      customer_name: fullOutboundData.customer_name || row.customer_name,
      contact: fullOutboundData.contact_person || row.contact_name,
      phone: fullOutboundData.contact_phone || row.contact_phone,
      address: fullOutboundData.address || row.address,
      exchange_date: formatDate(fullOutboundData.exchange_date || row.exchange_date),
      title: fullOutboundData.title || row.title,
      status: fullOutboundData.status || row.status,
      exchange_reason: fullOutboundData.exchange_reason || row.exchange_reason,
      
      exch_items: fullOutboundData.items.map((item,index) => {
        let material_id = item.new_product_id || item.product_id;
          let location_id = item.new_location_id;
          locationPromises.push(inventoryApi.getMaterialsLocations(material_id).then(response => {
            const detailData = response.data;
            console.log(`material_id:locations:${material_id}`, detailData);
            return {
              idx:index,
              material_id: material_id,
              items: detailData,
            };
          }).catch(error => {
            console.error('获取出库单详情失败:', error);
            return { material_id: material_id };
          }));
          locationMaterialStorePromises.push(inventoryApi.getMaterialStock(material_id,location_id).then(response => {
            const materialInfo = response.data;
            return {
              idx:index,
              material_id: material_id,
              location_id: location_id,
              quantity: materialInfo.quantity,
            };
          }).catch(error => {
            console.error('获取出库单详情失败:', error);
            return { material_id: material_id };
          }));
        return {
        specification: item.new_specification || '',
        exch_index:item.exch_index || 0, 
        exch_quantity: item.exch_quantity || 0,
        location_id: item.new_location_id || '',
        material_id: item.new_product_id || 0,
        price: item.new_price || 0,
        unit_id: item.new_unit_id || 0,
        unit_name: item.new_unit_name || '',
        material_code: item.new_code || '',
        product_name:  item.new_product_name || '',
        unit_price:  item.new_price || 0,
        remarks:  item.reason || '',
        total_price:  ((item.new_price || 0) * item.exch_quantity).toFixed(2),
       }}) || [],
      remarks: fullOutboundData.remarks || row.remarks || ''
    };
    for( const item of fullOutboundData.items){
      const itemData = items.find(it => it.material_id === item.old_product_id);
      if( itemData === undefined ){
        items.push({
          quantity:item.quantity,
          specification: item.old_specification || '',
          exch_quantity: item.exch_quantity || 0,
          location_id: item.old_location_id || '',
          material_id: item.old_product_id || 0,
          price: item.old_price || 0,
          unit_id: item.old_unit_id || 0,
          unit_name: item.old_unit_name || '',
          material_code: item.old_code || '',
          product_name:  item.old_product_name || '',
          unit_price:  item.old_price || 0,
          total_price:  ((item.old_price || 0) * item.quantity).toFixed(2),
        });
      }
    }
    if (locationPromises.length > 0) {
        const detailsResults = await Promise.all(locationPromises);
        // 更新主列表数据
        detailsResults.forEach(detail => {
          if (!detail || detail.idx<0) return;
          
          const index = detail.idx;
          if (index !== -1) {
            outboundForm.value.exch_items[index].locations = detail.items;
          }
        });
      }
      if (locationMaterialStorePromises.length > 0) {
        const detailsResults = await Promise.all(locationMaterialStorePromises);
        // 更新主列表数据
        detailsResults.forEach(detail => {
          if (!detail || detail.idx<0) return;
          
          const index =detail.idx;
          if (index !== -1) {
            outboundForm.value.exch_items[index].quantity = detail.quantity;
          }
        });
      }
    outboundForm.value.items=items;
    console.log('编辑换货单表单数据:', outboundForm.value)
    
  } catch (error) {
    console.error('获取换货单详情失败:', error)
    ElMessage.error('获取换货单详情失败')
    
  }
}
// 显示编辑对话框
const showEditDialog = async (row) => {
  dialogType.value = 'edit'
  
  try {
    await getExchData(row);
    dialogVisible.value = true
  } catch (error) {
    console.error('获取换货单详情失败:', error)
    ElMessage.error('获取换货单详情失败')
    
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
  outboundForm.value.exch_items.splice(index, 1)
}

// 提交换货单
const submitOutbound = async () => {
  try {
    await outboundFormRef.value.validate();

    const validItems = outboundForm.value.exch_items.filter(item => 
        (item.material_id || item.product_id) && item.exch_quantity > 0
      )
      
      if (validItems.length === 0) {
        ElMessage.warning('请至少添加一个有效的物料项')
        return
      }
     
      let exch_count = 0;
      let exch_total_amount = 0;
      for( const item of validItems){
        if( item.exch_quantity > item.quantity){
          ElMessage.warning('有换货库存不足')
          return
        }
        exch_count += item.exch_quantity;
        exch_total_amount += item.exch_quantity * item.unit_price;
      }
      let order_count = 0;
      let order_total_amount = 0;
      for( const item of outboundForm.value.items){
        if( item.exch_quantity > item.quantity){
          ElMessage.warning('有换货库存不足')
          return
        }
        order_count += item.quantity;
        order_total_amount+=item.unit_price * item.quantity;
      }
      if(order_total_amount != exch_total_amount){
        await ElMessageBox.confirm(`退货金额跟销售金额不一致，是否继续？`, '提示', {type: 'warning'})
      }
      // if(exch_count > order_count){
      //   ElMessage.warning('换货数量不能大于销售数量')
      //   //return
      // }
      console.log('提交物料项:', validItems)
      
      // 构建提交数据
      const submitData = {
        exchange_date: outboundForm.value.exchange_date,
        order_id: outboundForm.value.order_id || '',
        customer_id: outboundForm.value.customer_id,
        warehouse_id: outboundForm.value.warehouse_id || 1,
        status: outboundForm.value.status || 'draft',
        remarks: outboundForm.value.remarks || '',
        title: outboundForm.value.title || '',
        exchange_reason: outboundForm.value.exchange_reason || '',
        items:outboundForm.value.items,
        exch_items: validItems.map(item => ({
          material_id: item.material_id || item.product_id, // 发送物料ID
          product_id: item.material_id || item.product_id, // 向后兼容
          unit_id: item.unit_id,
          location_id: item.location_id||0,
          quantity: item.quantity,
          exch_quantity:item.exch_quantity,
          price: item.unit_price || 0,
          remarks: item.remarks || '',
          exch_index: item.exch_index
        })),

      }
      
      console.log('提交数据:', submitData)
      
      if (dialogType.value === 'create') {
        await salesApi.createExchange(submitData)
        ElMessage.success('换货单创建成功')
      } else {
        await salesApi.updateExchange(outboundForm.value.id, submitData)
        ElMessage.success('换货单更新成功')
      }
      dialogVisible.value = false
      fetchRetrunLists()
  } catch (error) {
    console.error('验证失败:', error)
  }
  return ;
  outboundFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      // 过滤掉无效的物料项
      const validItems = outboundForm.value.exch_items.filter(item => 
        (item.material_id || item.product_id) && item.exch_quantity > 0
      )
      
      if (validItems.length === 0) {
        ElMessage.warning('请至少添加一个有效的物料项')
        return
      }
     
      let exch_count = 0;
      let exch_total_amount = 0;
      for( const item of validItems){
        if( item.exch_quantity > item.quantity){
          ElMessage.warning('有换货库存不足')
          return
        }
        exch_count += item.exch_quantity;
        exch_total_amount += item.exch_quantity * item.unit_price;
      }
      let order_count = 0;
      let order_total_amount = 0;
      for( const item of outboundForm.value.items){
        if( item.exch_quantity > item.quantity){
          ElMessage.warning('有换货库存不足')
          return
        }
        order_count += item.quantity;
        order_total_amount+=item.unit_price * item.quantity;
      }
      if(order_total_amount != exch_total_amount){
        await ElMessageBox.confirm(`退货金额跟销售金额不一致，是否继续？`, '提示', {type: 'warning'})
      }
      // if(exch_count > order_count){
      //   ElMessage.warning('换货数量不能大于销售数量')
      //   //return
      // }
      console.log('提交物料项:', validItems)
      
      // 构建提交数据
      const submitData = {
        exchange_date: outboundForm.value.exchange_date,
        order_id: outboundForm.value.order_id || '',
        customer_id: outboundForm.value.customer_id,
        warehouse_id: outboundForm.value.warehouse_id || 1,
        status: outboundForm.value.status || 'draft',
        remarks: outboundForm.value.remarks || '',
        title: outboundForm.value.title || '',
        exchange_reason: outboundForm.value.exchange_reason || '',
        items:outboundForm.value.items,
        exch_items: validItems.map(item => ({
          material_id: item.material_id || item.product_id, // 发送物料ID
          product_id: item.material_id || item.product_id, // 向后兼容
          unit_id: item.unit_id,
          location_id: item.location_id||0,
          quantity: item.quantity,
          exch_quantity:item.exch_quantity,
          price: item.unit_price || 0,
          remarks: item.remarks || '',
          exch_index: item.exch_index
        })),

      }
      
      console.log('提交数据:', submitData)
      
      if (dialogType.value === 'create') {
        await salesApi.createExchange(submitData)
        ElMessage.success('换货单创建成功')
      } else {
        await salesApi.updateExchange(outboundForm.value.id, submitData)
        ElMessage.success('换货单更新成功')
      }
      dialogVisible.value = false
      fetchRetrunLists()
    } catch (error) {
      ElMessage.error(`保存换货单失败: ${error.message || '未知错误'}`)
      console.error('保存换货单失败:', error)
    }
  })
}
// 处理仓库ID选择变化的函数
const handleLocationChange = async (location_id, index) => {
  if(!location_id) return;
  console.log('选择仓库ID:', location_id, '索引:', index)
  let items = outboundForm.value.exch_items;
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
    // if(materialInfo.quantity < items[index].quantity){
    //   ElMessage.error(`库存数量不足，请重新选择数量`)
    //   return
    // }
    if(materialInfo.quantity>0)
      items[index].exch_quantity=1;
    else items[index].exch_quantity=0;
    items[index].quantity = materialInfo.quantity;
  } catch (error) {
    
  }
  
  
}
// 重新计算价格
const recalculatePrice = (item) => {
  if (item.exch_quantity <= 0) {
    item.exch_quantity = 0;
  }
  if (item.exch_quantity > item.quantity) {
    item.exch_quantity = item.quantity;
  }
  item.total_price = item.exch_quantity * item.unit_price;
};
// 处理删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该换货单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await salesApi.deleteExchange(row.id)
      ElMessage.success('删除成功')
      fetchRetrunLists()
    } catch (error) {
      if(error.response.data && error.response.data.message){
        if( String(error.response.data.message).indexOf('foreign key')>0){
          ElMessage.error('删除失败，有关联数据在使用中');
          return;
        }
      }
      ElMessage.error('删除换货单失败')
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
    outboundForm.value.items = [];
    outboundForm.value.exch_items = [];
    const locationPromises = []
    const locationMaterialStorePromises = [];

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
          exch_quantity: 0,
          unit_name: item.unit_name || item.unit,
          unit_id: item.unit_id,
          unit_price: item.unit_price || item.price,
          location_id:item.location_id,
          total_price: ((item.unit_price || item.price)*item.quantity).toFixed(2)
        }))
        //退换的货物料项
        outboundForm.value.exch_items=orderDetails.items
        .filter(item => item.material_id || item.product_id) // 过滤掉没有ID的项
        .map(item => {
          let material_id = item.material_id || item.product_id;
          let location_id = item.location_id;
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
          locationMaterialStorePromises.push(inventoryApi.getMaterialStock(material_id,location_id).then(response => {
            const materialInfo = response.data;
            return {
              material_id: material_id,
              location_id: location_id,
              quantity: materialInfo.quantity,
            };
          }).catch(error => {
            console.error('获取出库单详情失败:', error);
            return { material_id: material_id };
          }));
          return {
          material_id: item.material_id || item.product_id, // 优先使用material_id
          product_name: item.material_name || item.product_name,
          material_code: item.product_code || item.material_code,
          specification: item.specification || item.specs,
          quantity: item.quantity,
          exch_quantity: item.quantity,
          unit_name: item.unit_name || item.unit,
          unit_id: item.unit_id,
          unit_price: item.unit_price || item.price,
          location_id:item.location_id,
          total_price: ((item.unit_price || item.price)*item.quantity).toFixed(2),
          locations:[]
        }
      });
      if (locationPromises.length > 0) {
        const detailsResults = await Promise.all(locationPromises);
        // 更新主列表数据
        detailsResults.forEach(detail => {
          if (!detail || !detail.material_id) return;
          
          const index = outboundForm.value.exch_items.findIndex(item => item.material_id === detail.material_id);
          if (index !== -1) {
            outboundForm.value.exch_items[index].locations = detail.items;
          }
        });
      }
      if (locationMaterialStorePromises.length > 0) {
        const detailsResults = await Promise.all(locationMaterialStorePromises);
        // 更新主列表数据
        detailsResults.forEach(detail => {
          if (!detail || !detail.material_id) return;
          
          const index = outboundForm.value.exch_items.findIndex(item => item.material_id === detail.material_id && item.location_id === detail.location_id);
          if (index !== -1) {
            outboundForm.value.exch_items[index].quantity = detail.quantity;
          }
        });
      }
      outboundForm.value.exch_items = [];  
      console.log('转换后的换货单物料项:', outboundForm.value.items)
    }
  } catch (error) {
    ElMessage.error('获取订单详情失败')
    console.error('获取订单详情错误:', error)
  }
}

// 修改换货单状态
const handleStatusChange = async (row, status) => {
  // 确认对话框
  if (status === 'completed' || status === 'rejected') {
    const action = status === 'completed' ? '完成' : '拒绝'
    const message = status === 'completed' 
      ? '确定要将换货单标记为已完成吗？此操作将减少库存并更新订单状态。'
      : '确定要取消此换货单吗？如果换货单之前已完成，此操作将恢复库存。'
      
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
   
    await salesApi.updateExchangeStatus(row.id, status)
    
    // 更新本地数据
    const index = returnRecords.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      returnRecords.value[index].status = status
      calculateOutboundStats()
    }
    
    ElMessage.success(`换货单状态已更新为${getStatusText(status)}`)
    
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

// 打印换货单
const printOutbound = async (row) => {
  try {
    loading.value = true
    
    // 获取完整的换货单数据
    const response = await salesApi.getOutbound(row.id)
    currentOutbound.value = response.data
    
    // 确保items存在
    if (!currentOutbound.value.items) {
      currentOutbound.value.items = []
    }
    
    // 打开打印预览对话框
    printVisible.value = true
  } catch (error) {
    ElMessage.error('获取换货单打印数据失败')
    console.error('获取换货单打印数据失败:', error)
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