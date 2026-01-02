<template>
  <div class="raw-material-details-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>生产成本</h2>
      <div class="header-actions">
        <el-button type="success" @click="exportData" :loading="exporting">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
        <el-button type="info" @click="printData">
          <el-icon><Printer /></el-icon>
          打印
        </el-button>
      </div>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" class="search-form">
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
        <el-form-item label="产品名称">
          <el-input
            v-model="searchForm.productName"
            placeholder="请输入产品名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="searchData" :loading="loading">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><RefreshRight /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计汇总卡片 -->
    <div class="stats-summary">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="summary-card">
            <div class="summary-content">
              <div class="summary-label">借方总数量</div>
              <div class="summary-value">{{ formatNumber(stats.totalDebitQuantity) }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="summary-card">
            <div class="summary-content">
              <div class="summary-label">借方总金额</div>
              <div class="summary-value">{{ formatCurrency(stats.totalDebitAmount) }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="summary-card">
            <div class="summary-content">
              <div class="summary-label">贷方总数量</div>
              <div class="summary-value">{{ formatNumber(stats.totalCreditQuantity) }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="summary-card">
            <div class="summary-content">
              <div class="summary-label">贷方总金额</div>
              <div class="summary-value">{{ formatCurrency(stats.totalCreditAmount) }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- Tab 页 -->
    <el-tabs v-model="activeTab" class="material-tabs" @tab-change="handleTabChange">
      <!-- 明细统计表 -->
      <el-tab-pane label="明细统计" name="detail">
        <el-card class="table-card">
          <template #header>
            <div class="card-header">
              <span>生产成本明细表</span>
              <span class="table-info">
                共 {{ total }} 条记录
              </span>
            </div>
          </template>

          <el-table
            :data="detailList"
            v-loading="loading"
            border
            stripe
            show-summary
            :summary-method="getSummaries"
            style="width: 100%"
          >
            <el-table-column type="index" label="序号" width="60" fixed="left" />
            
            <el-table-column prop="date" label="日期" width="100">
              <template #default="{ row }">
                {{ formatDate(row.date) }}
              </template>
            </el-table-column>
            
            <el-table-column prop="voucher_number" label="产品编码" width="100" />
            
            <el-table-column prop="product_name" label="产品名称" width="180" show-overflow-tooltip />
            
            <el-table-column prop="specification" label="规格" width="120" show-overflow-tooltip />

            <!-- 借方列 -->
            <el-table-column label="借方" align="center">
              <el-table-column label="数量" width="80" align="right">
                <template #default="{ row }">
                  {{ formatNumber(row.debit_quantity) }}
                </template>
              </el-table-column>
              <el-table-column label="单价" width="80" align="right">
                <template #default="{ row }">
                  {{ formatCurrency(row.debit_unit_price) }}
                </template>
              </el-table-column>
              <el-table-column label="金额" width="150" align="right">
                <template #default="{ row }">
                  {{ formatCurrency(row.debit_amount) }}
                </template>
              </el-table-column>
            </el-table-column>
            
            <!-- 贷方列 -->
            <el-table-column label="贷方" align="center">
              <el-table-column label="数量" width="80" align="right">
                <template #default="{ row }">
                  {{ formatNumber(row.credit_quantity) }}
                </template>
              </el-table-column>
              <el-table-column label="单价" width="80" align="right">
                <template #default="{ row }">
                  {{ formatCurrency(row.credit_unit_price) }}
                </template>
              </el-table-column>
              <el-table-column label="金额" width="150" align="right">
                <template #default="{ row }">
                  {{ formatCurrency(row.credit_amount) }}
                </template>
              </el-table-column>
            </el-table-column>
            
            <!-- 期末结余列 -->
            <el-table-column label="期末结余" align="center">
              <el-table-column label="数量" width="120" align="right">
                <template #default="{ row }">
                  {{ formatNumber(row.balance_quantity) }}
                </template>
              </el-table-column>
              <el-table-column label="单价" width="120" align="right">
                <template #default="{ row }">
                  {{ formatCurrency(row.balance_unit_price) }}
                </template>
              </el-table-column>
              <el-table-column label="金额" width="160" align="right">
                <template #default="{ row }">
                  {{ formatCurrency(row.balance_amount) }}
                </template>
              </el-table-column>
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
              :page-sizes="[20, 50, 100, 200]"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
      </el-tab-pane>

      <!-- 汇总统计表 -->
      <el-tab-pane label="汇总统计" name="summary">
        <el-card class="table-card">
          <template #header>
            <div class="card-header">
              <span>生产成本汇总统计表</span>
              <span class="table-info">
                共 {{ summaryList.length }} 种产品
              </span>
            </div>
          </template>

          <el-table
            :data="summaryList"
            v-loading="loading"
            border
            stripe
            show-summary
            :summary-method="getSummarySummaries"
            style="width: 100%"
          >
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column prop="years_month" label="月份" width="80" />
            <el-table-column prop="voucher_number" label="产品编码" width="120" />
            
            <el-table-column prop="product_name" label="产品名称" width="180" show-overflow-tooltip />
            
            <el-table-column prop="specification" label="规格" width="120" show-overflow-tooltip />

            <!-- 借方列 -->
            <el-table-column label="借方" align="center">
              <el-table-column label="数量" width="100" align="right" prop="total_debit_quantity">
                <template #default="{ row }">
                  {{ formatNumber(row.total_debit_quantity) }}
                </template>
              </el-table-column>
              <el-table-column label="金额" width="150" align="right" prop="total_debit_amount">
                <template #default="{ row }">
                  {{ formatCurrency(row.total_debit_amount) }}
                </template>
              </el-table-column>
            </el-table-column>
            
            <!-- 贷方列 -->
            <el-table-column label="贷方" align="center">
              <el-table-column label="数量" width="100" align="right" prop="total_credit_quantity">
                <template #default="{ row }">
                  {{ formatNumber(row.total_credit_quantity) }}
                </template>
              </el-table-column>
              <el-table-column label="金额" width="150" align="right" prop="total_credit_amount">
                <template #default="{ row }">
                  {{ formatCurrency(row.total_credit_amount) }}
                </template>
              </el-table-column>
            </el-table-column>
            
            <!-- 期末结余列 -->
            <el-table-column label="期末结余" align="center">
              <el-table-column label="数量" width="120" align="right" prop="balance_quantity">
                <template #default="{ row }">
                  {{ formatNumber(row.balance_quantity) }}
                </template>
              </el-table-column>
              <el-table-column label="金额" width="160" align="right" prop="balance_amount">
                <template #default="{ row }">
                  {{ formatCurrency(row.balance_amount) }}
                </template>
              </el-table-column>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Printer, Search, RefreshRight } from '@element-plus/icons-vue'
import {api} from '@/services/api';

// 响应式数据
const loading = ref(false)
const exporting = ref(false)
const activeTab = ref('detail')
const accountCode=ref(1402);
// 分页数据
const total = ref(0)
const pageSize = ref(20)
const currentPage = ref(1)

// 明细列表数据
const detailList = ref([])

// 汇总列表数据
const summaryList = ref([])

// 统计数据
const stats = reactive({
  totalDebitQuantity: 0,
  totalDebitAmount: 0,
  totalCreditQuantity: 0,
  totalCreditAmount: 0
})

// 搜索表单
const searchForm = reactive({
  dateRange: [],
  productName: '',
  specification: '',
  voucherNumber: '',
  model: ''
})

// 格式化数字
const formatNumber = (num) => {
  if (num === null || num === undefined || num === 0) return '0'
  if( parseFloat(num) === parseInt(num)) return parseInt(num).toLocaleString('zh-CN');
  return parseFloat(num).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// 格式化货币
const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || amount === 0) return '¥0.00'
  return `¥${parseFloat(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 搜索数据
const searchData = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      limit: pageSize.value,
      startDate: searchForm.dateRange?.[0] || '',
      endDate: searchForm.dateRange?.[1] || '',
      productName: searchForm.productName,
      specification: searchForm.specification,
      voucherNumber: searchForm.voucherNumber,
      account_code: accountCode.value,
      product_cost: true,
      model: searchForm.model
    }
    
    const response = await api.get('/finance/materials/details', { params })
    
    if (response.data && response.data.success) {
      detailList.value = response.data.data.list || []
      total.value = response.data.data.total || 0
      
      // 更新统计数据
      Object.assign(stats, response.data.data.stats || {})
      
      // 如果当前是汇总 tab，则同时获取汇总数据
      if (activeTab.value === 'summary') {
        await fetchSummaryData()
      }
    } else {
      ElMessage.error(response.data?.message || '查询失败')
    }
  } catch (error) {
    console.error('查询失败:', error)
    ElMessage.error('查询失败: ' + (error.response?.data?.message || error.message))
  } finally {
    loading.value = false
  }
}

// 获取汇总数据
const fetchSummaryData = async () => {
  try {
    const params = {
      startDate: searchForm.dateRange?.[0] || '',
      endDate: searchForm.dateRange?.[1] || '',
      productName: searchForm.productName,
      specification: searchForm.specification,
      voucherNumber: searchForm.voucherNumber,
      account_code: accountCode.value,
      product_cost: true,
      model: searchForm.model
    }
    
    const response = await api.get('/finance/materials/summary', { params })
    
    if (response.data && response.data.success) {
      summaryList.value = response.data.data || []
    } else {
      ElMessage.error(response.data?.message || '查询汇总数据失败')
    }
  } catch (error) {
    console.error('查询汇总数据失败:', error)
    ElMessage.error('查询汇总数据失败: ' + (error.response?.data?.message || error.message))
  }
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    dateRange: [],
    productName: '',
    specification: '',
    voucherNumber: '',
    model: ''
  })
  currentPage.value = 1
  searchData()
}

// 导出数据
const exportData = async () => {
  if (activeTab.value === 'detail' && detailList.value.length === 0) {
    ElMessage.warning('暂无明细数据可导出')
    return
  }
  
  if (activeTab.value === 'summary' && summaryList.value.length === 0) {
    ElMessage.warning('暂无汇总数据可导出')
    return
  }
  
  exporting.value = true
  try {
    const params = {
      startDate: searchForm.dateRange?.[0] || '',
      endDate: searchForm.dateRange?.[1] || '',
      productName: searchForm.productName,
      specification: searchForm.specification,
      voucherNumber: searchForm.voucherNumber,
      account_code: accountCode.value,
      product_cost: true,
      model: searchForm.model
    }
    
    let url, filename
    if (activeTab.value === 'detail') {
      url = '/finance/materials/details_export'
      filename = `生产成本明细统计表_${new Date().toLocaleDateString('zh-CN')}.xlsx`
    } else {
      url = '/finance/materials/summary_export'
      filename = `生产成本汇总统计表_${new Date().toLocaleDateString('zh-CN')}.xlsx`
    }
    
    const response = await api.get(url, { 
      params,
      responseType: 'blob'
    })
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const urlObj = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = urlObj
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(urlObj)
    
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

// 打印数据
const printData = () => {
  const printWindow = window.open('', '_blank')
  const printDocument = printWindow.document
  
  if (activeTab.value === 'detail') {
    // 明细表打印
    // 获取表格数据用于打印
    let tableHTML = `
      <table style="border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; font-size: 12px;">
        <thead>
          <tr style="background-color: #f5f7fa; font-weight: bold;">
            <th style="border: 1px solid #ccc; padding: 8px;">序号</th>
            <th style="border: 1px solid #ccc; padding: 8px;">日期</th>
            <th style="border: 1px solid #ccc; padding: 8px;">产品编码</th>
            <th style="border: 1px solid #ccc; padding: 8px;">产品名称</th>
            <th style="border: 1px solid #ccc; padding: 8px;">规格</th>
            <th style="border: 1px solid #ccc; padding: 8px;" colspan="3">借方</th>
            <th style="border: 1px solid #ccc; padding: 8px;" colspan="3">贷方</th>
            <th style="border: 1px solid #ccc; padding: 8px;" colspan="3">期末结余</th>
          </tr>
          <tr style="background-color: #f5f7fa; font-weight: bold;">
            <th style="border: 1px solid #ccc; padding: 8px;"></th>
            <th style="border: 1px solid #ccc; padding: 8px;"></th>
            <th style="border: 1px solid #ccc; padding: 8px;"></th>
            <th style="border: 1px solid #ccc; padding: 8px;"></th>
            <th style="border: 1px solid #ccc; padding: 8px;"></th>
            
            <th style="border: 1px solid #ccc; padding: 8px;">数量</th>
            <th style="border: 1px solid #ccc; padding: 8px;">单价</th>
            <th style="border: 1px solid #ccc; padding: 8px;">金额</th>
            
            <th style="border: 1px solid #ccc; padding: 8px;">数量</th>
            <th style="border: 1px solid #ccc; padding: 8px;">单价</th>
            <th style="border: 1px solid #ccc; padding: 8px;">金额</th>
            
            <th style="border: 1px solid #ccc; padding: 8px;">数量</th>
            <th style="border: 1px solid #ccc; padding: 8px;">单价</th>
            <th style="border: 1px solid #ccc; padding: 8px;">金额</th>
          </tr>
        </thead>
        <tbody>
    `
    
    // 添加数据行
    detailList.value.forEach((row, index) => {
      tableHTML += `
        <tr>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: center;">${index + 1}</td>
          <td style="border: 1px solid #ccc; padding: 6px;">${formatDate(row.date)}</td>
          <td style="border: 1px solid #ccc; padding: 6px;">${row.voucher_number || ''}</td>
          <td style="border: 1px solid #ccc; padding: 6px;">${row.product_name || ''}</td>
          <td style="border: 1px solid #ccc; padding: 6px;">${row.specification || ''}</td>
          
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatNumber(row.debit_quantity)}</td>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatCurrency(row.debit_unit_price)}</td>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatCurrency(row.debit_amount)}</td>
          
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatNumber(row.credit_quantity)}</td>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatCurrency(row.credit_unit_price)}</td>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatCurrency(row.credit_amount)}</td>
          
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatNumber(row.balance_quantity)}</td>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatCurrency(row.balance_unit_price)}</td>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatCurrency(row.balance_amount)}</td>
        </tr>
      `
    })
    
    // 添加合计行
    tableHTML += `
        </tbody>
        <tfoot style="background-color: #f5f7fa; font-weight: bold;">
          <tr>
            <td style="border: 1px solid #ccc; padding: 6px; text-align: center;" colspan="5">合计</td>
            
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatNumber(detailList.value.reduce((sum, row) => sum + (parseFloat(row.debit_quantity) || 0), 0))}
            </td>
            <td style="border: 1px solid #ccc; padding: 6px;"></td>
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatCurrency(detailList.value.reduce((sum, row) => sum + (parseFloat(row.debit_amount) || 0), 0))}
            </td>
            
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatNumber(detailList.value.reduce((sum, row) => sum + (parseFloat(row.credit_quantity) || 0), 0))}
            </td>
            <td style="border: 1px solid #ccc; padding: 6px;"></td>
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatCurrency(detailList.value.reduce((sum, row) => sum + (parseFloat(row.credit_amount) || 0), 0))}
            </td>
            
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatNumber(detailList.value.reduce((sum, row) => sum + (parseFloat(row.balance_quantity) || 0), 0))}
            </td>
            <td style="border: 1px solid #ccc; padding: 6px;"></td>
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatCurrency(detailList.value.reduce((sum, row) => sum + (parseFloat(row.balance_amount) || 0), 0))}
            </td>
          </tr>
        </tfoot>
      </table>
    `
    
    // 写入打印窗口内容
    printDocument.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>生产成本明细统计表</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 20px;
            }
            .print-header {
              text-align: center;
              margin-bottom: 20px;
            }
            .print-title {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .print-subtitle {
              font-size: 12px;
              color: #666;
            }
            .print-info {
              display: flex;
              justify-content: space-between;
              margin-bottom: 20px;
              font-size: 12px;
            }
            table {
              border-collapse: collapse;
              width: 100%;
            }
            th, td {
              border: 1px solid #ccc;
              padding: 6px;
              text-align: left;
            }
            th {
              background-color: #f5f7fa;
              font-weight: bold;
            }
            tfoot td {
              background-color: #f5f7fa;
              font-weight: bold;
            }
            @media print {
              @page {
                margin: 15mm;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-header">
            <div class="print-title">生产成本明细统计表</div>
            <div class="print-subtitle">Raw Material Details Statement</div>
          </div>
          
          <div class="print-info">
            <div>打印时间: ${new Date().toLocaleDateString('zh-CN')} ${new Date().toLocaleTimeString('zh-CN')}</div>
            <div>总计: ${total.value} 条记录</div>
          </div>
          
          ${tableHTML}
        </body>
      </html>
    `)
  } else {
    // 汇总表打印
    let tableHTML = `
      <table style="border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; font-size: 12px;">
        <thead>
          <tr style="background-color: #f5f7fa; font-weight: bold;">
            <th style="border: 1px solid #ccc; padding: 8px;">序号</th>
            <th style="border: 1px solid #ccc; padding: 8px;">产品编码</th>
            <th style="border: 1px solid #ccc; padding: 8px;">产品名称</th>
            <th style="border: 1px solid #ccc; padding: 8px;">规格</th>
            <th style="border: 1px solid #ccc; padding: 8px;" colspan="2">借方</th>
            <th style="border: 1px solid #ccc; padding: 8px;" colspan="2">贷方</th>
            <th style="border: 1px solid #ccc; padding: 8px;" colspan="2">期末结余</th>
          </tr>
          <tr style="background-color: #f5f7fa; font-weight: bold;">
            <th style="border: 1px solid #ccc; padding: 8px;"></th>
            <th style="border: 1px solid #ccc; padding: 8px;"></th>
            <th style="border: 1px solid #ccc; padding: 8px;"></th>
            <th style="border: 1px solid #ccc; padding: 8px;"></th>
            
            <th style="border: 1px solid #ccc; padding: 8px;">数量</th>
            <th style="border: 1px solid #ccc; padding: 8px;">金额</th>
            
            <th style="border: 1px solid #ccc; padding: 8px;">数量</th>
            <th style="border: 1px solid #ccc; padding: 8px;">金额</th>
            
            <th style="border: 1px solid #ccc; padding: 8px;">数量</th>
            <th style="border: 1px solid #ccc; padding: 8px;">金额</th>
          </tr>
        </thead>
        <tbody>
    `
    
    // 添加数据行
    summaryList.value.forEach((row, index) => {
      tableHTML += `
        <tr>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: center;">${index + 1}</td>
          <td style="border: 1px solid #ccc; padding: 6px;">${row.voucher_number || ''}</td>
          <td style="border: 1px solid #ccc; padding: 6px;">${row.product_name || ''}</td>
          <td style="border: 1px solid #ccc; padding: 6px;">${row.specification || ''}</td>
          
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatNumber(row.total_debit_quantity)}</td>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatCurrency(row.total_debit_amount)}</td>
          
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatNumber(row.total_credit_quantity)}</td>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatCurrency(row.total_credit_amount)}</td>
          
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatNumber(row.balance_quantity)}</td>
          <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">${formatCurrency(row.balance_amount)}</td>
        </tr>
      `
    })
    
    // 添加合计行
    tableHTML += `
        </tbody>
        <tfoot style="background-color: #f5f7fa; font-weight: bold;">
          <tr>
            <td style="border: 1px solid #ccc; padding: 6px; text-align: center;" colspan="4">合计</td>
            
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatNumber(summaryList.value.reduce((sum, row) => sum + (parseFloat(row.total_debit_quantity) || 0), 0))}
            </td>
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatCurrency(summaryList.value.reduce((sum, row) => sum + (parseFloat(row.total_debit_amount) || 0), 0))}
            </td>
            
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatNumber(summaryList.value.reduce((sum, row) => sum + (parseFloat(row.total_credit_quantity) || 0), 0))}
            </td>
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatCurrency(summaryList.value.reduce((sum, row) => sum + (parseFloat(row.total_credit_amount) || 0), 0))}
            </td>
            
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatNumber(summaryList.value.reduce((sum, row) => sum + (parseFloat(row.balance_quantity) || 0), 0))}
            </td>
            <td style="border: 1px solid #ccc; padding: 6px; text-align: right;">
              ${formatCurrency(summaryList.value.reduce((sum, row) => sum + (parseFloat(row.balance_amount) || 0), 0))}
            </td>
          </tr>
        </tfoot>
      </table>
    `
    
    // 写入打印窗口内容
    printDocument.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>生产成本汇总统计表</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 20px;
            }
            .print-header {
              text-align: center;
              margin-bottom: 20px;
            }
            .print-title {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .print-subtitle {
              font-size: 12px;
              color: #666;
            }
            .print-info {
              display: flex;
              justify-content: space-between;
              margin-bottom: 20px;
              font-size: 12px;
            }
            table {
              border-collapse: collapse;
              width: 100%;
            }
            th, td {
              border: 1px solid #ccc;
              padding: 6px;
              text-align: left;
            }
            th {
              background-color: #f5f7fa;
              font-weight: bold;
            }
            tfoot td {
              background-color: #f5f7fa;
              font-weight: bold;
            }
            @media print {
              @page {
                margin: 15mm;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-header">
            <div class="print-title">生产成本汇总统计表</div>
            <div class="print-subtitle">Raw Material Summary Statement</div>
          </div>
          
          <div class="print-info">
            <div>打印时间: ${new Date().toLocaleDateString('zh-CN')} ${new Date().toLocaleTimeString('zh-CN')}</div>
            <div>总计: ${summaryList.value.length} 种产品</div>
          </div>
          
          ${tableHTML}
        </body>
      </html>
    `)
  }
  
  printDocument.close()
  printWindow.focus()
  printWindow.print()
  printWindow.close()
}

// 分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  searchData()
}

// 页码变化
const handleCurrentChange = (page) => {
  currentPage.value = page
  searchData()
}

// 合计行计算
const getSummaries = (param) => {
  const { columns, data } = param
  const sums = []
  
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    
    if (index === 5) { // 借方数量列
      const values = data.map(item => parseFloat(item.debit_quantity) || 0)
      sums[index] = formatNumber(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 7) { // 借方金额列
      const values = data.map(item => parseFloat(item.debit_amount) || 0)
      sums[index] = formatCurrency(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 8) { // 贷方数量列
      const values = data.map(item => parseFloat(item.credit_quantity) || 0)
      sums[index] = formatNumber(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 10) { // 贷方金额列
      const values = data.map(item => parseFloat(item.credit_amount) || 0)
      sums[index] = formatCurrency(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 11) { // 期末结存数量列
      const values = data.map(item => parseFloat(item.balance_quantity) || 0)
      sums[index] = formatNumber(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 13) { // 期末结存金额列
      const values = data.map(item => parseFloat(item.balance_amount) || 0)
      sums[index] = formatCurrency(values.reduce((prev, curr) => prev + curr, 0))
    } else {
      sums[index] = ''
    }
  })
  
  return sums
}

// 汇总表合计行计算
const getSummarySummaries = (param) => {
  const { columns, data } = param
  const sums = []
  
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    
    if (index === 5) { // 借方数量列
      const values = data.map(item => parseFloat(item.total_debit_quantity) || 0)
      sums[index] = formatNumber(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 6) { // 借方金额列
      const values = data.map(item => parseFloat(item.total_debit_amount) || 0)
      sums[index] = formatCurrency(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 7) { // 贷方数量列
      const values = data.map(item => parseFloat(item.total_credit_quantity) || 0)
      sums[index] = formatNumber(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 8) { // 贷方金额列
      const values = data.map(item => parseFloat(item.total_credit_amount) || 0)
      sums[index] = formatCurrency(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 9) { // 期末结存数量列
      const values = data.map(item => parseFloat(item.balance_quantity) || 0)
      sums[index] = formatNumber(values.reduce((prev, curr) => prev + curr, 0))
    } else if (index === 10) { // 期末结存金额列
      const values = data.map(item => parseFloat(item.balance_amount) || 0)
      sums[index] = formatCurrency(values.reduce((prev, curr) => prev + curr, 0))
    } else {
      sums[index] = ''
    }
  })
  
  return sums
}

// Tab 切换处理
const handleTabChange = (tabName) => {
  if (tabName === 'summary' && summaryList.value.length === 0) {
    fetchSummaryData()
  }
}

// 页面加载时初始化数据
onMounted(() => {
  searchData()
})
</script>

<style scoped>
.raw-material-details-container {
  padding: 20px;
  background-color: #f5f5f5;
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

.header-actions {
  display: flex;
  gap: 10px;
}

.search-card {
  margin-bottom: 20px;
}

.search-form {
  margin: 0;
}

.stats-summary {
  margin-bottom: 20px;
}

.summary-card {
  height: 80px;
}

.summary-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
}

.summary-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 5px;
}

.summary-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
}

.material-tabs {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-info {
  font-size: 14px;
  color: #909399;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 打印样式 */
@media print {
  .header-actions,
  .search-card,
  .stats-summary,
  .el-pagination,
  .material-tabs .el-tabs__header {
    display: none !important;
  }
  
  .raw-material-details-container {
    padding: 0;
    background-color: white;
  }
  
  .el-table {
    width: 100% !important;
  }
}

/* 表格样式优化 */
:deep(.el-table .el-table__header-wrapper) {
  background-color: #fafafa;
}

:deep(.el-table th) {
  background-color: #fafafa;
  color: #333;
  font-weight: 600;
}

:deep(.el-table td) {
  padding: 8px 0;
}

:deep(.el-table .el-table__footer-wrapper td) {
  background-color: #f5f7fa;
  font-weight: bold;
  color: #303133;
}
</style>