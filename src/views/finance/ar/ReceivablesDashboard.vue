<template>
  <div class="receivables-dashboard">
    <!-- 页面头部 -->
    <div class="dashboard-header">
      <div class="header-left">
        <h2>应收账款管理</h2>
        
      </div>
      <div class="header-right">
        <el-button v-permission="'finance:ar:invoices:add'" type="primary" @click="showAddDialog">
          <el-icon><Plus /></el-icon>
          新增应收
        </el-button>
        <el-dropdown @command="handleExportCommand">
          <el-button :loading="exporting">
            <el-icon><Download /></el-icon>
            导出数据
            <el-icon class="el-icon--right"><arrow-down /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="simple">简单导出</el-dropdown-item>
              <el-dropdown-item command="detailed">详细导出(含收款明细)</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 核心指标卡片 -->
    <div class="metrics-container">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="metric-card total-receivable">
            <div class="metric-icon">
              <el-icon size="32"><Coin /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ formatCurrency(summary.totalReceivable) }}</div>
              <div class="metric-label">应收账款总额</div>
              <div class="metric-trend" :class="{ positive: summary.totalReceivable > 0 }">
                较上期 {{ formatPercent(summary.totalTrend) }}
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="metric-card overdue-amount">
            <div class="metric-icon">
              <el-icon size="32"><Warning /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ formatCurrency(summary.overdueAmount) }}</div>
              <div class="metric-label">逾期金额</div>
              <div class="metric-trend negative">
                逾期率 {{ formatPercent(summary.overdueRate) }}
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="metric-card current-period">
            <div class="metric-icon">
              <el-icon size="32"><Calendar /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ formatCurrency(summary.currentPeriodAmount) }}</div>
              <div class="metric-label">本期应收</div>
              <div class="metric-trend positive">
                较上期 {{ formatPercent(summary.periodTrend) }}
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="metric-card collected-amount">
            <div class="metric-icon">
              <el-icon size="32"><SuccessFilled /></el-icon>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ formatCurrency(summary.collectedAmount) }}</div>
              <div class="metric-label">本期已收</div>
              <div class="metric-trend positive">
                收款率 {{ formatPercent(summary.collectionRate) }}
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
      

    </div>

    <!-- 应收账款列表 -->
    <el-row class="main-content">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <div class="header-actions">
                <el-input
                  v-model="searchForm.customerName"
                  placeholder="客户名称"
                  style="width: 200px; margin-right: 10px;"
                  clearable
                  @clear="loadReceivables"
                  @keyup.enter="loadReceivables"
                />
                <el-select
                  v-model="searchForm.status"
                  placeholder="状态"
                  style="width: 120px; margin-right: 10px;"
                  clearable
                  @change="loadReceivables"
                >
                  <el-option label="未收款" value="unpaid" />
                  <el-option label="部分收款" value="partial" />
                  <el-option label="已收款" value="paid" />
                  <el-option label="已逾期" value="overdue" />
                </el-select>
                <el-date-picker
                  v-model="searchForm.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  style="width: 240px; margin-right: 10px;"
                  @change="loadReceivables"
                />
                <el-button type="primary" @click="loadReceivables">查询</el-button>
              </div>
            </div>
          </template>
          
          <el-table :data="receivablesList" stripe v-loading="loading">
            <el-table-column type="selection" width="55" />
            <el-table-column prop="receivable_no" label="应收单号" width="160" />
            <el-table-column prop="customer_name" label="客户名称" width="200" />
            <el-table-column prop="summary_name" label="摘要名称" width="150" />
            <el-table-column prop="order_no" label="来源订单" width="120" />
            <el-table-column prop="total_amount" label="应收金额" align="right" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.total_amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="paid_amount" label="已收金额" align="right" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.paid_amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="remaining_amount" label="应收余额" align="right" width="120">
              <template #default="{ row }">
                <span :class="{ 'text-danger': row.remaining_amount > 0 }">
                  {{ formatCurrency(row.remaining_amount) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="due_date" label="到期日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.due_date) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusTagType(row.status)" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="overdue_days" label="逾期天数" width="100" align="right">
              <template #default="{ row }">
                <span v-if="row.overdue_days > 0" class="text-danger">
                  {{ row.overdue_days }}天
                </span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="220" fixed="right">
              <template #default="{ row }">
                <el-button type="text"  v-permission="'finance:ar:invoices:edit'" v-if="!(row.status == 'paid'|| row.status == 'returned')" @click="editReceivable(row)">编辑</el-button>
                <el-button type="text" @click="viewDetail(row)">详情</el-button>
                <el-button type="text" v-permission="'finance:ar:invoices:edit'" @click="recordPayment(row)" v-if="!(row.status == 'paid'|| row.status == 'returned')">收款</el-button>
                <el-button type="text" v-permission="'finance:ar:invoices:delete'" v-if="!(row.status == 'paid'|| row.status == 'returned')" @click="deleteReceivable(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination">
            <el-pagination
              v-model:current-page="pagination.page"
              v-model:page-size="pagination.size"
              :total="pagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="loadReceivables"
              @current-change="loadReceivables"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    

    <!-- 新增/编辑应收账款弹窗 -->
    <el-dialog 
      v-model="addDialogVisible" 
      :title="isEdit ? '编辑应收账款' : '新增应收账款'" 
      width="600px"
      @close="resetForm"
    >
      <el-form 
        ref="receivableFormRef" 
        :model="receivableForm" 
        :rules="receivableRules" 
        label-width="100px"
      >
        <el-form-item label="单据编号" prop="receivable_no">
          <el-input v-model="receivableForm.receivable_no" placeholder="不输自动生成" />
        </el-form-item>
        <el-form-item label="摘要名称" prop="summaryName">
          <el-input v-model="receivableForm.summaryName" placeholder="请输入摘要名称" />
        </el-form-item>
        <el-form-item label="销售单号" prop="sales_order_no">
          <el-input readonly placeholder="选择销售订单号" v-model="receivableForm.sales_order_no" @click="openChoiceOrderDlg" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceOrderDlg()">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
        </el-form-item>
        <el-form-item label="客户名称" prop="customerName">
          <el-select
            v-model="receivableForm.customerId"
            placeholder="请选择客户"
            style="width: 100%"
            filterable
            @change="onCustomerChange"
          >
            <el-option
              v-for="customer in customerList"
              :key="customer.id"
              :label="customer.name"
              :value="customer.id"
            />
          </el-select>
        </el-form-item>
       
        <el-form-item label="应收金额" prop="totalAmount">
          <el-input-number
            v-model="receivableForm.totalAmount"
            :precision="2"
            :min="0"
            style="width: 100%"
            placeholder="请输入应收金额"
          />
        </el-form-item>
        <el-form-item label="开票日期" prop="invoiceDate">
          <el-date-picker
            v-model="receivableForm.invoiceDate"
            type="date"
            placeholder="请选择开票日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="到期日期" prop="dueDate">
          <el-date-picker
            v-model="receivableForm.dueDate"
            type="date"
            placeholder="请选择到期日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="receivableForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveReceivable" :loading="saving">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 收款录入弹窗 -->
    <el-dialog 
      v-model="receiptDialogVisible" 
      title="收款录入" 
      width="600px"
      @close="resetReceiptForm"
    >
      <el-form 
        ref="receiptFormRef" 
        :model="receiptForm" 
        :rules="receiptRules" 
        label-width="100px"
      >
        <el-form-item label="应收单号" prop="receivableNo">
          <el-input disabled v-model="receiptForm.receivableNo" placeholder="" />
        </el-form-item>
        <el-form-item label="收款金额" prop="paymentAmount">
          <el-input-number
            v-model="receiptForm.paymentAmount"
            :precision="2"
            :min="0"
            :max="currentReceivableRemaining"
            style="width: 100%"
            placeholder="请输入收款金额"
          />
        </el-form-item>
        <el-form-item label="收款日期" prop="paymentDate">
          <el-date-picker
            v-model="receiptForm.paymentDate"
            type="date"
            placeholder="请选择收款日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="收款方式" prop="paymentMethod">
          <el-select v-model="receiptForm.paymentMethod" placeholder="请选择收款方式" style="width: 100%">
            <el-option label="现金" value="cash" />
            <el-option label="银行转账" value="bank_transfer" />
            <el-option label="支票" value="check" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="付款账号" prop="paymentAccount">
          <el-input v-model="receiptForm.paymentAccount" placeholder="请输入付款账号" />
        </el-form-item>
        <el-form-item label="账户名称" prop="accountName">
          <el-input v-model="receiptForm.accountName" placeholder="请输入账户名称" />
        </el-form-item>
        <el-form-item label="开户银行" prop="bankName">
          <el-input v-model="receiptForm.bankName" placeholder="请输入开户银行" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="receiptForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="receiptDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveReceipt" :loading="saving">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 应收账款详情弹窗 -->
    <el-dialog 
      v-model="detailDialogVisible" 
      title="应收账款详情" 
      width="80%" 
      :before-close="handleDetailClose"
      class="receivable-detail-dialog"
    >
      <div class="detail-content" id="print-content" v-loading="detailLoading">
        <!-- 基本信息 -->
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <h3>基本信息</h3>
             
            </div>
          </template>
          
          <div v-if="!detailEditing" class="info-display">
            <el-descriptions :column="3" border>
              <el-descriptions-item label="单据编号">{{ currentReceivable.receivable_no }}</el-descriptions-item>
              <el-descriptions-item label="客户名称">{{ currentReceivable.customer_name }}</el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-tag :type="getStatusTagType(currentReceivable.status)" size="small">
                  {{ getStatusText(currentReceivable.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="摘要名称">{{ currentReceivable.summary_name || '-' }}</el-descriptions-item>
              <el-descriptions-item label="应收金额">{{ formatCurrency(currentReceivable.total_amount) }}</el-descriptions-item>
              <el-descriptions-item label="已收金额">{{ formatCurrency(currentReceivable.paid_amount) }}</el-descriptions-item>
              <el-descriptions-item label="应收余额">
                <span class="remaining-amount" :class="{ 'overdue': currentReceivable.remaining_amount > 0 }">
                  {{ formatCurrency(currentReceivable.remaining_amount) }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="开票日期">{{ formatDate(currentReceivable.invoice_date) }}</el-descriptions-item>
              <el-descriptions-item label="到期日期">{{ formatDate(currentReceivable.due_date) }}</el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ formatDateTime(currentReceivable.created_at) }}</el-descriptions-item>
              <el-descriptions-item label="逾期天数" v-if="currentReceivable.overdue_days > 0">
                <span class="overdue-days">{{ currentReceivable.overdue_days }}天</span>
              </el-descriptions-item>
              <el-descriptions-item label="备注" :span="2">{{ currentReceivable.remark || '-' }}</el-descriptions-item>
            </el-descriptions>
          </div>

          <!-- 编辑表单 -->
          <div v-else class="info-edit">
            <el-form ref="detailEditFormRef" :model="detailEditForm" :rules="detailEditRules" label-width="120px">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="应收单号" prop="receivable_no">
                    <el-input v-model="detailEditForm.receivable_no" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="客户名称" prop="customerName">
                    <el-select v-model="detailEditForm.customerId" placeholder="请选择客户" style="width: 100%" @change="onDetailCustomerChange">
                      <el-option
                        v-for="customer in customerList"
                        :key="customer.id"
                        :label="customer.name"
                        :value="customer.id"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="发票号码" prop="invoiceNo">
                    <el-input v-model="detailEditForm.invoiceNo" />
                  </el-form-item>
                </el-col>
              </el-row>
              
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="摘要名称" prop="summaryName">
                    <el-input v-model="detailEditForm.summaryName" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="应收金额" prop="totalAmount">
                    <el-input-number v-model="detailEditForm.totalAmount" :precision="2" :min="0" style="width: 100%" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="开票日期" prop="invoiceDate">
                    <el-date-picker v-model="detailEditForm.invoiceDate" type="date" style="width: 100%" />
                  </el-form-item>
                </el-col>
              </el-row>
              
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="到期日期" prop="dueDate">
                    <el-date-picker v-model="detailEditForm.dueDate" type="date" style="width: 100%" />
                  </el-form-item>
                </el-col>
                <el-col :span="16">
                  <el-form-item label="备注" prop="remark">
                    <el-input v-model="detailEditForm.remark" type="textarea" :rows="2" />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>

          <div class="edit-actions" v-if="detailEditing">
            <el-button @click="cancelDetailEdit">取消</el-button>
            <el-button type="primary" @click="saveDetailEdit" :loading="saving">保存</el-button>
          </div>
        </el-card>

        <!-- 收款明细 -->
        <el-card class="payments-card">
          <template #header>
            <div class="card-header">
              <h3>收款明细</h3>
              <div class="payment-stats">
                <span class="stat-item">收款次数: {{ currentReceivable.paymentStats?.totalPayments || 0 }}</span>
                <span class="stat-item">总收款额: {{ formatCurrency(currentReceivable.paymentStats?.totalAmount || 0) }}</span>
                <span class="stat-item" v-if="currentReceivable.paymentStats?.lastPaymentDate">
                  最后收款: {{  formatDate( currentReceivable.paymentStats.lastPaymentDate) }}
                </span>
              </div>
            </div>
          </template>
          
          <el-table :data="currentReceivable.payments" stripe>
            <el-table-column prop="payment_amount" label="收款金额" align="right" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.payment_amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="payment_date" label="收款日期" width="120" >
              <template #default="{ row }">
                {{ formatDate(row.payment_date) }}
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="操作时间" width="160" >
              <template #default="{ row }">
                {{ formatDateTime(row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column prop="payment_method_text" label="收款方式" width="100" />
            <el-table-column prop="payment_account" label="付款账号" width="140" />
            <el-table-column prop="account_name" label="账户名称" width="120" />
            <el-table-column prop="bank_name" label="开户银行" width="140" />
            <el-table-column prop="remark" label="备注" />
          </el-table>
        </el-card>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDetailClose">关闭</el-button>
          
          <el-button type="success" @click="handlePrint">
            <el-icon><Printer /></el-icon>
            打印
          </el-button>
          <el-button @click="exportDetail">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 打印预览弹窗 -->
    <el-dialog v-model="printDialogVisible" title="打印预览" width="80%" append-to-body>
      <div class="print-preview" ref="printPreviewRef">
        <div class="print-header">
          <h2>应收账款详情单</h2>
          <div class="print-info">
            <span>打印时间: {{ new Date().toLocaleString() }}</span>
            <span>单据编号: {{ currentReceivable.receivable_no }}</span>
          </div>
        </div>
        
        <el-descriptions :column="2" border>
          <el-descriptions-item label="应收单号">{{ currentReceivable.receivable_no }}</el-descriptions-item>
          <el-descriptions-item label="客户名称">{{ currentReceivable.customer_name }}</el-descriptions-item>
          <el-descriptions-item label="发票号码">{{ currentReceivable.invoice_no }}</el-descriptions-item>
          <el-descriptions-item label="摘要名称">{{ currentReceivable.summary_name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="应收金额">{{ formatCurrency(currentReceivable.total_amount) }}</el-descriptions-item>
          <el-descriptions-item label="已收金额">{{ formatCurrency(currentReceivable.paid_amount) }}</el-descriptions-item>
          <el-descriptions-item label="应收余额">{{ formatCurrency(currentReceivable.remaining_amount) }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ getStatusText(currentReceivable.status) }}</el-descriptions-item>
          <el-descriptions-item label="开票日期">{{ formatDate(currentReceivable.invoice_date) }}</el-descriptions-item>
          <el-descriptions-item label="到期日期">{{ formatDate(currentReceivable.due_date) }}</el-descriptions-item>
        </el-descriptions>

        <h3 class="payments-title">收款明细</h3>
        <el-table :data="currentReceivable.payments" border>
          <el-table-column prop="payment_amount" label="收款金额" align="right">
            <template #default="{ row }">
              {{ formatCurrency(row.payment_amount) }}
            </template>
          </el-table-column>
          <el-table-column prop="payment_date" label="收款日期" >
            <template #default="{ row }">
              {{ formatDate(row.payment_date) }}
            </template>
          </el-table-column>
          <el-table-column prop="payment_method_text" label="收款方式" />
          <el-table-column prop="payment_account" label="付款账号" />
          <el-table-column prop="account_name" label="账户名称" />
          <el-table-column prop="bank_name" label="开户银行" />
          <el-table-column prop="remark" label="备注" />
        </el-table>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="printDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="executePrint">确认打印</el-button>
        </span>
      </template>
    </el-dialog>
    <SalesOrdersChoiceDlg ref="refSalesOrdersChoiceDlg" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import receivablesApi from '@/services/receivablesApi'
import {
  MoreFilled,Plus, Money, Download, Coin, Warning, Calendar, SuccessFilled, ArrowDown, Edit, Printer
} from '@element-plus/icons-vue'
import { baseDataApi,financeApi } from '@/services/api'
import { formatDate,formatDateTime} from '@/utils/formatters';

import SalesOrdersChoiceDlg from '@/views/dialog/SalesOrdersChoiceDlg.vue';
const refSalesOrdersChoiceDlg = ref();

const router = useRouter()

const choiceOrdersCallBack = (data) => {
  console.log(data);
  if( parseInt( data.paid_status)==1){
    ElMessage.warning('该订单已收款，请勿重复选择！');
    return;
  }
  receivableForm.sales_order_id = data.id;
  receivableForm.sales_order_no = data.order_no;
  receivableForm.order_no = data.order_no;
  receivableForm.totalAmount = data.total_amount;
  receivableForm.customerId = data.customer_id;
}
const openChoiceOrderDlg = async () => {
  await refSalesOrdersChoiceDlg.value.openDlg(choiceOrdersCallBack,false);
}

// 响应式数据
const exporting = ref(false)
const loading = ref(false)
const saving = ref(false)
const addDialogVisible = ref(false)
const receiptDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const printDialogVisible = ref(false)
const detailLoading = ref(false)
const detailEditing = ref(false)
const currentReceivableId = ref(null)
const currentReceivable = ref({})
const isEdit = ref(false)
const currentEditId = ref(null)
const detailEditFormRef = ref(null)
const printPreviewRef = ref(null)

// 搜索表单
const searchForm = reactive({
  customerName: '',
  status: '',
  dateRange: []
})

// 分页数据
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 应收账款列表
const receivablesList = ref([])

// 客户列表
const customerList = ref([])

// 未收款应收列表
const unpaidReceivables = ref([])
const receiptFormRef=ref(null);
// 当前选中应收剩余金额
const currentReceivableRemaining = ref(0)
const receivableFormRef = ref(null);
// 应收账款表单
const receivableForm = reactive({
  receivable_no: '',
  sales_order_id: '',
  sales_order_no: '',
  order_no: '',
  customerId: '',
  invoiceNo: '',
  summaryName: '',
  totalAmount: 0,
  invoiceDate: '',
  dueDate: '',
  remark: ''
})

// 收款表单
const receiptForm = reactive({
  receivableNo: '',
  receivableId: '',
  paymentAmount: 0,
  paymentDate: new Date(),
  paymentMethod: 'bank_transfer',
  paymentAccount: '',
  accountName: '',
  bankName: '',
  remark: ''
})

// 详情编辑表单
const detailEditForm = reactive({
  receivable_no: '',
  customerId: '',
  customerName: '',
  invoiceNo: '',
  summaryName: '',
  totalAmount: 0,
  invoiceDate: '',
  dueDate: '',
  remark: ''
})

const detailEditRules = {
  customerName: [{ required: true, message: '请选择客户', trigger: 'change' }],
  totalAmount: [{ required: true, message: '请输入应收金额', trigger: 'blur' }],
  invoiceDate: [{ required: true, message: '请选择开票日期', trigger: 'change' }],
  dueDate: [{ required: true, message: '请选择到期日期', trigger: 'change' }]
}

// 汇总数据
const summary = reactive({
  totalReceivable: 0,
  overdueAmount: 0,
  currentPeriodAmount: 0,
  collectedAmount: 0,
  totalTrend: 0,
  overdueRate: 0,
  periodTrend: 0,
  collectionRate: 0
})

// 表单验证规则
const receivableRules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  //invoiceNo: [{ required: true, message: '请输入发票号码', trigger: 'blur' }],
  totalAmount: [{ required: true, message: '请输入应收金额', trigger: 'blur' }],
  invoiceDate: [{ required: true, message: '请选择开票日期', trigger: 'change' }],
  dueDate: [{ required: true, message: '请选择到期日期', trigger: 'change' }]
}

const receiptRules = {
  receivableId: [{ required: true, message: '请选择应收单', trigger: 'change' }],
  paymentAmount: [{ required: true, message: '请输入收款金额', trigger: 'blur' }],
  paymentDate: [{ required: true, message: '请选择收款日期', trigger: 'change' }],
  paymentMethod: [{ required: true, message: '请选择收款方式', trigger: 'change' }],
  // 
}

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

// 获取逾期标签类型
const getOverdueTagType = (rate) => {
  if (rate > 0.5) return 'danger'
  if (rate > 0.3) return 'warning'
  return 'success'
}

// 获取信用使用率颜色
const getCreditUsageColor = (rate) => {
  if (rate > 80) return '#f56c6c'
  if (rate > 60) return '#e6a23c'
  return '#67c23a'
}



// 获取状态标签类型
const getStatusTagType = (status) => {
  const types = {
    'unpaid': 'warning',
    'partial': 'info',
    'paid': 'success',
    'overdue': 'danger',
    'returned':'danger',
    'exched':'danger'
  }
  return types[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const texts = {
    'unpaid': '未收款',
    'partial': '部分收款',
    'paid': '已收款',
    'overdue': '已逾期',
    'returned': '已退货',
    'exched': '已换货'
  }
  return texts[status] || '未知'
}

// 加载汇总数据
const loadSummaryData = async () => {
  try {
    const response = await receivablesApi.getDashboardSummary()
    Object.assign(summary, response.data.data)
  } catch (error) {
    console.error('加载汇总数据失败:', error)
    ElMessage.error('加载汇总数据失败')
  }
}

// 加载应收账款列表
const loadReceivables = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    
    const response = await receivablesApi.getReceivablesList(params)
    receivablesList.value = response.data.data.list
    pagination.total = response.data.data.total
  } catch (error) {
    console.error('加载应收账款列表失败:', error)
    ElMessage.error('加载应收账款列表失败')
  } finally {
    loading.value = false
  }
}

// 加载客户列表
const loadCustomers = async () => {
  try {
    const response = await baseDataApi.getCustomersList();
    customerList.value = response.data.list;
  } catch (error) {
    console.error('加载客户列表失败:', error)
  }
}

// 加载未收款应收列表
const loadUnpaidReceivables = async () => {
  try {
    const response = await receivablesApi.getUnpaidReceivables()
    unpaidReceivables.value = response.data
  } catch (error) {
    console.error('加载未收款应收列表失败:', error)
  }
}



// 显示新增弹窗
const showAddDialog = () => {
  isEdit.value = false
  addDialogVisible.value = true
}

// 显示收款弹窗
const showReceiptDialog = () => {
  receiptDialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  Object.assign(receivableForm, {
    customerId: '',
    invoiceNo: '',
    summaryName: '',
    totalAmount: 0,
    invoiceDate: '',
    dueDate: '',
    remark: ''
  })
}

// 重置收款表单
const resetReceiptForm = () => {
  Object.assign(receiptForm, {
    receivableId: '',
    paymentAmount: 0,
    paymentDate: new Date(),
    paymentMethod: 'bank_transfer',
    paymentAccount: '',
    accountName: '',
    bankName: '',
    remark: ''
  })
  currentReceivableRemaining.value = 0
}

// 客户选择变化
const onCustomerChange = (customerId) => {
  const customer = customerList.value.find(c => c.id === customerId)
  if (customer) {
    receivableForm.customerName = customer.name
  }
}

// 应收选择变化
const onReceivableChange = (receivableId) => {
  const receivable = unpaidReceivables.value.find(r => r.id === receivableId)
  if (receivable) {
    currentReceivableRemaining.value = receivable.remainingAmount
    receiptForm.receivableNo = receivable.receivableNo
  }
}

// 保存应收账款
const saveReceivable = async () => {
  if(!receivableForm.customerId){
    ElMessage.error('请选择客户')
    return;
  }
  
  try {
    await receivableFormRef.value.validate()
    if(parseFloat(receivableForm.totalAmount) <= 0){
      ElMessage.error('请输入正确的金额')
      return;
    }
    saving.value = true
    receivableForm.invoiceDate=formatDate(receivableForm.invoiceDate);
    receivableForm.dueDate=formatDate(receivableForm.dueDate);
    if (isEdit.value) {
      await receivablesApi.updateReceivable(currentEditId.value, receivableForm)
      ElMessage.success('更新成功')
    } else {
      await receivablesApi.createReceivable(receivableForm)
      ElMessage.success('新增成功')
    }
    
    addDialogVisible.value = false
    loadReceivables()
    loadSummaryData()
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

// 编辑应收账款
const editReceivable = (row) => {
  isEdit.value = true
  currentEditId.value = row.id
  Object.assign(receivableForm, {
    receivable_no: row.receivable_no,
    sales_order_id: row.sales_order_id,
    sales_order_no: row.order_no,
    order_no: row.order_no,
    customerId: row.customer_id,
    customerName: row.customer_name,
    invoiceNo: row.invoice_no,
    summaryName: row.summary_name || '',
    totalAmount: row.total_amount,
    invoiceDate: row.invoice_date,
    dueDate: row.due_date,
    remark: row.remark || ''
  })
  addDialogVisible.value = true
}

// 查看详情
const viewDetail = (row) => {
  currentReceivableId.value = row.id
  loadReceivableDetail()
}

// 加载应收账款详情
const loadReceivableDetail = async () => {
  const id = currentReceivableId.value
  if (!id) {
    ElMessage.error('缺少应收账款ID')
    return
  }

  detailLoading.value = true
  try {
    const response = await receivablesApi.getReceivableWithPayments(id)
    if (response.data.success) {
      currentReceivable.value = response.data.data
      detailDialogVisible.value = true
    } else {
      ElMessage.error(response.error || '加载详情失败')
    }
  } catch (error) {
    console.error('加载详情失败:', error)
    ElMessage.error('加载详情失败')
  } finally {
    detailLoading.value = false
  }
}

// 关闭详情弹窗
const handleDetailClose = () => {
  detailDialogVisible.value = false
  detailEditing.value = false
  currentReceivable.value = {}
}

// 显示详情编辑
const showDetailEdit = () => {
  detailEditing.value = true
  Object.assign(detailEditForm, {
    receivable_no: currentReceivable.value.receivable_no,
    customerId: currentReceivable.value.customer_id,
    customerName: currentReceivable.value.customer_name,
    invoiceNo: currentReceivable.value.invoice_no,
    summaryName: currentReceivable.value.summary_name || '',
    totalAmount: parseFloat(currentReceivable.value.total_amount),
    invoiceDate: currentReceivable.value.invoice_date,
    dueDate: currentReceivable.value.due_date,
    remark: currentReceivable.value.remark || ''
  })
}

// 详情客户选择变化
const onDetailCustomerChange = (customerId) => {
  const customer = customerList.value.find(c => c.id === customerId)
  if (customer) {
    detailEditForm.customerName = customer.name
  }
}

// 保存详情编辑
const saveDetailEdit = async () => {
  try {
    await detailEditFormRef.value.validate()
    saving.value = true
    
    const response = await receivablesApi.updateReceivableDetail(currentReceivableId.value, detailEditForm)
    if (response.success) {
      ElMessage.success('更新成功')
      detailEditing.value = false
      await loadReceivableDetail()
      loadReceivables()
    } else {
      ElMessage.error(response.error || '更新失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

// 取消详情编辑
const cancelDetailEdit = () => {
  detailEditing.value = false
}

// 打印处理
const handlePrint = () => {
  printDialogVisible.value = true
}

// 执行打印
const executePrint = () => {
  const printContent = printPreviewRef.value
  if (!printContent) {
    ElMessage.error('打印内容为空')
    return
  }
  
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <html>
      <head>
        <title>应收账款详情打印</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h2 { text-align: center; margin-bottom: 20px; }
          .print-info { text-align: center; margin-bottom: 30px; color: #666; }
          .payments-title { margin: 30px 0 15px 0; font-size: 18px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f5f5f5; font-weight: bold; }
          .text-right { text-align: right; }
        </style>
      </head>
      <body>
        ${printContent.innerHTML}
      </body>
    </html>
  `)
  printWindow.document.close()
  printWindow.print()
  printWindow.close()
  
  printDialogVisible.value = false
  ElMessage.success('打印任务已发送')
}

// 导出详情
const exportDetail = async () => {
  try {
    const response = await receivablesApi.exportReceivablesWithDetails({
      id: currentReceivable.value.id
    })
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `应收账款详情_${currentReceivable.value.receivable_no}_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// 记录收款
const recordPayment = (row) => {
  receiptForm.receivableId = row.id
  receiptForm.receivableNo = row.receivable_no
  receiptForm.paymentAmount = parseFloat(row.total_amount)-parseFloat(row.paid_amount);
  currentReceivableRemaining.value = receiptForm.paymentAmount;
  receiptDialogVisible.value = true
}

// 保存收款
const saveReceipt = async () => {
  try {
    await receiptFormRef.value.validate()
    saving.value = true
    receiptForm.paymentDate=formatDate(receiptForm.paymentDate);
    await receivablesApi.recordPayment(receiptForm)
    ElMessage.success('收款记录成功')
    
    receiptDialogVisible.value = false
    loadReceivables()
    //loadUnpaidReceivables()
    loadSummaryData()
  } catch (error) {
    console.error('收款记录失败:', error)
    ElMessage.error('收款记录失败')
  } finally {
    saving.value = false
  }
}

// 删除应收账款
const deleteReceivable = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除应收单 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await receivablesApi.deleteReceivable(row.id)
    ElMessage.success('删除成功')
    loadReceivables()
    loadSummaryData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 导出应收账款
const exportReceivables = async (type = 'simple') => {
  exporting.value = true
  try {
    const params = { ...searchForm }
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    
    let response
    if (type === 'detailed') {
      response = await receivablesApi.exportReceivablesWithDetails(params)
    } else {
      response = await receivablesApi.exportReceivables(params)
    }
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `应收账款${type === 'detailed' ? '_详细' : ''}_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

// 处理导出命令
const handleExportCommand = (command) => {
  exportReceivables(command)
}



// 页面加载
onMounted(async () => {
  await Promise.all([
    loadSummaryData(),
    loadReceivables(),
    loadCustomers()
  ])
})
</script>

<style scoped>
.receivables-dashboard {
  padding: 20px;
  background: #f5f7fa;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.header-left h2 {
  margin: 0 0 8px 0;
  color: #303133;
}

.header-right {
  display: flex;
  gap: 12px;
}

.metrics-container {
  margin-bottom: 20px;
}

.metric-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: transform 0.2s;
}

.metric-card:hover {
  transform: translateY(-2px);
}

.metric-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: 12px;
}

.total-receivable .metric-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.overdue-amount .metric-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.current-period .metric-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.collected-amount .metric-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: white;
}

.metric-content {
  flex: 1;
}

.metric-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.metric-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 4px;
}

.metric-trend {
  font-size: 12px;
}

.metric-trend.positive {
  color: #67c23a;
}

.metric-trend.negative {
  color: #f56c6c;
}

.main-content {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.text-danger {
  color: #f56c6c;
}

.dialog-footer {
  text-align: right;
}

.receivable-detail-dialog :deep(.el-dialog__body) {
  padding: 20px;
  max-height: 70vh;
  overflow-y: auto;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card,
.payments-card {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  color: #303133;
}

.payment-stats {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #606266;
}

.stat-item {
  padding: 4px 8px;
  background: #f5f7fa;
  border-radius: 4px;
}

.remaining-amount {
  font-weight: bold;
  color: #67c23a;
}

.remaining-amount.overdue {
  color: #f56c6c;
}

.overdue-days {
  color: #f56c6c;
  font-weight: bold;
}

.edit-actions {
  margin-top: 20px;
  text-align: center;
}

.print-preview {
  padding: 20px;
}

.print-header {
  text-align: center;
  margin-bottom: 30px;
}

.print-header h2 {
  margin: 0 0 10px 0;
  color: #303133;
}

.print-info {
  display: flex;
  justify-content: space-between;
  color: #606266;
  font-size: 14px;
}

.payments-title {
  margin: 30px 0 15px 0;
  font-size: 18px;
  color: #303133;
}
</style>