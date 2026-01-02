<template>
  <div class="purchase-reports-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>采购报表管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="refreshAllData">
          <el-icon><Refresh /></el-icon> 刷新数据
        </el-button>
        <el-button type="success" @click="exportData">
          <el-icon><Download /></el-icon> 导出报表
        </el-button>
      </div>
    </div>

    <!-- 仪表板统计 -->
    <el-card class="dashboard-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>采购概况</span>
          <el-date-picker
            v-model="dashboardPeriod"
            type="month"
            placeholder="选择月份"
            value-format="YYYY-MM"
            @change="loadDashboardData"
            style="width: 150px;"
          />
        </div>
      </template>
      
      <div class="dashboard-stats">
        <div class="stat-item">
          <div class="stat-value">{{ dashboardStats.monthStats?.total_orders || 0 }}</div>
          <div class="stat-label">本月订单数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ formatCurrency(dashboardStats.monthStats?.total_amount || 0) }}</div>
          <div class="stat-label">本月采购金额</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ dashboardStats.payableStats?.total_payables || 0 }}</div>
          <div class="stat-label">应付账款笔数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ formatCurrency(dashboardStats.payableStats?.unpaid_amount || 0) }}</div>
          <div class="stat-label">未付金额</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ dashboardStats.supplierStats?.total_suppliers || 0 }}</div>
          <div class="stat-label">合作供应商</div>
        </div>
        <div class="stat-item">
          <div class="stat-value" style="color: #F56C6C;">{{ dashboardStats.payableStats?.overdue_count || 0 }}</div>
          <div class="stat-label">逾期笔数</div>
        </div>
      </div>
    </el-card>

    <!-- 标签页 -->
    <el-tabs v-model="activeTab" class="report-tabs" @tab-change="handleTabChange">
      <!-- 采购明细 -->
      <el-tab-pane label="采购明细" name="purchaseDetail">
        <el-card class="report-card">
          <template #header>
            <div class="card-header">
              <span>采购明细报表</span>
              <el-button type="success" @click="exportPurchaseDetail">
                <el-icon><Download /></el-icon> 导出明细
              </el-button>
            </div>
          </template>
          
          <!-- 搜索表单 -->
          <el-form :model="purchaseDetailSearch" :inline="true" class="search-form">
            <el-form-item label="订单编号">
              <el-input v-model="purchaseDetailSearch.orderNo" placeholder="订单编号" clearable />
            </el-form-item>
            <el-form-item label="供应商">
              <el-select v-model="purchaseDetailSearch.supplierId" placeholder="选择供应商" clearable filterable>
                <el-option v-for="item in suppliers" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="物料编码">
              <el-input v-model="purchaseDetailSearch.materialCode" placeholder="物料编码" clearable />
            </el-form-item>
            <el-form-item label="产品名称">
              <el-input v-model="purchaseDetailSearch.materialName" placeholder="产品名称" clearable />
            </el-form-item>
            <el-form-item label="状态">
              <el-select style="width: 120px;" v-model="purchaseDetailSearch.status" placeholder="选择状态" clearable>
                <el-option label="草稿" value="draft" />
                <el-option label="待处理" value="pending" />
                <el-option label="已批准" value="approved" />
                <el-option label="已完成" value="completed" />
                <el-option label="已取消" value="cancelled" />
              </el-select>
            </el-form-item>
            <el-form-item label="日期范围">
              <el-date-picker
                v-model="purchaseDetailSearch.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchPurchaseDetail">查询</el-button>
              <el-button @click="resetPurchaseDetailSearch">重置</el-button>
            </el-form-item>
          </el-form>
          
          <!-- 汇总信息 -->
          <div class="summary-info" v-if="purchaseDetailData.summary">
            <el-row :gutter="16">
              <el-col :span="4">
                <el-statistic title="总记录数" :value="purchaseDetailData.summary.totalCount" />
              </el-col>
              <el-col :span="4">
                <el-statistic title="供应商数" :value="purchaseDetailData.summary.供应商数量" />
              </el-col>
              <el-col :span="4">
                <el-statistic title="订单数" :value="purchaseDetailData.summary.总订单数" />
              </el-col>
              <el-col :span="4">
                <el-statistic title="总数量" :value="purchaseDetailData.summary.总数量" precision="2" />
              </el-col>
              <el-col :span="4">
                <el-statistic title="总金额" :value="purchaseDetailData.summary.总金额" precision="2" prefix="¥" />
              </el-col>
            </el-row>
          </div>
          
          <!-- 数据表格 -->
          <el-table :data="purchaseDetailData.items" v-loading="purchaseDetailLoading" border stripe>
            <el-table-column prop="订单编号" label="订单编号" width="140" />
            <el-table-column prop="订单日期" label="订单日期" width="120" >
              <template #default="{ row }">
                {{ formatDate(row.订单日期) }}
              </template>
            </el-table-column>
            <el-table-column prop="供应商名称" label="供应商名称" width="150" />
            <el-table-column prop="requisition_number" label="申请单号" width="140" />
            <el-table-column prop="物料编码" label="物料编码" width="120" />
            <el-table-column prop="产品名称" label="产品名称" width="150" />
            <el-table-column prop="规格" label="规格" width="120" />
            <el-table-column prop="单位" label="单位" width="80" />
            <el-table-column prop="数量" label="数量" width="100" align="right">
              <template #default="{ row }">
                {{ parseFloat(row.数量).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="单价" label="单价" width="100" align="right">
              <template #default="{ row }">
                ¥{{ parseFloat(row.单价).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="金额" label="金额" width="120" align="right">
              <template #default="{ row }">
                ¥{{ parseFloat(row.金额).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ getOrderStatusTypeText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="预计交货日期" label="预计到货日期" width="120" >
              <template #default="{ row }">
                {{ formatDate(row.预计交货日期) }}
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="purchaseDetailPagination.current"
              v-model:page-size="purchaseDetailPagination.size"
              :total="purchaseDetailData.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handlePurchaseDetailSizeChange"
              @current-change="handlePurchaseDetailCurrentChange"
            />
          </div>
        </el-card>
      </el-tab-pane>

      <!-- 采购汇总 -->
      <el-tab-pane label="采购汇总" name="purchaseSummary">
        <el-card class="report-card">
          <template #header>
            <div class="card-header">
              <span>采购汇总报表</span>
              <el-button type="success" @click="exportPurchaseSummary">
                <el-icon><Download /></el-icon> 导出汇总
              </el-button>
            </div>
          </template>
          <el-form :model="purchaseSummarySearch" :inline="true" class="search-form">
            <el-form-item label="订单编号">
              <el-input v-model="purchaseSummarySearch.orderNo" placeholder="订单编号" clearable />
            </el-form-item>
            <el-form-item label="供应商">
              <el-select v-model="purchaseSummarySearch.supplierId" placeholder="选择供应商" clearable filterable>
                <el-option v-for="item in suppliers" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="物料编码">
              <el-input v-model="purchaseSummarySearch.materialCode" placeholder="物料编码" clearable />
            </el-form-item>
            <el-form-item label="产品名称">
              <el-input v-model="purchaseSummarySearch.materialName" placeholder="产品名称" clearable />
            </el-form-item>
            
            <el-form-item label="日期范围">
              <el-date-picker
                v-model="purchaseSummarySearch.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="generatePurchaseSummary">查询</el-button>
              <el-button @click="resetPurchaseSummaySearch">重置</el-button>
            </el-form-item>
          </el-form>
          
          
          <!-- 汇总数据表格 -->
          <el-table show-summary sum-text="合计" :data="summaryData.items" v-loading="summaryLoading" border stripe>
            
            <el-table-column prop="startDate" label="开始日期" width="120" />
            <el-table-column prop="endDate" label="结束日期" width="120" />
            <el-table-column prop="material_code" label="材料编码" width="120" align="right" />
            <el-table-column prop="material_name" label="材料名称" width="160" align="right"/>
            <el-table-column prop="specification" label="规格" width="160" align="right" />
            <el-table-column prop="unit" label="单位" width="100" align="right" />
            <el-table-column prop="quantity" label="总数量" width="100" align="right" />
            <el-table-column prop="total" label="总金额" width="120" align="right">
              <template #default="{ row }">
                ¥{{ parseFloat(row.total).toFixed(2) }}
              </template>
            </el-table-column>
            
          </el-table>
        </el-card>
      </el-tab-pane>

      
    </el-tabs>

    <!-- 付款对话框 -->
    <el-dialog v-model="paymentDialogVisible" title="付款登记" width="600px">
      <el-form :model="paymentForm" :rules="paymentRules" ref="paymentFormRef" label-width="100px">
        <el-form-item label="供应商" prop="supplierName">
          <el-input v-model="paymentForm.supplierName" disabled />
        </el-form-item>
        <el-form-item label="订单号" prop="orderNo">
          <el-input v-model="paymentForm.orderNo" disabled />
        </el-form-item>
        <el-form-item label="应付金额" prop="totalAmount">
          <el-input v-model="paymentForm.totalAmount" disabled>
            <template #prefix>¥</template>
          </el-input>
        </el-form-item>
        <el-form-item label="付款金额" prop="paymentAmount">
          <el-input-number 
            v-model="paymentForm.paymentAmount" 
            :min="0.01" 
            :max="paymentForm.payableAmount"
            :precision="2"
            style="width: 100%"
          >
            <template #prefix>¥</template>
          </el-input-number>
        </el-form-item>
        <el-form-item label="付款日期" prop="paymentDate">
          <el-date-picker
            v-model="paymentForm.paymentDate"
            type="date"
            placeholder="选择付款日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="付款方式" prop="paymentMethod">
          <el-select v-model="paymentForm.paymentMethod" placeholder="选择付款方式" style="width: 100%">
            <el-option label="现金" value="现金" />
            <el-option label="银行转账" value="银行转账" />
            <el-option label="支票" value="支票" />
            <el-option label="网银" value="网银" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="付款账户" prop="paymentAccount">
          <el-input v-model="paymentForm.paymentAccount" placeholder="付款账户" />
        </el-form-item>
        <el-form-item label="交易流水号" prop="transactionNo">
          <el-input v-model="paymentForm.transactionNo" placeholder="交易流水号" />
        </el-form-item>
        <el-form-item label="操作员" prop="operator">
          <el-input v-model="paymentForm.operator" placeholder="操作员" />
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input v-model="paymentForm.remarks" type="textarea" rows="3" placeholder="备注信息" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="paymentDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitPayment">确认付款</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 付款记录对话框 -->
    <el-dialog v-model="paymentRecordsDialogVisible" title="付款记录" width="800px">
      <el-table :data="paymentRecords" v-loading="paymentRecordsLoading" border stripe>
        <el-table-column prop="payment_date" label="付款日期" width="120" />
        <el-table-column prop="payment_amount" label="付款金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ parseFloat(row.payment_amount).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="payment_method" label="付款方式" width="100" />
        <el-table-column prop="payment_account" label="付款账户" width="150" />
        <el-table-column prop="transaction_no" label="交易流水号" width="150" />
        <el-table-column prop="operator" label="操作员" width="100" />
        <el-table-column prop="created_at" label="创建时间" width="150" />
        <el-table-column prop="remarks" label="备注" show-overflow-tooltip />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { purchaseReportApi, supplierApi } from '@/services/api';
import { Refresh, Download } from '@element-plus/icons-vue';
import { formatDate,formatDateTime } from '@/utils/date';
import dayjs from 'dayjs'
// 仪表板相关
const dashboardPeriod = ref(new Date().toISOString().slice(0, 7));
const dashboardStats = ref({
  monthStats: {},
  payableStats: {},
  supplierStats: {},
  topSuppliers: []
});

// 供应商列表
const suppliers = ref([]);

// 当前活动标签页
const activeTab = ref('purchaseDetail');

// 采购明细相关
const purchaseDetailLoading = ref(false);
const purchaseDetailData = reactive({
  items: [],
  total: 0,
  summary: null
});
const purchaseDetailSearch = reactive({
  orderNo: '',
  supplierId: '',
  materialCode: '',
  materialName: '',
  status: '',
  dateRange: []
});
const purchaseDetailPagination = reactive({
  current: 1,
  size: 10
});

// 采购汇总相关
const summaryLoading = ref(false);
const summaryData = reactive({
  items: [],
  total: null
});
const summaryDateRange = ref([
  dayjs().subtract(1, 'month').startOf('month').format('YYYY-MM-DD'),
  dayjs().subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
]);
const summaryParams = reactive({
  periodType: 'monthly'
});

const purchaseSummarySearch = reactive({
  orderNo: '',
  supplierId: '',
  materialCode: '',
  materialName: '',
  dateRange: [
    dayjs().subtract(1, 'month').startOf('month').format('YYYY-MM-DD'),
    dayjs().subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
  ]
});
// 供应商供货明细相关
const supplierDetailLoading = ref(false);
const supplierDetailData = reactive({
  items: [],
  total: 0,
  summary: null
});
const supplierDetailSearch = reactive({
  supplierId: '',
  orderNo: '',
  materialCode: '',
  materialName: '',
  deliveryStatus: '',
  dateRange: []
});
const supplierDetailPagination = reactive({
  current: 1,
  size: 10
});

// 供应商供货汇总相关
const supplierSummaryLoading = ref(false);
const supplierSummaryData = reactive({
  items: [],
  total: null
});

// 应付账款相关
const payableLoading = ref(false);
const payableData = reactive({
  items: [],
  total: 0,
  summary: null
});
const payableSearch = reactive({
  supplierId: '',
  orderNo: '',
  paymentStatus: '',
  dateRange: [],
  isOverdue: false
});
const payablePagination = reactive({
  current: 1,
  size: 10
});

// 付款对话框相关
const paymentDialogVisible = ref(false);
const paymentFormRef = ref(null);
const paymentForm = reactive({
  payableId: null,
  supplierName: '',
  orderNo: '',
  totalAmount: 0,
  payableAmount: 0,
  paymentAmount: 0,
  paymentDate: new Date().toISOString().split('T')[0],
  paymentMethod: '',
  paymentAccount: '',
  transactionNo: '',
  operator: '',
  remarks: ''
});
const paymentRules = {
  paymentAmount: [{ required: true, message: '请输入付款金额', trigger: 'blur' }],
  paymentDate: [{ required: true, message: '请选择付款日期', trigger: 'blur' }],
  paymentMethod: [{ required: true, message: '请选择付款方式', trigger: 'change' }],
  operator: [{ required: true, message: '请输入操作员', trigger: 'blur' }]
};

// 付款记录对话框相关
const paymentRecordsDialogVisible = ref(false);
const paymentRecords = ref([]);
const paymentRecordsLoading = ref(false);

// 格式化货币
const formatCurrency = (value) => {
  if (!value) return '¥0.00';
  return '¥' + parseFloat(value).toFixed(2);
};

// 获取状态类型
const getStatusType = (status) => {
  const statusTypeMap = {
    'draft': 'info',
    'pending': 'warning',
    'approved': 'success',
    'completed': 'success',
    'cancelled': 'info'
  };
  return statusTypeMap[status] || '';
};
const getOrderStatusTypeText = (status) => {
  const statusMap = {
    'draft': '草稿',
    'pending': '待处理',
    'approved': '已批准',
    'completed': '已完成',
    'cancelled': '已取消'
  };
  return statusMap[status] || status;
};
// 获取交付状态类型
const getDeliveryStatusType = (status) => {
  const statusTypeMap = {
    'pending': 'warning',
    'partial': 'info',
    'completed': 'success'
  };
  return statusTypeMap[status] || '';
};

// 获取付款状态类型
const getPaymentStatusType = (status) => {
  const statusTypeMap = {
    'unpaid': 'danger',
    'partial': 'warning',
    'paid': 'success',
    '已逾期': 'danger',
    '即将到期': 'warning',
    '未付款': 'danger'
  };
  return statusTypeMap[status] || '';
};

// 获取汇总周期文本
const getPeriodTypeText = (periodType) => {
  const periodTypeMap = {
    'daily': '按日',
    'weekly': '按周',
    'monthly': '按月',
    'yearly': '按年'
  };
  return periodTypeMap[periodType] || periodType;
};

// 加载仪表板数据
const loadDashboardData = async () => {
  try {
    const response = await purchaseReportApi.getDashboardData({
      month: dashboardPeriod.value
    });
    dashboardStats.value = response.data.data || {
      monthStats: {},
      payableStats: {},
      supplierStats: {},
      topSuppliers: []
    };
  } catch (error) {
    console.error('加载仪表板数据失败:', error);
    ElMessage.error('加载仪表板数据失败');
  }
};

// 加载供应商列表
const loadSuppliers = async () => {
  try {
    const response = await supplierApi.getSuppliers({ page: 1, limit: 1000 });
    suppliers.value = response.data || [];
  } catch (error) {
    console.error('加载供应商列表失败:', error);
  }
};

// 标签页切换处理
const handleTabChange = (tabName) => {
  switch (tabName) {
    case 'purchaseDetail':
      loadPurchaseDetail();
      break;
    case 'purchaseSummary':
      loadPurchaseSummary();
      break;
    case 'supplierSupplyDetail':
      loadSupplierDetail();
      break;
    case 'supplierSupplySummary':
      loadSupplierSummary();
      break;
    case 'supplierPayable':
      loadPayable();
      break;
  }
};

// 采购明细相关方法
const loadPurchaseDetail = async () => {
  purchaseDetailLoading.value = true;
  try {
    const params = {
      page: purchaseDetailPagination.current,
      pageSize: purchaseDetailPagination.size,
      ...purchaseDetailSearch
    };
    
    if (purchaseDetailSearch.dateRange && purchaseDetailSearch.dateRange.length === 2) {
      params.startDate = purchaseDetailSearch.dateRange[0];
      params.endDate = purchaseDetailSearch.dateRange[1];
    }
    
    const response = await purchaseReportApi.getPurchaseDetail(params);
    Object.assign(purchaseDetailData, response.data);
  } catch (error) {
    console.error('加载采购明细失败:', error);
    ElMessage.error('加载采购明细失败');
  } finally {
    purchaseDetailLoading.value = false;
  }
};

const searchPurchaseDetail = () => {
  purchaseDetailPagination.current = 1;
  loadPurchaseDetail();
};

const resetPurchaseSummaySearch = () => {
  Object.assign(purchaseSummarySearch, {
    orderNo: '',
    supplierId: '',
    materialCode: '',
    materialName: '',
    status: '',
    dateRange: [
      dayjs().subtract(1, 'month').startOf('month').format('YYYY-MM-DD'),
      dayjs().subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
    ]
  });
  generatePurchaseSummary();
};
const resetPurchaseDetailSearch = () => {
  Object.assign(purchaseDetailSearch, {
    orderNo: '',
    supplierId: '',
    materialCode: '',
    materialName: '',
    status: '',
    dateRange: []
  });
  searchPurchaseDetail();
};

const handlePurchaseDetailSizeChange = (val) => {
  purchaseDetailPagination.size = val;
  loadPurchaseDetail();
};

const handlePurchaseDetailCurrentChange = (val) => {
  purchaseDetailPagination.current = val;
  loadPurchaseDetail();
};

const generatePurchaseDetailSummary = async () => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    
    
    loadPurchaseSummary();
  } catch (error) {
    console.error('生成采购汇总失败:', error);
    ElMessage.error('生成采购汇总失败');
  }
};

// 采购汇总相关方法
const loadPurchaseSummary = async () => {
  summaryLoading.value = true;
  try {
    const params = {
      ...purchaseSummarySearch
    };
    
    if (purchaseSummarySearch.dateRange && purchaseSummarySearch.dateRange.length === 2) {
      params.startDate = purchaseSummarySearch.dateRange[0];
      params.endDate = purchaseSummarySearch.dateRange[1];
    }
    
    const response = await purchaseReportApi.getPurchaseSummary(params);
    Object.assign(summaryData.items, response.data.data);
    summaryData.total = response.data.data.length;
  } catch (error) {
    console.error('加载采购汇总失败:', error);
    ElMessage.error('加载采购汇总失败');
  } finally {
    summaryLoading.value = false;
  }
};

const generatePurchaseSummary = async () => {
  if (!purchaseSummarySearch.dateRange || purchaseSummarySearch.dateRange.length !== 2) {
    ElMessage.warning('请选择日期范围');
    return;
  }
  
  try {
    
    loadPurchaseSummary();
  } catch (error) {
    console.error('生成采购汇总失败:', error);
    ElMessage.error('生成采购汇总失败');
  }
};

// 供应商供货明细相关方法
const loadSupplierDetail = async () => {
  supplierDetailLoading.value = true;
  try {
    const params = {
      page: supplierDetailPagination.current,
      pageSize: supplierDetailPagination.size,
      ...supplierDetailSearch
    };
    
    if (supplierDetailSearch.dateRange && supplierDetailSearch.dateRange.length === 2) {
      params.startDate = supplierDetailSearch.dateRange[0];
      params.endDate = supplierDetailSearch.dateRange[1];
    }
    
    const response = await purchaseReportApi.getSupplierSupplyDetail(params);
    Object.assign(supplierDetailData, response.data);
  } catch (error) {
    console.error('加载供应商供货明细失败:', error);
    ElMessage.error('加载供应商供货明细失败');
  } finally {
    supplierDetailLoading.value = false;
  }
};

const searchSupplierDetail = () => {
  supplierDetailPagination.current = 1;
  loadSupplierDetail();
};

const resetSupplierDetailSearch = () => {
  Object.assign(supplierDetailSearch, {
    supplierId: '',
    orderNo: '',
    materialCode: '',
    materialName: '',
    deliveryStatus: '',
    dateRange: []
  });
  searchSupplierDetail();
};

const handleSupplierDetailSizeChange = (val) => {
  supplierDetailPagination.size = val;
  loadSupplierDetail();
};

const handleSupplierDetailCurrentChange = (val) => {
  supplierDetailPagination.current = val;
  loadSupplierDetail();
};

const generateSupplierSummary = async () => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    
    await purchaseReportApi.generateSupplierSupplySummary({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      periodType: 'monthly'
    });
    
    ElMessage.success('供应商供货汇总生成成功');
    loadSupplierSummary();
  } catch (error) {
    console.error('生成供应商供货汇总失败:', error);
    ElMessage.error('生成供应商供货汇总失败');
  }
};

// 供应商供货汇总相关方法
const loadSupplierSummary = async () => {
  supplierSummaryLoading.value = true;
  try {
    const response = await purchaseReportApi.getSupplierSupplySummary({
      periodType: 'monthly'
    });
    Object.assign(supplierSummaryData, response.data);
  } catch (error) {
    console.error('加载供应商供货汇总失败:', error);
    ElMessage.error('加载供应商供货汇总失败');
  } finally {
    supplierSummaryLoading.value = false;
  }
};

// 应付账款相关方法
const loadPayable = async () => {
  payableLoading.value = true;
  try {
    const params = {
      page: payablePagination.current,
      pageSize: payablePagination.size,
      ...payableSearch
    };
    
    if (payableSearch.dateRange && payableSearch.dateRange.length === 2) {
      params.startDate = payableSearch.dateRange[0];
      params.endDate = payableSearch.dateRange[1];
    }
    
    const response = await purchaseReportApi.getSupplierAccountsPayable(params);
    Object.assign(payableData, response.data);
  } catch (error) {
    console.error('加载应付账款失败:', error);
    ElMessage.error('加载应付账款失败');
  } finally {
    payableLoading.value = false;
  }
};

const searchPayable = () => {
  payablePagination.current = 1;
  loadPayable();
};

const resetPayableSearch = () => {
  Object.assign(payableSearch, {
    supplierId: '',
    orderNo: '',
    paymentStatus: '',
    dateRange: [],
    isOverdue: false
  });
  searchPayable();
};

const showOverdueOnly = () => {
  payableSearch.isOverdue = !payableSearch.isOverdue;
  searchPayable();
};

const handlePayableSizeChange = (val) => {
  payablePagination.size = val;
  loadPayable();
};

const handlePayableCurrentChange = (val) => {
  payablePagination.current = val;
  loadPayable();
};

// 付款对话框相关方法
const showPaymentDialog = (row = null) => {
  if (row) {
    // 从表格行数据填充
    Object.assign(paymentForm, {
      payableId: row.id || null,
      supplierName: row.供应商名称 || '',
      orderNo: row.采购订单号 || '',
      totalAmount: parseFloat(row.订单总金额) || 0,
      payableAmount: parseFloat(row.应付金额) || 0,
      paymentAmount: parseFloat(row.应付金额) || 0,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: '',
      paymentAccount: '',
      transactionNo: '',
      operator: '',
      remarks: ''
    });
  } else {
    // 重置表单
    Object.assign(paymentForm, {
      payableId: null,
      supplierName: '',
      orderNo: '',
      totalAmount: 0,
      payableAmount: 0,
      paymentAmount: 0,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: '',
      paymentAccount: '',
      transactionNo: '',
      operator: '',
      remarks: ''
    });
  }
  paymentDialogVisible.value = true;
};

const submitPayment = async () => {
  if (!paymentFormRef.value) return;
  
  try {
    await paymentFormRef.value.validate();
    
    if (!paymentForm.payableId) {
      ElMessage.error('请选择要付款的应付账款记录');
      return;
    }
    
    await purchaseReportApi.createPayment({
      payableId: paymentForm.payableId,
      paymentAmount: paymentForm.paymentAmount,
      paymentDate: paymentForm.paymentDate,
      paymentMethod: paymentForm.paymentMethod,
      paymentAccount: paymentForm.paymentAccount,
      transactionNo: paymentForm.transactionNo,
      operator: paymentForm.operator,
      remarks: paymentForm.remarks
    });
    
    ElMessage.success('付款登记成功');
    paymentDialogVisible.value = false;
    loadPayable(); // 刷新应付账款列表
    loadDashboardData(); // 刷新仪表板数据
  } catch (error) {
    console.error('付款登记失败:', error);
    if (error.message) {
      ElMessage.error(error.message);
    }
  }
};

// 付款记录相关方法
const viewPaymentRecords = async (orderNo) => {
  paymentRecordsDialogVisible.value = true;
  paymentRecordsLoading.value = true;
  
  try {
    const response = await purchaseReportApi.getPaymentRecords({
      orderNo: orderNo,
      pageSize: 100
    });
    paymentRecords.value = response.data?.items || [];
  } catch (error) {
    console.error('加载付款记录失败:', error);
    ElMessage.error('加载付款记录失败');
  } finally {
    paymentRecordsLoading.value = false;
  }
};

// 刷新所有数据
const refreshAllData = async () => {
  await Promise.all([
    loadDashboardData(),
    loadSuppliers(),
    loadPurchaseDetail(),
    loadPurchaseSummary(),
    loadSupplierDetail(),
    loadSupplierSummary(),
    loadPayable()
  ]);
  ElMessage.success('数据刷新成功');
};

// 导出采购明细
const exportPurchaseDetail = async () => {
  try {
    const params = {
      ...purchaseDetailSearch,
      export: 'excel'
    };
    
    if (purchaseDetailSearch.dateRange && purchaseDetailSearch.dateRange.length === 2) {
      params.startDate = purchaseDetailSearch.dateRange[0];
      params.endDate = purchaseDetailSearch.dateRange[1];
    }
    
    const response = await purchaseReportApi.exportPurchaseDetail(params);
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `采购明细_${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('采购明细导出成功');
  } catch (error) {
    console.error('导出采购明细失败:', error);
    ElMessage.error('导出采购明细失败');
  }
};

// 导出采购汇总
const exportPurchaseSummary = async () => {
  try {
    const params = {
      ...purchaseSummarySearch,
      export: 'excel'
    };
    
    if (purchaseSummarySearch.dateRange && purchaseSummarySearch.dateRange.length === 2) {
      params.startDate = purchaseSummarySearch.dateRange[0];
      params.endDate = purchaseSummarySearch.dateRange[1];
    }
    
    const response = await purchaseReportApi.exportPurchaseSummary(params);
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `采购汇总_${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('采购汇总导出成功');
  } catch (error) {
    console.error('导出采购汇总失败:', error);
    ElMessage.error('导出采购汇总失败');
  }
};

// 导出数据
const exportData = () => {
  // 根据当前标签页导出对应的数据
  ElMessage.info('导出功能开发中...');
};

// 页面初始化
onMounted(() => {
  loadDashboardData();
  loadSuppliers();
  loadPurchaseDetail();
});
</script>

<style scoped>
.purchase-reports-container {
  padding: 20px;
  background-color: #f5f5f5;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 16px 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.page-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.dashboard-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  color: white;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 0.9rem;
  opacity: 0.9;
}

.report-tabs {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.report-card {
  margin: 0;
  border: none;
  box-shadow: none;
}

.search-form {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 6px;
}

.summary-info {
  margin-bottom: 20px;
  padding: 16px;
  background: #e8f4fd;
  border-radius: 6px;
  border: 1px solid #d4e8fc;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding: 16px 0;
}

:deep(.el-tabs__content) {
  padding: 20px;
}

:deep(.el-table) {
  border-radius: 6px;
  overflow: hidden;
}

:deep(.el-table th) {
  background-color: #fafafa;
  font-weight: 600;
}

:deep(.el-statistic__content) {
  font-weight: 600;
}

:deep(.el-dialog) {
  border-radius: 8px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .dashboard-stats {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  
  .stat-item {
    padding: 15px 10px;
  }
  
  .stat-value {
    font-size: 1.5rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }
  
  .header-actions {
    justify-content: center;
  }
}
</style>