import request from '@/utils/request'

const receivablesApi = {
  // 获取仪表板汇总数据
  getDashboardSummary() {
    return request({
      url: '/finance/ar/dashboard/summary',
      method: 'get'
    })
  },

  // 获取应收账款列表
  getReceivablesList(params) {
    return request({
      url: '/finance/ar/receivables',
      method: 'get',
      params
    })
  },

  // 新增应收账款
  createReceivable(data) {
    return request({
      url: '/finance/ar/receivables',
      method: 'post',
      data
    })
  },

  // 更新应收账款
  updateReceivable(id, data) {
    return request({
      url: `/finance/ar/receivables/${id}`,
      method: 'put',
      data
    })
  },

  // 删除应收账款
  deleteReceivable(id) {
    return request({
      url: `/finance/ar/receivables/${id}`,
      method: 'delete'
    })
  },

  // 获取应收账款详情
  getReceivableDetail(id) {
    return request({
      url: `/finance/ar/receivables/${id}`,
      method: 'get'
    })
  },

  // 记录收款
  recordPayment(data) {
    return request({
      url: '/finance/ar/receivables/payment',
      method: 'post',
      data
    })
  },

  // 获取客户列表
  getCustomers() {
    return request({
      url: '/finance/ar/customers',
      method: 'get'
    })
  },

  // 获取未收款应收列表
  getUnpaidReceivables() {
    return request({
      url: '/finance/ar/receivables/unpaid',
      method: 'get'
    })
  },

  // 导出应收账款
  exportReceivables(params) {
    return request({
      url: '/finance/ar/receivables_export',
      method: 'get',
      params,
      responseType: 'blob'
    })
  },

  // 获取账龄分析
  getAgingAnalysis(params) {
    return request({
      url: '/finance/ar/analysis/aging',
      method: 'get',
      params
    })
  },

  // 获取收款趋势
  getCollectionTrend(params) {
    return request({
      url: '/finance/ar/analysis/trend',
      method: 'get',
      params
    })
  },

  // 获取TOP客户
  getTopCustomers(params) {
    return request({
      url: '/finance/ar/customers/top',
      method: 'get',
      params
    })
  },

  // 获取DSO数据
  getDSO(params) {
    return request({
      url: '/finance/ar/analysis/dso',
      method: 'get',
      params
    })
  },

  // 获取坏账准备
  getBadDebtProvision() {
    return request({
      url: '/finance/ar/analysis/bad-debt',
      method: 'get'
    })
  },

  // 获取逾期预警
  getOverdueWarnings() {
    return request({
      url: '/finance/ar/warnings/overdue',
      method: 'get'
    })
  },

  // 导出仪表板报表
  exportDashboardReport() {
    return request({
      url: '/finance/ar/dashboard/export',
      method: 'get',
      responseType: 'blob'
    })
  },

  // 获取应收账款详情（包含收款明细）
  getReceivableWithPayments(id) {
    return request({
      url: `/finance/ar/receivables/${id}/payments`,
      method: 'get'
    })
  },

  // 更新应收账款（详情页）
  updateReceivableDetail(id, data) {
    return request({
      url: `/finance/ar/receivables/${id}/detail`,
      method: 'put',
      data
    })
  },

  // 导出应收账款明细（包含收款明细）
  exportReceivablesWithDetails(params) {
    return request({
      url: '/finance/ar/receivables/export/detailed',
      method: 'get',
      params,
      responseType: 'blob'
    })
  }
}

export default receivablesApi