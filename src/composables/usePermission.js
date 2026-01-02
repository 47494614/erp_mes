import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'

/**
 * 权限控制组合式函数
 * 提供菜单级别和按钮级别的权限控制功能
 */
export function usePermission() {
  const authStore = useAuthStore()

  /**
   * 检查用户是否有指定权限
   * @param {string|Array} permission - 权限标识或权限标识数组
   * @returns {boolean} 是否有权限
   */
  const hasPermission = (permission) => {
    if (!permission) return true
    if (!authStore.isAuthenticated) return false
    
    // 检查是否为管理员，管理员拥有所有权限
    const isAdmin = authStore.user?.role=='admin' || authStore.user?.id ===1;
    if (isAdmin) {
      return true // 管理员拥有所有权限
    }
    
    const userPermissions = authStore.user?.rolePermissions || []
    
    if (Array.isArray(permission)) {
      return permission.some(p => 
        userPermissions.some(up => 
          up.permission === p || 
          up.path === p || 
          up.permission?.startsWith(`${p}:`) || 
          up.path?.startsWith(`${p}:`)
        )
      )
    }
    
    // 检查权限字段或路径字段，支持权限前缀匹配
    return userPermissions.some(up => 
      up.permission === permission || 
      up.path === permission || 
      up.permission?.startsWith(`${permission}:`) || 
      up.path?.startsWith(`${permission}:`)
    )
  }

  /**
   * 检查菜单权限（包括查看权限）
   * @param {string} menuPermission - 菜单权限标识
   * @returns {boolean} 是否有菜单访问权限
   */
  const hasMenuPermission = (menuPermission) => {
    return hasPermission(menuPermission) || hasPermission(`${menuPermission}:view`)
  }

  /**
   * 检查按钮权限
   * @param {string} menuPermission - 菜单权限标识
   * @param {string} action - 操作类型（add, edit, delete, export, import等）
   * @returns {boolean} 是否有按钮权限
   */
  const hasButtonPermission = (menuPermission, action) => {
    
    const isAdmin = authStore.user?.role=='admin' || authStore.user?.id ===1;
    if (isAdmin) {
      return true // 管理员拥有所有权限
    }
    return hasPermission(`${menuPermission}:${action}`)
  }

  /**
   * 过滤有权限的菜单
   * @param {Array} menus - 菜单数组
   * @returns {Array} 过滤后的菜单数组
   */
  const filterMenusByPermission = (menus) => {
    if (!menus || !Array.isArray(menus)) return []
    
    const filterMenuItems = (items) => {
      return items
        .filter(item => {
          // 目录类型检查是否有子菜单权限
          if (item.type === 0) {
            return true // 目录暂时不过滤，让子菜单决定
          }
          // 菜单类型检查访问权限
          if (item.type === 1) {
            return hasMenuPermission(item.permission) || hasPermission(item.permission)
          }
          // 按钮类型不显示在菜单中
          if (item.type === 2) {
            return false
          }
          return true
        })
        .map(item => {
          // 如果有子菜单，递归过滤
          if (item.children && item.children.length > 0) {
            const filteredChildren = filterMenuItems(item.children)
            // 如果是目录且没有有权限的子菜单，则不显示该目录
            if (item.type === 0 && filteredChildren.length === 0) {
              return null
            }
            return {
              ...item,
              children: filteredChildren
            }
          }
          return item
        })
        .filter(item => item !== null)
    }
    
    return filterMenuItems(menus)
  }

  /**
   * 获取用户角色的CRUD权限状态
   * @param {string} menuPermission - 菜单权限标识
   * @returns {Object} CRUD权限状态对象
   */
  const getCrudPermissions = (menuPermission) => {
    return {
      canAdd: hasButtonPermission(menuPermission, 'add'),
      canEdit: hasButtonPermission(menuPermission, 'edit'),
      canDelete: hasButtonPermission(menuPermission, 'delete'),
      canView: hasMenuPermission(menuPermission),
      canExport: hasButtonPermission(menuPermission, 'export'),
      canImport: hasButtonPermission(menuPermission, 'import'),
      canPrint: hasButtonPermission(menuPermission, 'print'),
      canAudit: hasButtonPermission(menuPermission, 'audit'),
      canSubmit: hasButtonPermission(menuPermission, 'submit'),
      canCancel: hasButtonPermission(menuPermission, 'cancel')
    }
  }

  return {
    // 基础权限检查
    hasPermission,
    hasMenuPermission,
    hasButtonPermission,
    
    // 菜单过滤
    filterMenusByPermission,
    
    // 权限状态对象
    getCrudPermissions
  }
}

/**
 * 权限指令 - 用于元素级别的权限控制
 * 使用方式：v-permission="'system:user:add'"
 */
export const permissionDirective = {
  mounted(el, binding) {
    const { hasPermission } = usePermission()
    const permission = binding.value
    
    if (!hasPermission(permission)) {
      el.style.display = 'none'
    }
  },
  updated(el, binding) {
    const { hasPermission } = usePermission()
    const permission = binding.value
    
    if (!hasPermission(permission)) {
      el.style.display = 'none'
    } else {
      el.style.display = ''
    }
  }
}

/**
 * 角色指令 - 用于角色级别的权限控制
 * 使用方式：v-role="'SUPER_ADMIN'"
 */
export const roleDirective = {
  mounted(el, binding) {
    const authStore = useAuthStore()
    const requiredRole = binding.value
    
    if (!authStore.user?.roles?.some(role => role.code === requiredRole)) {
      el.style.display = 'none'
    }
  },
  updated(el, binding) {
    const authStore = useAuthStore()
    const requiredRole = binding.value
    
    if (!authStore.user?.roles?.some(role => role.code === requiredRole)) {
      el.style.display = 'none'
    } else {
      el.style.display = ''
    }
  }
}