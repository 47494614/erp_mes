/**
 * 路由权限映射表
 * 定义每个路由路径对应的权限标识
 */

export const routePermissionMap = {
  // 数据看板
  '/': 'dashboard',
  '/dashboard': 'dashboard',
  
  // 生产管理
  '/production': 'production',
  '/production/plan': 'production:plan',
  '/production/task': 'production:task',
  '/production/process': 'production:process',
  '/production/report': 'production:report',
  '/production/workerWage': 'production:workerWage',
  '/production/statistics': 'production:statistics',
  
  // 设备管理
  '/equipment': 'equipment',
  
  // 基础资料
  '/baseData': 'basedata',
  '/baseData/materials': 'basedata:materials',
  '/baseData/boms': 'basedata:boms',
  '/baseData/customerscate': 'basedata:customerscate',
  '/baseData/customers': 'basedata:customers',
  '/baseData/supplierscate': 'basedata:supplierscate',
  '/baseData/suppliers': 'basedata:suppliers',
  '/baseData/categories': 'basedata:categories',
  '/baseData/units': 'basedata:units',
  '/baseData/locations': 'basedata:locations',
  '/baseData/stagecate': 'basedata:stagecate',
  '/baseData/stage': 'basedata:stage',
  '/baseData/process-templates': 'basedata:processTemplates',
  '/baseData/properties': 'basedata:properties',
  '/baseData/cost-types': 'basedata:costTypes',
  
  // 库存管理
  '/inventory': 'inventory',
  '/inventory/stock': 'inventory:stock',
  '/inventory/inbound': 'inventory:inbound',
  '/inventory/outbound': 'inventory:outbound',
  '/inventory/transfer': 'inventory:transfer',
  '/inventory/check': 'inventory:check',
  '/inventory/inventory-report': 'inventory:inventoryReport',
  '/inventory/transaction': 'inventory:transaction',
  '/inventory/profit-report': 'inventory:profitReport',
  '/inventory/loss-report': 'inventory:lossReport',
  
  // 采购管理
  '/purchase': 'purchase',
  '/purchase/requisitions': 'purchase:requisitions',
  '/purchase/orders': 'purchase:orders',
  '/purchase/purchase-receipts': 'purchase:purchaseReceipts',
  '/purchase/returns': 'purchase:returns',
  '/purchase/processing': 'purchase:processing',
  '/purchase/processing-receipts': 'purchase:processingReceipts',
  '/purchase/purchase-reports': 'purchase:purchaseReports',
  
  // 销售管理
  '/sales': 'sales',
  '/sales/orders': 'sales:orders',
  '/sales/salesOutbound': 'sales:salesOutbound',
  '/sales/returns': 'sales:returns',
  '/sales/exchanges': 'sales:exchanges',
  '/sales/quotations': 'sales:quotations',
  '/sales/statistics': 'sales:statistics',
  
  // 财务管理
  '/finance': 'finance',
  '/finance/ar/invoices': 'finance:arInvoices',
  '/finance/ap/payments': 'finance:apPayments',
  '/finance/assets/list': 'finance:assetsList',
  '/finance/assets/categories': 'finance:assetsCategories',
  '/finance/material/raw': 'finance:materialRaw',
  '/finance/material/turnover': 'finance:materialTurnover',
  '/finance/material/inventorypro': 'finance:materialInventorypro',
  '/finance/material/productcost': 'finance:materialProductcost',
  '/finance/expenses': 'finance:expenses',
  '/finance/revenue': 'finance:revenue',
  
  // 质量管理
  '/quality': 'quality',
  '/quality/incoming': 'quality:incoming',
  '/quality/final': 'quality:final',
  '/quality/inspection-items': 'quality:inspectionItems',
  '/quality/templates': 'quality:templates',
  '/quality/traceability': 'quality:traceability',
  
  // 人力资源
  '/hr': 'hr',
  '/hr/staff': 'hr:staff',
  '/hr/attendance': 'hr:attendance',
  '/hr/salary': 'hr:salary',
  '/hr/recruitment': 'hr:recruitment',
  '/hr/training': 'hr:training',
  '/hr/performance': 'hr:performance',
  
    // 系统管理
    '/system': 'system',
    '/system/users': 'system:users',
    '/system/roles': 'system:roles',
    '/system/menus': 'system:menus',
    '/system/departments': 'system:departments',
    '/system/permissions': 'system:permissions',
    '/system/staff': 'system:staff',
    '/system/post': 'system:post',
  
  // 个人中心
  '/profile': 'profile'
}

/**
 * 检查用户是否有访问指定路由的权限
 * @param {string} path - 路由路径
 * @param {Object} user - 用户对象
 * @returns {boolean} 是否有权限
 */
export function checkRoutePermission(path, user) {
  // 管理员拥有所有权限
  // const isAdmin = user?.roles?.some(role => 
  //   role.code === 'ADMIN' || role.name === '管理员' || role.name === 'admin'
  // )
  const isAdmin = user?.role=='admin' || user.id ===1;
  if (isAdmin) {
    return true
  }
  
  // 获取用户权限列表
  const userPermissions = user?.rolePermissions || []
  
  // 如果没有权限数据，拒绝访问
  if (!userPermissions || userPermissions.length === 0) {
    return false
  }
  return userPermissions.some(up => 
    up.permission === path || 
    up.path === path || 
    up.permission?.startsWith(`${path}:`) || 
    up.path?.startsWith(`${path}:`)
  )
  // 获取路由需要的权限标识
  const requiredPermission = routePermissionMap[path]
  
  // 如果没有定义权限要求，默认允许访问（仅用于特殊情况）
  if (!requiredPermission) {
    return true
  }
  
  // 检查用户是否有该权限（支持精确匹配和前缀匹配）
  return userPermissions.some(up => 
    up.permission === requiredPermission || 
    up.path === requiredPermission || 
    up.permission?.startsWith(`${requiredPermission}:`) || 
    up.path?.startsWith(`${requiredPermission}:`)
  )
}

/**
 * 动态添加路由权限映射
 * @param {string} path - 路由路径
 * @param {string} permission - 权限标识
 */
export function addRoutePermission(path, permission) {
  routePermissionMap[path] = permission
}

/**
 * 批量添加路由权限映射
 * @param {Object} mappings - 路径和权限的映射对象
 */
export function addRoutePermissions(mappings) {
  Object.assign(routePermissionMap, mappings)
}

export default {
  routePermissionMap,
  checkRoutePermission,
  addRoutePermission,
  addRoutePermissions
}