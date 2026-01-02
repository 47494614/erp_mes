/**
 * 获取检验类型文本
 * @param {string} type 检验类型
 * @returns {string} 检验类型的中文文本
 */
export const getInspectionTypeText = (type) => {
  // 类型显示文本 - 扩展版本
  const typeDisplayMap = {
    'visual': '外观检查',
    'dimension': '尺寸检查',
    'dimensional': '尺寸测量',
    'quantity': '数量检查',
    'function': '功能检查',
    'functional': '功能测试',
    'weight': '重量检查',
    'performance': '性能检查',
    'material': '材料检查',
    'safety': '安全检查',
    'electrical': '电气检查',
    'environmental': '环境测试',
    'chemical': '化学分析',
    'mechanical': '机械性能',
    'thermal': '热性能测试',
    'pressure': '压力测试',
    'torque': '扭矩测试',
    'hardness': '硬度测试',
    'surface': '表面检查',
    'coating': '涂层检查',
    'welding': '焊接检查',
    'assembly': '装配检查',
    'other': '其他检查'
  }
  
  // 返回对应的显示文本
  return typeDisplayMap[type] || type || '其他检查'
}

/**
 * 获取检验状态类型（用于tag颜色）
 * @param {string} status 检验状态
 * @returns {string} 状态类型
 */
export const getStatusType = (status) => {
  const statusMap = {
    pending: 'info',
    in_progress: 'warning',
    passed: 'success',
    failed: 'danger',
    review: 'warning',
    partial: 'warning',
    rework: 'info',
    cancelled: 'info',
    exempted: 'success'
  }
  return statusMap[status] || 'info'
}

/**
 * 获取检验状态文本
 * @param {string} status 检验状态
 * @returns {string} 状态文本
 */
export const getStatusText = (status) => {
  const statusMap = {
    pending: '待检验',
    in_progress: '检验中',
    passed: '合格',
    failed: '不合格',
    review: '复检',
    partial: '部分合格',
    rework: '返工',
    cancelled: '已取消',
    exempted: '免检'
  }
  return statusMap[status] || status || '未知'
} 