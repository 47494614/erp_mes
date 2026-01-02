<template>
  <div class="payments-container">
    <!-- 统计卡片区域 -->
    <div class="stats-cards">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-card class="stat-card yesterday">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Calendar /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatCurrency(stats.yesterdayPayments) }}</div>
                <div class="stat-label">昨日付款</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card class="stat-card today">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatCurrency(stats.todayPayments) }}</div>
                <div class="stat-label">今日付款</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card class="stat-card this-month">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Coin /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatCurrency(stats.thisMonthPayments) }}</div>
                <div class="stat-label">本月付款</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card class="stat-card last-month">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><ArrowDown /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatCurrency(stats.lastMonthPayments) }}</div>
                <div class="stat-label">上月付款</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card class="stat-card pending">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Warning /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatCurrency(stats.totalPending) }}</div>
                <div class="stat-label">累计待付款</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card class="stat-card total">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><SuccessFilled /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatCurrency(stats.totalPayments) }}</div>
                <div class="stat-label">累计已付款</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 图表区域 -->
    <div class="charts-section">
      <el-row :gutter="20">
        <!-- 各账户付款图表 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <h3>各账户付款统计</h3>
                <el-select v-model="accountChartPeriod" @change="loadAccountChartData" size="small">
                  <el-option label="本月" value="thisMonth"></el-option>
                  <el-option label="上月" value="lastMonth"></el-option>
                  <el-option label="本季度" value="thisQuarter"></el-option>
                  <el-option label="本年" value="thisYear"></el-option>
                </el-select>
              </div>
            </template>
            <div ref="accountChartRef" class="chart-container" style="height: 200px;"></div>
          </el-card>
        </el-col>
        
        <!-- 季度付款图表 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <h3>季度付款趋势</h3>
                <el-select v-model="quarterChartYear" @change="loadQuarterChartData" size="small">
                  <el-option 
                    v-for="year in availableYears" 
                    :key="year" 
                    :label="year + '年'" 
                    :value="year"
                  ></el-option>
                </el-select>
              </div>
            </template>
            <div ref="quarterChartRef" class="chart-container" style="height: 200px;"></div>
          </el-card>
        </el-col>
        
        <!-- 全年付款金额图表 -->
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <div class="chart-header">
                <h3>全年付款金额趋势</h3>
                <el-select v-model="yearChartYear" @change="loadYearChartData" size="small">
                  <el-option 
                    v-for="year in availableYears" 
                    :key="year" 
                    :label="year + '年'" 
                    :value="year"
                  ></el-option>
                </el-select>
              </div>
            </template>
            <div ref="yearChartRef" class="chart-container" style="height: 125px;"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 操作区域 -->
    <div class="page-header">
      <h2>应付账款管理</h2>
      <div class="header-actions">
        <el-button  v-permission="'finance:ap:invoices:add'" type="primary" @click="showAddDialog">
          <el-icon><Plus /></el-icon>
          新增应付账款
        </el-button>
        <el-dropdown @command="handleExportCommand" trigger="click">
          <el-button :loading="exporting">
            <el-icon><Download /></el-icon>
            导出数据
            <el-icon class="el-icon--right"><arrow-down /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="simple">简单导出</el-dropdown-item>
              <el-dropdown-item command="detailed">详细导出(含付款明细)</el-dropdown-item>
              
              <el-dropdown-item divided command="stats">导出统计数据</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    
    <!-- Tab页面区域 -->
    <el-card class="data-card">
      <el-tabs v-model="activeTab" type="border-card" @tab-change="handleTabChange">
        <!-- 应付账款管理 Tab -->
        <el-tab-pane label="应付账款" name="payable">
          <template #label>
            <span>
              <el-icon><Money /></el-icon>
              应付账款
            </span>
          </template>
          
          <!-- 搜索区域 -->
          <div class="tab-search-area">
            <el-form :inline="true" :model="searchForm" class="search-form">
              <div class="search-form-container">
                <div class="search-form-inputs">
                  <el-form-item label="单据编号">
                    <el-input v-model="searchForm.paymentNumber" placeholder="输入单据编号" clearable size="default"></el-input>
                  </el-form-item>
                  <el-form-item label="供应商">
                    <el-input v-model="searchForm.supplierName" placeholder="输入供应商名称" clearable size="default"></el-input>
                  </el-form-item>
                  
                </div>
                <div class="search-form-buttons">
                  <el-form-item>
                    <el-button type="primary" @click="searchPayments">查询</el-button>
                    <el-button @click="resetSearch">重置</el-button>
                  </el-form-item>
                </div>
              </div>
            </el-form>
          </div>
          
          <!-- 应付账款表格 -->
          <el-table
            :data="paymentList"
            style="width: 100%"
            border
            v-loading="loading"
          >
          <el-table-column type="index" label="序号" width="60"/>
            <el-table-column prop="paymentNumber" label="单据编号" width="180"></el-table-column>
            <el-table-column prop="supplierName" label="供应商" width="160"></el-table-column>
            <el-table-column prop="dueDate" label="到期日期" width="100"></el-table-column>
            <el-table-column prop="amount" label="金额" width="120" >
              <template #default="scope">
                {{ formatCurrency(scope.row.amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="pre_pay_amount" label="预付金额" width="120" >
              <template #default="scope">
                {{ formatCurrency(scope.row.pre_pay_amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="paid_amount" label="已付金额" width="120" >
              <template #default="scope">
                {{ formatCurrency(scope.row.paid_amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="" label="剩余尾款" width="120" >
              <template #default="scope">
                {{ formatCurrency(scope.row.amount-scope.row.paid_amount-scope.row.pre_pay_amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="purchase_orders_no" label="采购单号" width="160">
              <template #default="scope">
                {{ getPaymentMethodText(scope.row.purchase_orders_no) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="90">
              <template #default="scope">
                <el-tag :type="getPaymentStatusTagType(scope.row.status)" size="small">
                      {{ getPaymentStatusText(scope.row.status) }}
                    </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="notes" label="备注" min-width="120" show-overflow-tooltip></el-table-column>
                <el-table-column label="操作" width="200" fixed="right">
                  <template #default="scope">
                    <div class="operation-buttons">
                      <el-tooltip content="详情" placement="top">
                        <el-button type="primary" size="small" circle @click="viewDetail(scope.row)" :icon="View"></el-button>
                      </el-tooltip>
                      <el-tooltip v-if="hasPermission('finance:ap:invoices:edit')" content="编辑" placement="top">
                        <el-button type="primary" size="small" circle @click="handleEdit(scope.row)" :icon="Edit"></el-button>
                      </el-tooltip>
                      <el-tooltip v-if="hasPermission('finance:ap:invoices:edit')" content="付款" placement="top">
                        <el-button  type="success" size="small" circle @click="recordPayment(scope.row)" :icon="Money" v-if="scope.row.status != '2'"></el-button>
                      </el-tooltip>
                      <el-tooltip v-if="hasPermission('finance:ap:invoices:delete')" content="删除" placement="top">
                        <el-button  type="danger" size="small" circle @click="handleDelete(scope.row)" :icon="Delete"></el-button>
                      </el-tooltip>
                      <el-tooltip content="打印" placement="top">
                        <el-button type="info" size="small" circle @click="handlePrint(scope.row)" :icon="Printer"></el-button>
                      </el-tooltip>
                    </div>
                  </template>
                </el-table-column>
          </el-table>
          
          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              background
              layout="total, sizes, prev, pager, next, jumper"
              :total="total"
              :page-size="pageSize"
              :current-page="currentPage"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            >
            </el-pagination>
          </div>
        </el-tab-pane>
        
        <!-- 付款明细查询 Tab -->
        <el-tab-pane label="付款记录" name="paymentRecords">
          <template #label>
            <span>
              <el-icon><Search /></el-icon>
              付款记录
            </span>
          </template>
          
          <!-- 搜索区域 -->
          <div class="tab-search-area">
            <div class="search-header">
              <div class="header-actions">
                <el-button type="primary" size="small" @click="searchPaymentRecords" :loading="recordsLoading">
                  <el-icon><Search /></el-icon>
                  查询
                </el-button>
                <el-button size="small" @click="resetRecordSearch">
                  <el-icon><RefreshRight /></el-icon>
                  重置
                </el-button>
                <el-button size="small" @click="exportPaymentRecords" :loading="exportingRecords">
                  <el-icon><Download /></el-icon>
                  导出
                </el-button>
              </div>
            </div>
            
            <el-form  :model="recordSearchForm" class="search-form">
              <el-row :gutter="16" align="middle">
                <el-col :xl="4" :lg="6" :md="8" :sm="12">
                  <el-form-item label="应付单号">
                    <el-input v-model="recordSearchForm.paymentNumber" placeholder="输入应付单号" clearable />
                  </el-form-item>
                </el-col>
                <el-col :xl="4" :lg="6" :md="8" :sm="12">
                  <el-form-item label="供应商">
                    <el-input v-model="recordSearchForm.supplierName" placeholder="输入供应商名称" clearable />
                  </el-form-item>
                </el-col>
                <el-col :xl="4" :lg="6" :md="8" :sm="12">
                  <el-form-item label="付款日期">
                    <el-date-picker
                      v-model="recordSearchForm.dateRange"
                      type="daterange"
                      range-separator="至"
                      start-placeholder="开始日期"
                      end-placeholder="结束日期"
                      format="YYYY-MM-DD"
                      value-format="YYYY-MM-DD"
                      style="width: 100%"
                    />
                  </el-form-item>
                </el-col>
                <el-col :xl="4" :lg="6" :md="8" :sm="12">
                  <el-form-item label="付款方式">
                    <el-select style="width: 120px" v-model="recordSearchForm.paymentMethod" placeholder="选择付款方式" clearable>
                      <el-option label="现金" value="cash" />
                      <el-option label="银行转账" value="bank_transfer" />
                      <el-option label="支票" value="check" />
                      <el-option label="其他" value="other" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>
          
         
          
          <!-- 付款明细表格 -->
          <el-table :data="paymentRecordsList" v-loading="recordsLoading" border >
            <el-table-column type="index" label="序号" width="60"/>
            <el-table-column prop="payment_date" label="付款日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.payment_date) }}
              </template>
            </el-table-column>
            <el-table-column prop="payment_number" label="应付单号" width="140" />
            <el-table-column prop="supplier_name" label="供应商名称" width="150" />
            <el-table-column prop="total_amount" label="订单金额" align="right" width="120">
              <template #default="{ row }">
                <span class="amount-text">{{ formatCurrency(row.total_amount) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="payment_amount" label="付款金额" align="right" width="120">
              <template #default="{ row }">
                <span class="amount-text">{{ formatCurrency(row.payment_amount) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="balance_amount" label="到期尾款" align="right" width="120">
              <template #default="{ row }">
                <span class="amount-text">{{ formatCurrency(row.balance_amount) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="payment_method_text" label="付款方式" width="100">
              <template #default="{ row }">
                <el-tag :type="getPaymentMethodTagType(row.payment_method)" size="small">
                  {{ row.payment_method_text || getPaymentMethodText(row.payment_method) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="payment_account" label="付款账号" width="140" show-overflow-tooltip />
            <el-table-column prop="account_name" label="账户名称" width="120" show-overflow-tooltip />
            <el-table-column prop="bank_name" label="开户银行" width="140" show-overflow-tooltip />
            <el-table-column prop="payer_name" label="付款人" width="80"/>
            <el-table-column prop="created_at" label="操作时间" width="160">
              <template #default="{ row }">
                {{ formatDateTime(row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="viewPaymentRecordDetail(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页 -->
          <div class="pagination-container" v-if="paymentRecordsTotal > 0">
            <el-pagination
              v-model:current-page="paymentRecordsPage"
              v-model:page-size="paymentRecordsPageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="paymentRecordsTotal"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handlePaymentRecordsSizeChange"
              @current-change="handlePaymentRecordsCurrentChange"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 添加/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="paymentForm" :rules="paymentRules" ref="paymentFormRef" label-width="100px">
        <el-form-item label="单据编号" prop="paymentNumber">
          <el-input :disabled="paymentForm.id!=null " v-model="paymentForm.paymentNumber" placeholder="请输入单据编号"></el-input>
        </el-form-item>
        <el-form-item label="采购订单" prop="purchase_orders_no">
          <el-input placeholder="选择订单" readonly v-model="paymentForm.purchase_orders_no" @click="openChoiceOrdersDlg()" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceOrdersDlg()">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
        </el-form-item>
        <el-form-item label="供应商" prop="supplierName">
          
          <el-select 
            v-model="paymentForm.supplier_id" 
            placeholder="请选择供应商" 
            clearable 
            filterable
          >
            <el-option 
              v-for="item in suppliers" 
              :key="item.id" 
              :label="item.name" 
              :value="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="到期日期" prop="dueDate">
          <el-date-picker
            v-model="paymentForm.dueDate"
            type="date"
            placeholder="选择到期日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="付款金额" prop="amount">
          <el-input-number v-model="paymentForm.amount" :precision="2" :min="0"  style="width: 100%"></el-input-number>
        </el-form-item>
        
        <el-form-item label="预付金额" prop="pre_pay_amount">
          <el-input-number v-model="paymentForm.pre_pay_amount" :precision="2" :min="0" :max="paymentForm.amount" style="width: 100%"></el-input-number>
        </el-form-item>
        
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="paymentForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          ></el-input>
        </el-form-item>
        
        
       
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="savePayment" :loading="saveLoading">确认</el-button>
        </span>
      </template>
    </el-dialog>
    <PurchaseOrdersChoiceDlg ref="purchaseOrdersChoiceDlg" ></PurchaseOrdersChoiceDlg>

    <!-- 应付账款详情弹窗 -->
    <el-dialog 
      v-model="detailDialogVisible" 
      title="应付账款详情" 
      width="80%" 
      :before-close="handleDetailClose"
      class="payable-detail-dialog"
    >
      <div class="detail-content" id="print-content" v-loading="detailLoading">
        <!-- 基本信息 -->
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <h3>基本信息</h3>
              <div class="edit-actions" v-if="!detailEditing">
                <el-button type="primary" @click="showDetailEdit">编辑</el-button>
              </div>
            </div>
          </template>
          
          <div v-if="!detailEditing" class="info-display">
            <el-descriptions :column="3" border>
              <el-descriptions-item label="单据编号">{{ currentPayable.paymentNumber }}</el-descriptions-item>
              <el-descriptions-item label="供应商名称">{{ currentPayable.supplierName }}</el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-tag :type="getPaymentStatusTagType(currentPayable.status)" size="small">
                  {{ getPaymentStatusText(currentPayable.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="采购订单号">{{ currentPayable.purchase_orders_no || '-' }}</el-descriptions-item>
              <el-descriptions-item label="应付金额">{{ formatCurrency(currentPayable.amount) }}</el-descriptions-item>
              <el-descriptions-item label="预付金额">{{ formatCurrency(currentPayable.pre_pay_amount) }}</el-descriptions-item>
              <el-descriptions-item label="应付余额">
                <span class="remaining-amount" :class="{ 'overdue': currentPayable.remaining_amount > 0 }">
                  {{ formatCurrency(currentPayable.remaining_amount) }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="到期日期">{{ formatDate(currentPayable.dueDate) }}</el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ formatDateTime(currentPayable.createdAt) }}</el-descriptions-item>
              <el-descriptions-item label="逾期天数" v-if="currentPayable.overdue_days > 0">
                <span class="overdue-days">{{ currentPayable.overdue_days }}天</span>
              </el-descriptions-item>
              <el-descriptions-item label="备注" :span="2">{{ currentPayable.notes || '-' }}</el-descriptions-item>
            </el-descriptions>
          </div>

          <!-- 编辑表单 -->
          <div v-else class="info-edit">
            <el-form ref="detailEditFormRef" :model="detailEditForm" :rules="detailEditRules" label-width="120px">
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="单据编号" prop="paymentNumber">
                    <el-input v-model="detailEditForm.paymentNumber" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="供应商名称" prop="supplierName">
                    <el-select v-model="detailEditForm.supplier_id" placeholder="请选择供应商" style="width: 100%" @change="onDetailSupplierChange">
                      <el-option
                        v-for="supplier in suppliers"
                        :key="supplier.id"
                        :label="supplier.name"
                        :value="supplier.id"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="采购订单" prop="purchase_orders_no">
                    <el-input v-model="detailEditForm.purchase_orders_no" readonly @click="openChoiceOrdersDlg()" clearable>
                      <template #suffix>
                        <el-button circle @click="openChoiceOrdersDlg()">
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
                <el-col :span="8">
                  <el-form-item label="应付金额" prop="amount">
                    <el-input-number v-model="detailEditForm.amount" :precision="2" :min="0" style="width: 100%" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="预付金额" prop="pre_pay_amount">
                    <el-input-number v-model="detailEditForm.pre_pay_amount" :precision="2" :min="0" :max="detailEditForm.amount" style="width: 100%" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="付款日期" prop="paymentDate">
                    <el-date-picker v-model="detailEditForm.paymentDate" type="date" style="width: 100%" />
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
                  <el-form-item label="备注" prop="notes">
                    <el-input v-model="detailEditForm.notes" type="textarea" :rows="2" />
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

        <!-- 付款明细 -->
        <el-card class="payments-card">
          <template #header>
            <div class="card-header">
              <h3>付款明细</h3>
              <div class="payment-stats">
                <span class="stat-item">付款次数: {{ currentPayable.paymentStats?.totalPayments || 0 }}</span>
                <span class="stat-item">总付款额: {{ formatCurrency(currentPayable.paymentStats?.totalAmount || 0) }}</span>
                <span class="stat-item" v-if="currentPayable.paymentStats?.lastPaymentDate">
                  最后付款: {{ formatDate(currentPayable.paymentStats.lastPaymentDate) }}
                </span>
              </div>
            </div>
          </template>
          
          <el-table :data="currentPayable.payments" stripe>
            <el-table-column prop="payment_amount" label="付款金额" align="right" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.payment_amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="payment_date" label="付款日期" width="120" >
              <template #default="{ row }">
                {{ formatDate(row.payment_date) }}
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="操作时间" width="160" >
              <template #default="{ row }">
                {{ formatDateTime(row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column prop="payment_method_text" label="付款方式" width="100" />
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
          <el-button type="success" @click="handlePrint(currentPayable)">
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

    <!-- 付款录入弹窗 -->
    <el-dialog 
      v-model="paymentDialogVisible" 
      title="付款录入" 
      width="600px"
      @close="resetPaymentForm"
    >
      <el-form 
        ref="paymentFormRef" 
        :model="paymentRecordForm" 
        :rules="paymentRecordRules" 
        label-width="100px"
      >
        <el-form-item label="应付单号" prop="paymentNumber">
          <el-input disabled v-model="paymentRecordForm.paymentNumber" placeholder="" />
        </el-form-item>
        <el-form-item label="付款金额" prop="paymentAmount">
          <el-input-number
            v-model="paymentRecordForm.paymentAmount"
            :precision="2"
            :min="0"
            :max="currentPayableRemaining"
            style="width: 100%"
            placeholder="请输入付款金额"
          />
        </el-form-item>
        <el-form-item label="付款日期" prop="paymentDate">
          <el-date-picker
            v-model="paymentRecordForm.paymentDate"
            type="date"
            placeholder="请选择付款日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="付款方式" prop="paymentMethod">
          <el-select v-model="paymentRecordForm.paymentMethod" placeholder="请选择付款方式" style="width: 100%">
            <el-option label="现金" value="cash" />
            <el-option label="银行转账" value="bank_transfer" />
            <el-option label="支票" value="check" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="付款人" prop="paymentAccount">
          
          <el-input readonly placeholder="请选择付款人" v-model="paymentRecordForm.payer_name" @click="openChoiceStaffDlg()" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg()">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
        </el-form-item>
        <el-form-item label="付款账号" prop="paymentAccount">
          <el-input v-model="paymentRecordForm.paymentAccount" placeholder="请输入付款账号" />
        </el-form-item>
        <el-form-item label="账户名称" prop="accountName">
          <el-input v-model="paymentRecordForm.accountName" placeholder="请输入账户名称" />
        </el-form-item>
        <el-form-item label="开户银行" prop="bankName">
          <el-input v-model="paymentRecordForm.bankName" placeholder="请输入开户银行" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="paymentRecordForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="paymentDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="savePaymentRecord" :loading="saving">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 打印预览弹窗 -->
    <el-dialog v-model="printDialogVisible" title="打印预览" width="80%" append-to-body>
      <div class="print-preview" ref="printPreviewRef">
        <div class="print-header">
          <h2>应付账款详情单</h2>
          <div class="print-info">
            <span>打印时间: {{ new Date().toLocaleString() }}</span>
            <span>单据编号: {{ currentPayable.paymentNumber }}</span>
          </div>
        </div>
        
        <el-descriptions :column="2" border>
          <el-descriptions-item label="单据编号">{{ currentPayable.paymentNumber }}</el-descriptions-item>
          <el-descriptions-item label="供应商名称">{{ currentPayable.supplierName }}</el-descriptions-item>
          <el-descriptions-item label="采购订单号">{{ currentPayable.purchase_orders_no || '-' }}</el-descriptions-item>
          <el-descriptions-item label="应付金额">{{ formatCurrency(currentPayable.amount) }}</el-descriptions-item>
          <el-descriptions-item label="预付金额">{{ formatCurrency(currentPayable.pre_pay_amount) }}</el-descriptions-item>
          <el-descriptions-item label="应付余额">{{ formatCurrency(currentPayable.remaining_amount) }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ getPaymentStatusText(currentPayable.status) }}</el-descriptions-item>
          <el-descriptions-item label="付款日期">{{ formatDate(currentPayable.paymentDate) }}</el-descriptions-item>
          <el-descriptions-item label="到期日期">{{ formatDate(currentPayable.dueDate) }}</el-descriptions-item>
        </el-descriptions>

        <h3 class="payments-title">付款明细</h3>
        <el-table :data="currentPayable.payments" border>
          <el-table-column prop="payment_amount" label="付款金额" align="right">
            <template #default="{ row }">
              {{ formatCurrency(row.payment_amount) }}
            </template>
          </el-table-column>
          <el-table-column prop="payment_date" label="付款日期" >
            <template #default="{ row }">
              {{ formatDate(row.payment_date) }}
            </template>
          </el-table-column>
          <el-table-column prop="payment_method_text" label="付款方式" />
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
    <StaffChoiceDlg ref="refStaffChoiceDlg" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { MoreFilled,Edit, Delete, Printer, Plus, Money, Coin, Warning, Calendar, SuccessFilled, ArrowDown, View, Download, Search, RefreshRight } from '@element-plus/icons-vue';
import api from '@/services/api';
import * as echarts from 'echarts';
import { supplierApi } from '@/services/api';
import PurchaseOrdersChoiceDlg from '@/views/dialog/PurchaseOrdersChoiceDlg.vue'
import StaffChoiceDlg from '@/views/dialog/StaffChoiceDlg.vue';
import { usePermission } from '@/composables/usePermission';
// 使用权限管理
const { hasPermission } = usePermission();
const refStaffChoiceDlg = ref();
const suppliers = ref([]);
const purchaseOrdersChoiceDlg=ref(null);

// 详情相关响应式数据
const detailDialogVisible = ref(false);
const detailLoading = ref(false);
const detailEditing = ref(false);
const currentPayableId = ref(null);
const currentPayable = ref({});
const currentPayableRemaining = ref(0);
const detailEditFormRef = ref(null);
const printPreviewRef = ref(null);

// 付款相关响应式数据
const paymentDialogVisible = ref(false);
const printDialogVisible = ref(false);
const paymentFormRef = ref(null);
const saving=ref(false);

const choiceStaffCallback = (data) => {
  console.log(data);
  paymentRecordForm.payer_name = data.user_name;
  paymentRecordForm.payer_id = data.id;
}

const openChoiceStaffDlg = async () => {
  await refStaffChoiceDlg.value.openDlg(choiceStaffCallback,false);
}
const choiceOrdersCallback = (data) => {
  if( parseInt( data.paid_status) === 1){
     ElMessage.warning('该订单已付款，请勿重复选择！');
     return;
  }
  paymentForm.purchase_orders_id = data.id;
  paymentForm.purchase_orders_no = data.order_no;
  paymentForm.supplier_id = data.supplier_id;
  paymentForm.supplierName = data.supplier_name;
  paymentForm.amount = data.total_amount;
}
const openChoiceOrdersDlg = async () => {
  await purchaseOrdersChoiceDlg.value.openDlg(choiceOrdersCallback,false);
}
// 数据加载状态
const loading = ref(false);
const saveLoading = ref(false);
const exporting = ref(false);

// 分页相关
const total = ref(0);
const pageSize = ref(20);
const currentPage = ref(1);

// 统计数据
const stats = reactive({
  yesterdayPayments: 0,
  todayPayments: 0,
  thisMonthPayments: 0,
  lastMonthPayments: 0,
  totalPending: 0,
  totalPayments: 0
});

// 图表相关
const accountChartRef = ref(null);
const quarterChartRef = ref(null);
const yearChartRef = ref(null);
const accountChartPeriod = ref('thisMonth');
const quarterChartYear = ref(new Date().getFullYear());
const yearChartYear = ref(new Date().getFullYear());
const availableYears = ref([new Date().getFullYear() - 1, new Date().getFullYear()]);

let accountChart = null;
let quarterChart = null;
let yearChart = null;

// 表单相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增应付账款');

// Tab相关
const activeTab = ref('payable');


// 数据列表
const paymentList = ref([]);
const invoiceOptions = ref([]);
const bankAccountOptions = ref([]);

// 搜索表单
const searchForm = reactive({
  paymentNumber: '',
  supplierName: '',
  dateRange: [],
  paymentMethod: ''
});

// 付款明细查询相关数据
const recordsLoading = ref(false);
const exportingRecords = ref(false);
const paymentRecordsList = ref([]);
const paymentRecordsTotal = ref(0);
const paymentRecordsPage = ref(1);
const paymentRecordsPageSize = ref(20);
const paymentRecordsStats = reactive({
  totalAmount: 0,
  avgAmount: 0,
  maxAmount: 0,
  minAmount: 0
});

// 付款明细搜索表单
const recordSearchForm = reactive({
  paymentNumber: '',
  supplierName: '',
  dateRange: [],
  paymentMethod: ''
});

// 付款表单
const paymentForm = reactive({
  id: null,
  paymentNumber: '',
  purchase_orders_id: null,
  purchase_orders_no:"",
  invoiceNumber: '',
  supplier_id: null,
  supplierName: '',
  invoiceAmount: '',
  paidAmount: '',
  balance: '',
  balanceValue: 0,
  pre_pay_amount:0,
  dueDate: new Date().toISOString().slice(0, 10),
  paymentDate: new Date().toISOString().slice(0, 10),
  amount: 0,
  paymentMethod: 'bank_transfer',
  notes: '',
  createLedgerEntry: false,
  bankAccountId: null,
  referenceNumber: ''
});

// 表单验证规则
const paymentRules = {
  paymentNumber: [
    { required: true, message: '请输入单据编号', trigger: 'blur' }
  ],
  purchase_orders_no: [
    { required: true, message: '请选择采购订单', trigger: 'change' }
  ],
  paymentDate: [
    { required: true, message: '请选择付款日期', trigger: 'change' }
  ],
  amount: [
    { required: true, message: '请输入付款金额', trigger: 'blur' }
  ],
  paymentMethod: [
    { required: true, message: '请选择付款方式', trigger: 'change' }
  ]
};

// 详情编辑表单
const detailEditForm = reactive({
  paymentNumber: '',
  supplier_id: null,
  supplierName: '',
  purchase_orders_no: '',
  amount: 0,
  pre_pay_amount: 0,
  paymentDate: '',
  dueDate: '',
  notes: ''
});

// 付款记录表单
const paymentRecordForm = reactive({
  paymentNumber: '',
  payableId: '',
  paymentAmount: 0,
  paymentDate: new Date(),
  paymentMethod: 'bank_transfer',
  paymentAccount: '',
  payer_name: '',
  payer_id: '',
  accountName: '',
  bankName: '',
  remark: ''
});

// 详情编辑验证规则
const detailEditRules = {
  supplierName: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  amount: [{ required: true, message: '请输入应付金额', trigger: 'blur' }],
  paymentDate: [{ required: true, message: '请选择付款日期', trigger: 'change' }],
  dueDate: [{ required: true, message: '请选择到期日期', trigger: 'change' }]
};

// 付款记录验证规则
const paymentRecordRules = {
  paymentAmount: [{ required: true, message: '请输入付款金额', trigger: 'blur' }],
  paymentDate: [{ required: true, message: '请选择付款日期', trigger: 'change' }],
  paymentMethod: [{ required: true, message: '请选择付款方式', trigger: 'change' }],
  payer_name: [{ required: true, message: '请选择付款人', trigger: 'change' }]
};
// 加载供应商列表
const loadSuppliers = async () => {
  try {
    const res = await supplierApi.getSuppliersList();
   
    // 处理不同格式的响应数据
    if (res.data && Array.isArray(res.data)) {
      suppliers.value = res.data;
    } else if (res.data && res.data.data && Array.isArray(res.data.data)) {
      suppliers.value = res.data.data;
    } else if (res.data && res.data.list && Array.isArray(res.data.list)) {
      suppliers.value = res.data.list;
    } else if (res.data && res.data.items && Array.isArray(res.data.items)) {
      suppliers.value = res.data.items;
    } else {
      console.error('未能识别的供应商数据格式:', res.data);
      suppliers.value = [];
    }
    
    console.log('解析后的供应商数据:', suppliers.value.length, '条记录');
    
    if (suppliers.value.length === 0) {
      ElMessage.warning('未找到供应商数据，请先在基础数据中添加供应商');
    }
  } catch (error) {
    console.error('获取供应商列表失败:', error);
    ElMessage.error('获取供应商列表失败: ' + (error.message || '未知错误'));
    suppliers.value = [];
  }
};
// 格式化货币
const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return '¥0.00';
  return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('zh-CN');
};

// 格式化日期时间
const formatDateTime = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

// 查看详情
const viewDetail = (row) => {
  currentPayableId.value = row.id;
  loadPayableDetail();
};

// 加载应付账款详情
const loadPayableDetail = async () => {
  const id = currentPayableId.value;
  if (!id) {
    ElMessage.error('缺少应付账款ID');
    return;
  }

  detailLoading.value = true;
  try {
    const response = await api.get(`/finance/ap/payments/${id}/detail`);
    if (response.data && response.data.success) {
      currentPayable.value = response.data.data;
      // 计算剩余金额
      currentPayable.value.remaining_amount = currentPayable.value.amount - currentPayable.value.pre_pay_amount;
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(response.data?.message || '加载详情失败');
    }
  } catch (error) {
    console.error('加载详情失败:', error);
    ElMessage.error('加载详情失败');
  } finally {
    detailLoading.value = false;
  }
};

// 关闭详情弹窗
const handleDetailClose = () => {
  detailDialogVisible.value = false;
  detailEditing.value = false;
  currentPayable.value = {};
};

// 显示详情编辑
const showDetailEdit = () => {
  detailEditing.value = true;
  Object.assign(detailEditForm, {
    paymentNumber: currentPayable.value.paymentNumber,
    supplier_id: currentPayable.value.supplier_id,
    supplierName: currentPayable.value.supplierName,
    purchase_orders_no: currentPayable.value.purchase_orders_no,
    amount: parseFloat(currentPayable.value.amount),
    pre_pay_amount: parseFloat(currentPayable.value.pre_pay_amount),
    paymentDate: currentPayable.value.paymentDate,
    dueDate: currentPayable.value.dueDate,
    notes: currentPayable.value.notes || ''
  });
};

// 详情供应商选择变化
const onDetailSupplierChange = (supplierId) => {
  const supplier = suppliers.value.find(s => s.id === supplierId);
  if (supplier) {
    detailEditForm.supplierName = supplier.name;
  }
};

// 保存详情编辑
const saveDetailEdit = async () => {
  try {
    await detailEditFormRef.value.validate();
    saving.value = true;
    
    const response = await api.put(`/finance/ap/payments/${currentPayableId.value}`, detailEditForm);
    if (response.data && response.data.success) {
      ElMessage.success('更新成功');
      detailEditing.value = false;
      await loadPayableDetail();
      loadPayments();
    } else {
      ElMessage.error(response.data?.message || '更新失败');
    }
  } catch (error) {
    console.error('保存失败:', error);
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
};

// 取消详情编辑
const cancelDetailEdit = () => {
  detailEditing.value = false;
};

// 记录付款
const recordPayment = (row) => {
  paymentRecordForm.paymentNumber = row.paymentNumber;
  paymentRecordForm.payableId = row.id;
  paymentRecordForm.paymentAmount = row.amount - row.pre_pay_amount-row.paid_amount;
  currentPayableRemaining.value = paymentRecordForm.paymentAmount;
  paymentDialogVisible.value = true;
};

// 保存付款记录
const savePaymentRecord = async () => {
  if(paymentRecordForm.payer_name===''||!paymentRecordForm.payer_id){
    ElMessage.error('请选择付款人');
    return;
  }
  try {
    await paymentFormRef.value.validate();
    saving.value = true;
    paymentRecordForm.paymentDate = formatDate(paymentRecordForm.paymentDate);
    
    const response = await api.post(`/finance/ap/payments/${paymentRecordForm.payableId}/payment`, paymentRecordForm);
    if (response.data && response.data.success) {
      ElMessage.success('付款记录成功');
      paymentDialogVisible.value = false;
      loadPayments();
      if (detailDialogVisible.value) {
        loadPayableDetail();
      }
    } else {
      ElMessage.error(response.data?.message || '付款记录失败');
    }
  } catch (error) {
    console.error('付款记录失败:', error);
    ElMessage.error('付款记录失败');
  } finally {
    saving.value = false;
  }
};

// 重置付款记录表单
const resetPaymentRecordForm = () => {
  Object.assign(paymentRecordForm, {
    paymentNumber: '',
    payableId: '',
    paymentAmount: 0,
    paymentDate: new Date(),
    paymentMethod: 'bank_transfer',
    paymentAccount: '',
    accountName: '',
    bankName: '',
    remark: ''
  });
  currentPayableRemaining.value = 0;
};

// ========== Tab切换相关方法 ==========

// Tab切换处理
const handleTabChange = (tabName) => {
  activeTab.value = tabName;
  // 切换到付款明细查询tab时，自动执行一次查询
  if (tabName === 'paymentRecords') {
    // 如果还没有查询过，自动执行查询
    if (paymentRecordsList.value.length === 0) {
      searchPaymentRecords();
    }
  }
};

// ========== 付款明细查询相关方法 ==========

// 查询付款明细
const searchPaymentRecords = async () => {
  recordsLoading.value = true;
  try {
    const params = {
      page: paymentRecordsPage.value,
      limit: paymentRecordsPageSize.value,
      paymentNumber: recordSearchForm.paymentNumber,
      supplierName: recordSearchForm.supplierName,
      startDate: recordSearchForm.dateRange?.[0] || '',
      endDate: recordSearchForm.dateRange?.[1] || '',
      paymentMethod: recordSearchForm.paymentMethod
    };
    
    const response = await api.get('/finance/ap/payment-records', { params });
    
    if (response.data && response.data.success) {
      paymentRecordsList.value = response.data.data.records || [];
      paymentRecordsTotal.value = response.data.data.total || 0;
      
      // 计算统计信息
      if (paymentRecordsList.value.length > 0) {
        const amounts = paymentRecordsList.value.map(item => parseFloat(item.payment_amount) || 0);
        paymentRecordsStats.totalAmount = amounts.reduce((sum, amount) => sum + amount, 0);
        paymentRecordsStats.avgAmount = paymentRecordsStats.totalAmount / amounts.length;
        paymentRecordsStats.maxAmount = Math.max(...amounts);
        paymentRecordsStats.minAmount = Math.min(...amounts);
      } else {
        Object.assign(paymentRecordsStats, {
          totalAmount: 0,
          avgAmount: 0,
          maxAmount: 0,
          minAmount: 0
        });
      }
      
      ElMessage.success(`查询到 ${paymentRecordsList.value.length} 条付款明细记录`);
    } else {
      ElMessage.error(response.data?.message || '查询付款明细失败');
    }
  } catch (error) {
    console.error('查询付款明细失败:', error);
    ElMessage.error('查询付款明细失败: ' + (error.response?.data?.message || error.message));
  } finally {
    recordsLoading.value = false;
  }
};

// 重置付款明细查询
const resetRecordSearch = () => {
  Object.assign(recordSearchForm, {
    paymentNumber: '',
    supplierName: '',
    dateRange: [],
    paymentMethod: ''
  });
  paymentRecordsPage.value = 1;
  paymentRecordsList.value = [];
  paymentRecordsTotal.value = 0;
  Object.assign(paymentRecordsStats, {
    totalAmount: 0,
    avgAmount: 0,
    maxAmount: 0,
    minAmount: 0
  });
};

// 付款明细分页大小变化
const handlePaymentRecordsSizeChange = (size) => {
  paymentRecordsPageSize.value = size;
  paymentRecordsPage.value = 1;
  searchPaymentRecords();
};

// 付款明细页码变化
const handlePaymentRecordsCurrentChange = (page) => {
  paymentRecordsPage.value = page;
  searchPaymentRecords();
};

// 查看付款记录详情
const viewPaymentRecordDetail = (row) => {
  ElMessageBox.confirm('确认要删除该付款记录吗？。', '警告', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await api.delete(`/finance/ap/paymentsrecord/${row.id}`);
      ElMessage.success('删除成功');
      searchPaymentRecords();
    } catch (error) {
      if(error.response.data && error.response.data.message){
        if( String(error.response.data.message).indexOf('foreign key')>0){
          ElMessage.error('删除失败，有关联数据在使用中');
          return;
        }
      }
      console.error('删除应付账款失败:', error);
      ElMessage.error('删除失败');
    }
  }).catch(() => {});
};

// 导出付款明细
const exportPaymentRecords = async () => {
  if (paymentRecordsList.value.length === 0) {
    ElMessage.warning('暂无数据可导出');
    return;
  }
  
  exportingRecords.value = true;
  try {
    const params = {
      paymentNumber: recordSearchForm.paymentNumber,
      supplierName: recordSearchForm.supplierName,
      startDate: recordSearchForm.dateRange?.[0] || '',
      endDate: recordSearchForm.dateRange?.[1] || '',
      paymentMethod: recordSearchForm.paymentMethod,
      export: true
    };
    
    const response = await api.get('/finance/ap/payment-records/export', {
      params,
      responseType: 'blob'
    });
    
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `付款明细导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xlsx`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('付款明细导出成功');
  } catch (error) {
    console.error('导出付款明细失败:', error);
    // 如果服务器端导出失败，使用客户端导出作为备选
    try {
      const exportData = paymentRecordsList.value.map(item => ({
        '应付单号': item.payment_number || '',
        '供应商名称': item.supplier_name || '',
        '付款金额': item.payment_amount || 0,
        '付款日期': formatDate(item.payment_date),
        '付款方式': item.payment_method_text || getPaymentMethodText(item.payment_method),
        '付款账号': item.payment_account || '',
        '账户名称': item.account_name || '',
        '开户银行': item.bank_name || '',
        '操作时间': formatDateTime(item.created_at),
        '备注': item.remark || ''
      }));
      
      await clientSideExport(exportData, '付款明细导出');
    } catch (clientError) {
      ElMessage.error('导出付款明细失败');
    }
  } finally {
    exportingRecords.value = false;
  }
};

// 客户端导出付款明细
const clientSideExportPaymentRecords = () => {
  const exportData = paymentRecordsList.value.map(item => ({
    '应付单号': item.payment_number || '',
    '供应商名称': item.supplier_name || '',
    '付款金额': item.payment_amount || 0,
    '付款日期': formatDate(item.payment_date),
    '付款方式': item.payment_method_text || getPaymentMethodText(item.payment_method),
    '付款账号': item.payment_account || '',
    '账户名称': item.account_name || '',
    '开户银行': item.bank_name || '',
    '操作时间': formatDateTime(item.created_at),
    '备注': item.remark || ''
  }));
  
  const headers = Object.keys(exportData[0] || {});
  const csvContent = [
    headers.join(','),
    ...exportData.map(row => 
      headers.map(header => {
        const value = row[header] || '';
        return String(value).includes(',') ? `"${value}"` : value;
      }).join(',')
    )
  ].join('\n');
  
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `付款明细_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.csv`;
  link.click();
  window.URL.revokeObjectURL(url);
  
  ElMessage.success('客户端导出付款明细成功');
};



// 执行打印
const executePrint = () => {
  const printContent = printPreviewRef.value;
  if (!printContent) {
    ElMessage.error('打印内容为空');
    return;
  }
  
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>应付账款详情打印</title>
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
  `);
  printWindow.document.close();
  printWindow.print();
  printWindow.close();
  
  printDialogVisible.value = false;
  ElMessage.success('打印任务已发送');
};

// 导出详情
const exportDetail = async (format = 'excel') => {
  try {
    const response = await api.get(`/finance/ap/payments/${currentPayable.value.id}/export`, {
      params: { format },
      responseType: 'blob'
    });
    
    // 根据格式设置文件类型和扩展名
    let mimeType, fileExtension;
    switch (format) {
      case 'csv':
        mimeType = 'text/csv';
        fileExtension = 'csv';
        break;
      case 'pdf':
        mimeType = 'application/pdf';
        fileExtension = 'pdf';
        break;
      default:
        mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        fileExtension = 'xlsx';
    }
    
    // 创建下载链接
    const blob = new Blob([response.data], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `应付账款详情_${currentPayable.value.paymentNumber}_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.${fileExtension}`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('导出详情成功');
  } catch (error) {
    console.error('导出详情失败:', error);
    ElMessage.error('导出详情失败');
  }
};

// 客户端导出功能（备用方案）
const clientSideExport = async (type = 'simple') => {
  try {
    const data = paymentList.value;
    if (!data || data.length === 0) {
      ElMessage.warning('暂无数据可导出');
      return;
    }
    
    // 准备导出数据
    let exportData = [];
    let fileName = '';
    
    if (type === 'detailed') {
      // 详细导出：包含付款明细信息
      exportData = data.map(item => ({
        单据编号: item.paymentNumber || '',
        供应商名称: item.supplierName || '',
        采购订单号: item.purchase_orders_no || '',
        应付金额: item.amount || 0,
        预付金额: item.pre_pay_amount || 0,
        剩余金额: (parseFloat(item.amount || 0) - parseFloat(item.pre_pay_amount || 0)).toFixed(2),
        付款日期: formatDate(item.paymentDate),
        到期日期: formatDate(item.dueDate),
        付款方式: getPaymentMethodText(item.paymentMethod),
        状态: getPaymentStatusText(item.status),
        备注: item.notes || '',
        创建时间: formatDateTime(item.createdAt),
        付款次数: item.payments?.length || 0,
        付款总额: item.payments?.reduce((sum, payment) => sum + parseFloat(payment.payment_amount || 0), 0).toFixed(2) || 0
      }));
      fileName = `应付账款详细导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.csv`;
    } else {
      // 简单导出：只包含基本信息
      exportData = data.map(item => ({
        单据编号: item.paymentNumber || '',
        供应商名称: item.supplierName || '',
        采购订单号: item.purchase_orders_no || '',
        应付金额: item.amount || 0,
        预付金额: item.pre_pay_amount || 0,
        剩余金额: (parseFloat(item.amount || 0) - parseFloat(item.pre_pay_amount || 0)).toFixed(2),
        付款日期: formatDate(item.paymentDate),
        到期日期: formatDate(item.dueDate),
        付款方式: getPaymentMethodText(item.paymentMethod),
        状态: getPaymentStatusText(item.status),
        备注: item.notes || ''
      }));
      fileName = `应付账款简单导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.csv`;
    }
    
    // 转换为CSV格式
    const headers = Object.keys(exportData[0] || {});
    const csvContent = [
      headers.join(','),
      ...exportData.map(row => 
        headers.map(header => {
          const value = row[header] || '';
          // 处理包含逗号的字段，用引号包裹
          return String(value).includes(',') ? `"${value}"` : value;
        }).join(',')
      )
    ].join('\n');
    
    // 添加BOM以支持中文
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // 创建下载链接
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('客户端导出成功');
    return true;
  } catch (error) {
    console.error('客户端导出失败:', error);
    ElMessage.error('客户端导出失败');
    return false;
  }
};

// 导出应付账款
const exportPayments = async (type = 'simple') => {
  exporting.value = true;
  try {
    // 检查是否有数据可导出
    if (paymentList.value.length === 0) {
      ElMessage.warning('暂无数据可导出');
      return;
    }
    
    const params = {
      page: currentPage.value,
      limit: pageSize.value,
      paymentNumber: searchForm.paymentNumber,
      supplierName: searchForm.supplierName,
      startDate: searchForm.dateRange?.[0] || '',
      endDate: searchForm.dateRange?.[1] || '',
      paymentMethod: searchForm.paymentMethod,
      detailed: false // 导出所有符合条件的数据
    };
    
    let response;
    let fileName;
    
    // 根据导出类型调用不同的接口
    if (type === 'detailed') {
      // 详细导出：包含付款明细
      response = await api.get('/finance/ap/payments_export', { 
        params: { ...params, includePayments: true,detailed:true },
        responseType: 'blob',
        timeout: 30000 // 增加超时时间
      });
      fileName = `应付账款详细导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}_${new Date().toLocaleTimeString('zh-CN').replace(/:/g, '-')}.xlsx`;
    } else if (type === 'simple') {
      // 简单导出：只导出基本信息
      response = await api.get('/finance/ap/payments_export', { 
        params,
        responseType: 'blob',
        timeout: 30000
      });
      fileName = `应付账款简单导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}_${new Date().toLocaleTimeString('zh-CN').replace(/:/g, '-')}.xlsx`;
    } else if (type === 'excel') {
      response = await api.get('/finance/ap/payments_export', { 
        params: { ...params, format: 'excel' },
        responseType: 'blob',
        timeout: 30000
      });
      fileName = `应付账款导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}_${new Date().toLocaleTimeString('zh-CN').replace(/:/g, '-')}.xlsx`;
    } else if (type === 'csv') {
      response = await api.get('/finance/ap/payments_export', { 
        params: { ...params, format: 'csv' },
        responseType: 'blob',
        timeout: 30000
      });
      fileName = `应付账款导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}_${new Date().toLocaleTimeString('zh-CN').replace(/:/g, '-')}.csv`;
    } else if (type === 'pdf') {
      response = await api.get('/finance/ap/payments/export', { 
        params: { ...params, format: 'pdf' },
        responseType: 'blob',
        timeout: 30000
      });
      fileName = `应付账款导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}_${new Date().toLocaleTimeString('zh-CN').replace(/:/g, '-')}.pdf`;
    } else if (type === 'template') {
      response = await api.get('/finance/ap/payments/export/template', { 
        responseType: 'blob',
        timeout: 30000
      });
      fileName = `应付账款导入模板_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xlsx`;
    } else {
      // 默认简单导出
      response = await api.get('/finance/ap/payments/export', { 
        params,
        responseType: 'blob',
        timeout: 30000
      });
      fileName = `应付账款导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}_${new Date().toLocaleTimeString('zh-CN').replace(/:/g, '-')}.xlsx`;
    }
    
    // 检查响应是否为空
    if (!response.data || response.data.size === 0) {
      ElMessage.warning('导出数据为空');
      return;
    }
    
    // 根据响应头获取文件名（如果有）
    const contentDisposition = response.headers['content-disposition'];
    if (contentDisposition) {
      const fileNameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1].replace(/['"]/g, '');
      }
    }
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: response.headers['content-type'] || 'application/octet-stream'
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('导出成功');
  } catch (error) {
    console.error('导出失败:', error);
    
    // 更详细的错误处理
    let errorMessage = '导出失败';
    if (error.response) {
      if (error.response.status === 404) {
        errorMessage = '导出接口不存在，请联系管理员';
      } else if (error.response.status === 500) {
        errorMessage = '服务器内部错误，请稍后重试';
      } else if (error.response.status === 504) {
        errorMessage = '导出超时，请缩小查询范围后重试';
      } else if (error.response.data instanceof Blob) {
        // 如果返回的是Blob，尝试读取错误信息
        try {
          const errorText = await error.response.data.text();
          errorMessage = `导出失败: ${errorText}`;
        } catch {
          errorMessage = `导出失败: ${error.response.status}`;
        }
      }
    } else if (error.request) {
      errorMessage = '网络错误，请检查网络连接';
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = '导出超时，请缩小查询范围后重试';
    }
    
    ElMessage.error(errorMessage);
    
    // 服务端导出失败，尝试客户端导出
    if (type === 'simple' || type === 'detailed') {
      ElMessageBox.confirm(
        '服务端导出失败，是否使用客户端导出？（客户端导出只能导出当前页数据）',
        '导出失败',
        {
          confirmButtonText: '使用客户端导出',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(async () => {
        const success = await clientSideExport(type);
        if (!success) {
          ElMessage.error('客户端导出也失败了，请联系管理员');
        }
      }).catch(() => {
        // 用户取消
      });
    }
  } finally {
    exporting.value = false;
  }
};

// 导出统计数据
const exportStats = async () => {
  try {
    const statsData = {
      '统计项目': '金额',
      '昨日付款': stats.yesterdayPayments || 0,
      '今日付款': stats.todayPayments || 0,
      '本月付款': stats.thisMonthPayments || 0,
      '上月付款': stats.lastMonthPayments || 0,
      '累计待付款': stats.totalPending || 0,
      '累计已付款': stats.totalPayments || 0,
      '导出时间': new Date().toLocaleString('zh-CN')
    };
    
    // 转换为CSV格式
    const headers = ['统计项目', '金额', '说明'];
    const csvData = [
      ['昨日付款', stats.yesterdayPayments || 0, '昨天已付款的应付账款总额'],
      ['今日付款', stats.todayPayments || 0, '今天已付款的应付账款总额'],
      ['本月付款', stats.thisMonthPayments || 0, '本月已付款的应付账款总额'],
      ['上月付款', stats.lastMonthPayments || 0, '上月已付款的应付账款总额'],
      ['累计待付款', stats.totalPending || 0, '所有未付款的应付账款总额'],
      ['累计已付款', stats.totalPayments || 0, '所有已付款的应付账款总额'],
      ['导出时间', new Date().toLocaleString('zh-CN'), '统计数据导出时间']
    ];
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => String(cell)).join(','))
    ].join('\n');
    
    // 添加BOM以支持中文
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // 创建下载链接
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `应付账款统计数据_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('统计数据导出成功');
  } catch (error) {
    console.error('导出统计数据失败:', error);
    ElMessage.error('导出统计数据失败');
  }
};

// 处理导出命令
const handleExportCommand = (command) => {
  // 如果是导出统计数据
  if (command === 'stats') {
    exportStats();
    return;
  }
  
  // 导出前确认
  const exportTypeText = {
    simple: '简单导出（基本信息）',
    detailed: '详细导出（含付款明细）',
    excel: 'Excel格式',
    csv: 'CSV格式',
    pdf: 'PDF格式',
    template: '导入模板'
  };
  
  const typeText = exportTypeText[command] || '导出';
  
  ElMessageBox.confirm(
    `确认要${typeText}吗？${command !== 'template' ? '将导出当前搜索条件下的所有数据。' : ''}`,
    `${typeText}确认`,
    {
      confirmButtonText: '确认导出',
      cancelButtonText: '取消',
      type: 'info',
      beforeClose: (action, instance, done) => {
        if (action === 'confirm') {
          instance.confirmButtonLoading = true;
          instance.confirmButtonText = '导出中...';
          exportPayments(command).finally(() => {
            done();
            instance.confirmButtonLoading = false;
            instance.confirmButtonText = '确认导出';
          });
        } else {
          done();
        }
      }
    }
  ).catch(() => {
    // 用户取消导出
  });
};

// 获取付款方式文本
const getPaymentMethodText = (method) => {
  const methodMap = {
    cash: '现金',
    bank_transfer: '银行转账',
    check: '支票',
    credit_card: '信用卡',
    other: '其他'
  };
  return methodMap[method] || method;
};
const getPaymentMethodTagType = (status) => {
  const methodMap = {
    cash: 'success',
    bank_transfer: 'info',
    check: 'info',
    credit_card: 'info',
    other: 'info'
  };
  return methodMap[status] || 'info';
  
}
const getPaymentStatusTagType = (status) => {
  const types = {
    '0': 'warning',
    '1': 'info',
    '2': 'success',
    '3': 'danger'
  }
  return types[status] || 'info'
}
// 获取付款方式文本
const getPaymentStatusText = (status) => {
  const methodMap = {
    '0': '未付款',
    '1': '部分支付',
    '2': '已付款'
  };
  return methodMap[status] || status;
};
// 加载应付账款列表
const loadPayments = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value,
      limit: pageSize.value,
      paymentNumber: searchForm.paymentNumber,
      supplierName: searchForm.supplierName,
      startDate: searchForm.dateRange?.[0] || '',
      endDate: searchForm.dateRange?.[1] || '',
      paymentMethod: searchForm.paymentMethod
    };
    
    const response = await api.get(`/finance/ap/payments`, { params });
    
    // 确保处理分页信息
    if (response.data && response.data.data) {
      paymentList.value = response.data.data;
      total.value = response.data.total || 0;
      
      // 如果应付账款缺少发票信息，尝试获取
      for (const payment of paymentList.value) {
        if (payment.invoiceId && !payment.invoiceNumber) {
          try {
            const invoiceResponse = await api.get(
              `/finance/ap/invoices/${payment.invoiceId}`
            );
            if (invoiceResponse.data) {
              payment.invoiceNumber = invoiceResponse.data.invoiceNumber;
            }
          } catch (error) {
            console.error(`获取发票 ${payment.invoiceId} 详情失败:`, error);
          }
        }
      }
    } else {
      // 如果响应格式不符合预期，则设置为空数组
      paymentList.value = [];
      total.value = 0;
      console.error('返回的数据格式不正确:', response.data);
    }
  } catch (error) {
    console.error('加载应付账款失败:', error);
    ElMessage.error(`加载应付账款失败: ${error.message || '未知错误'}`);
    paymentList.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

// 加载未付清的发票选项
const loadInvoiceOptions = async () => {
  try {
    const response = await api.get(`/finance/ap/invoices/unpaid`);
    invoiceOptions.value = response.data.data;
  } catch (error) {
    console.error('加载发票列表失败:', error);
    ElMessage.error('加载发票列表失败');
  }
};

// 加载银行账户选项
const loadBankAccountOptions = async () => {
  try {
    const response = await api.get(`/finance/bank-accounts`);
    bankAccountOptions.value = response.data.data || [];
  } catch (error) {
    console.error('加载银行账户列表失败:', error);
    ElMessage.error('加载银行账户列表失败');
  }
};

// 处理发票选择变化
const handleInvoiceChange = async () => {
  if (!paymentForm.invoiceId) {
    paymentForm.supplierName = '';
    paymentForm.invoiceAmount = '';
    paymentForm.paidAmount = '';
    paymentForm.balance = '';
    paymentForm.balanceValue = 0;
    paymentForm.amount = 0;
    return;
  }
  
  try {
    const response = await api.get(`/finance/ap/invoices/${paymentForm.invoiceId}`);
    const invoice = response.data;
    
    const balance = invoice.amount - invoice.paidAmount;
    
    paymentForm.invoiceNumber = invoice.invoiceNumber;
    paymentForm.supplierName = invoice.supplierName;
    paymentForm.invoiceAmount = formatCurrency(invoice.amount);
    paymentForm.paidAmount = formatCurrency(invoice.paidAmount);
    paymentForm.balance = formatCurrency(balance);
    paymentForm.balanceValue = balance;
    paymentForm.amount = balance; // 默认填充剩余金额
  } catch (error) {
    console.error('获取发票详情失败:', error);
    ElMessage.error('获取发票详情失败');
  }
};

// 搜索应付账款
const searchPayments = () => {
  currentPage.value = 1;
  loadPayments();
};

// 重置搜索条件
const resetSearch = () => {
  searchForm.paymentNumber = '';
  searchForm.supplierName = '';
  searchForm.dateRange = [];
  searchForm.paymentMethod = '';
  searchPayments();
};

// 新增应付账款
const showAddDialog = () => {
  dialogTitle.value = '新增应付款账款';
  resetPaymentForm();
  loadInvoiceOptions();
  loadBankAccountOptions();
  dialogVisible.value = true;
};

// 编辑应付账款
const handleEdit = async (row) => {
  dialogTitle.value = '编辑应付款账款';
  
  try {
    const response = await api.get(`/finance/ap/payments/${row.id}`);
    const payment = response.data;
    
    resetPaymentForm();
  
    
    // 填充表单数据
    paymentForm.id = payment.id;
    paymentForm.paymentNumber = payment.paymentNumber;
    paymentForm.invoiceId = payment.invoiceId;
    paymentForm.purchase_orders_id=payment.purchase_orders_id;
    paymentForm.amount = parseFloat(payment.amount);
    
    paymentForm.pre_pay_amount=payment.pre_pay_amount;
    paymentForm.purchase_orders_no=payment.purchase_orders_no;
    paymentForm.supplier_id=payment.supplierId;
    paymentForm.supplierName = payment.supplierName;
    paymentForm.paymentDate = payment.paymentDate;
    
    paymentForm.paymentMethod = payment.paymentMethod;
    paymentForm.notes = payment.notes;
    
    
    dialogVisible.value = true;
  } catch (error) {
    console.error('获取应付账款详情失败:', error);
    ElMessage.error('获取应付账款详情失败');
  }
};

// 删除应付账款
const handleDelete = (row) => {
  ElMessageBox.confirm('确认要删除该应付账款吗？。', '警告', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await api.delete(`/finance/ap/payments/${row.id}`);
      ElMessage.success('删除成功');
      loadPayments();
    } catch (error) {
      if(error.response.data && error.response.data.message){
        if( String(error.response.data.message).indexOf('foreign key')>0){
          ElMessage.error('删除失败，有关联数据在使用中');
          return;
        }
      }
      console.error('删除应付账款失败:', error);
      ElMessage.error('删除应付账款失败');
    }
  }).catch(() => {});
};

// 打印应付账款
const handlePrint = (row) => {
  currentPayableId.value = row.id;
  /**
 * Toggles the print dialog visibility state to true
 */
loadPayableDetail().then(() => {
    printDialogVisible.value = true;
  });
};

// 保存应付账款
const savePayment = async () => {
  if (!paymentFormRef.value) return;
  
  await paymentFormRef.value.validate(async (valid) => {
    if (valid) {
      saveLoading.value = true;
      try {
        // 准备提交的数据
        const data = {
          id: paymentForm.id,
          paymentNumber: paymentForm.paymentNumber,
          invoiceId: paymentForm.invoiceId,
          paymentDate: paymentForm.paymentDate,
          supplier_id: paymentForm.supplier_id,
          dueDate: paymentForm.dueDate,
          amount: paymentForm.amount,
          pre_pay_amount: paymentForm.pre_pay_amount,
          purchase_orders_id: paymentForm.purchase_orders_id,
          purchase_orders_no: paymentForm.purchase_orders_no,
          paymentMethod: paymentForm.paymentMethod,
          notes: paymentForm.notes,
          createLedgerEntry: paymentForm.createLedgerEntry,
          bankAccountId: paymentForm.bankAccountId,
          referenceNumber: paymentForm.referenceNumber
        };
        
        if (paymentForm.id) {
          // 更新
          await api.post(`/finance/ap/payments`, data);
          ElMessage.success('更新成功');
        } else {
          // 新增
          await api.post(`/finance/ap/payments`, data);
          ElMessage.success('添加成功');
        }
        dialogVisible.value = false;
        loadPayments();
      } catch (error) {
        if(error.response.data && error.response.data.error){
          ElMessage.error(error.response.data.error);
        }else{
          ElMessage.error('保存应付账款失败');
        }
        console.error('保存应付账款失败:', error);
        
      } finally {
        saveLoading.value = false;
      }
    }
  });
};

// 重置付款表单
const resetPaymentForm = () => {
  paymentForm.id = null;
  paymentForm.paymentNumber = '';
  paymentForm.invoiceId = '';
  paymentForm.invoiceNumber = '';
  paymentForm.supplierName = '';
  paymentForm.invoiceAmount = '';
  paymentForm.paidAmount = '';
  paymentForm.balance = '';
  paymentForm.balanceValue = 0;
  paymentForm.paymentDate = new Date().toISOString().slice(0, 10);
  paymentForm.amount = 0;
  paymentForm.paymentMethod = 'bank_transfer';
  paymentForm.notes = '';
  paymentForm.createLedgerEntry = false;
  paymentForm.bankAccountId = null;
  paymentForm.referenceNumber = '';
  
  // 清除校验
  if (paymentFormRef.value) {
    paymentFormRef.value.resetFields();
  }
};

// 分页相关方法
const handleSizeChange = (size) => {
  pageSize.value = size;
  loadPayments();
};

const handleCurrentChange = (page) => {
  currentPage.value = page;
  loadPayments();
};

// 加载统计数据
const loadStats = async () => {
  try {
    const response = await api.get('/finance/ap/payments_stats/stats');
    if (response.data) {
      Object.assign(stats, response.data);
    }
  } catch (error) {
    console.error('加载统计数据失败:', error);
  }
};

// 加载各账户付款图表数据
const loadAccountChartData = async () => {
  try {
    const response = await api.get(`/finance/ap/payments_stats/account-chart?period=${accountChartPeriod.value}`);
    const data = response.data;
    
    if (!accountChart) {
      accountChart = echarts.init(accountChartRef.value);
    }
    
    const option = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '付款金额',
          type: 'pie',
          radius: '50%',
          data: data.map(item => ({
            value: item.amount,
            name: item.accountName
          })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    };
    
    accountChart.setOption(option);
  } catch (error) {
    console.error('加载账户图表数据失败:', error);
  }
};

// 加载季度付款图表数据
const loadQuarterChartData = async () => {
  try {
    const response = await api.get(`/finance/ap/payments_stats/quarter-chart?year=${quarterChartYear.value}`);
    const data = response.data;
    
    if (!quarterChart) {
      quarterChart = echarts.init(quarterChartRef.value);
    }
    
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      xAxis: {
        type: 'category',
        data: ['Q1', 'Q2', 'Q3', 'Q4']
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '付款金额',
          type: 'bar',
          data: data.map(item => item.amount),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#83bff6' },
              { offset: 0.5, color: '#188df0' },
              { offset: 1, color: '#188df0' }
            ])
          }
        }
      ]
    };
    
    quarterChart.setOption(option);
  } catch (error) {
    console.error('加载季度图表数据失败:', error);
  }
};

// 加载全年付款图表数据
const loadYearChartData = async () => {
  try {
    const response = await api.get(`/finance/ap/payments_stats/year-chart?year=${yearChartYear.value}`);
    const data = response.data;
    
    if (!yearChart) {
      yearChart = echarts.init(yearChartRef.value);
    }
    
    const option = {
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '付款金额',
          type: 'line',
          data: data.map(item => item.amount),
          smooth: true,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(24, 141, 240, 0.5)' },
              { offset: 1, color: 'rgba(24, 141, 240, 0.1)' }
            ])
          },
          itemStyle: {
            color: '#188df0'
          }
        }
      ]
    };
    
    yearChart.setOption(option);
  } catch (error) {
    console.error('加载年度图表数据失败:', error);
  }
};

// 初始化图表
const initCharts = async () => {
  await nextTick();
  
  // 设置图表容器高度
  if (accountChartRef.value) accountChartRef.value.style.height = '125px';
  if (quarterChartRef.value) quarterChartRef.value.style.height = '125px';
  
  // 加载图表数据
  loadAccountChartData();
  loadQuarterChartData();
  loadYearChartData();
  
  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    accountChart?.resize();
    quarterChart?.resize();
    yearChart?.resize();
  });
};

// 页面加载时执行
onMounted(() => {
  loadSuppliers();
  loadPayments();
  loadStats();
  initCharts();
});
</script>

<style scoped>
.payments-container {
  padding: 10px;
}

/* 统计卡片样式 */
.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.stat-card.yesterday {
  background: linear-gradient(135deg, #a8c0ff 0%, #9bb5ff 100%);
}

.stat-card.today {
  background: linear-gradient(135deg, #ffcdb2 0%, #ffb199 100%);
}

.stat-card.this-month {
  background: linear-gradient(135deg, #b3e5fc 0%, #81d4fa 100%);
}

.stat-card.last-month {
  background: linear-gradient(135deg, #c8e6c9 0%, #a5d6a7 100%);
}

.stat-card.pending {
  background: linear-gradient(135deg, #ffe0b2 0%, #ffcc80 100%);
}

.stat-card.total {
  background: linear-gradient(135deg, #e1f5fe 0%, #b3e5fc 100%);
}

.stat-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 8px;
  color: white;
  min-height: 40px;
  text-align: center;
  gap: 4px;
}

.stat-icon {
  font-size: 24px;
  margin-bottom: 4px;
  opacity: 0.8;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 2px;
  word-wrap: break-word;
  line-height: 1.1;
}

.stat-label {
  font-size: 12px;
  opacity: 0.9;
  margin-top: 2px;
}

/* 图表区域样式 */
.charts-section {
  margin-bottom: 20px;
}

.chart-card {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.chart-header h3 {
  margin: 0;
  color: #303133;
  font-weight: 600;
  font-size: 14px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chart-container {
  height: 125px;
  width: 100%;
}

/* 页面头部样式 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.page-header h2 {
  margin: 0;
  color: #303133;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.search-card {
  margin-bottom: 20px;
}

.search-form-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.search-form-inputs {
  display: flex;
  flex-wrap: wrap;
  flex: 1;
}

.search-form-buttons {
  display: flex;
  align-items: flex-end;
}

.data-card {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.operation-buttons {
  display: flex;
  gap: 5px;
}

.tip-text {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
  line-height: 1.2;
  padding-left: 5px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

/* Tab页面样式 */
.data-card .el-tabs {
  border-radius: 8px;
}

.data-card .el-tabs__header {
  margin: 0;
}

.data-card .el-tabs__content {
  padding: 20px;
}

.tab-search-area {
  margin-bottom: 20px;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.tab-search-area .search-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 16px;
}

.tab-search-area .header-actions {
  display: flex;
  gap: 8px;
}

/* 付款明细查询样式 */
.payment-records-card {
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.payment-records-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.payment-records-card .card-header h3 {
  margin: 0;
  color: #303133;
  font-weight: 600;
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.payment-records-card .header-actions {
  display: flex;
  gap: 8px;
}

.records-stats {
  margin: 16px 0;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.records-stats .stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.records-stats .stat-label {
  color: #606266;
  font-size: 14px;
}

.records-stats .stat-value {
  color: #303133;
  font-weight: 600;
  font-size: 16px;
}

.payment-records-card .amount-text {
  font-weight: 600;
  color: #e6a23c;
}

.payment-records-card .expand-content {
  padding: 16px;
  background: #fafafa;
  border-radius: 4px;
  margin: 8px;
}

/* 响应式样式 */
@media (max-width: 1200px) {
  .records-stats .el-col {
    margin-bottom: 8px;
  }
}

@media (max-width: 768px) {
  .payment-records-card .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .payment-records-card .header-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .records-stats .stat-item {
    margin-bottom: 8px;
  }
}

@media (max-width: 768px) {
  .search-form-container {
    flex-direction: column;
  }
  
  .search-form-buttons {
    align-self: flex-end;
  }
  
  .stat-card {
    margin-bottom: 10px;
  }
  
  .stat-value {
    font-size: 12px;
  }
  
  .stat-icon {
    font-size: 16px;
  }
}

/* 详情弹窗样式 */
.payable-detail-dialog :deep(.el-dialog__body) {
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