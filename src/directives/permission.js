import { useAuthStore } from '../stores/auth'

/**
 * 权限指令 - 用于元素级别的权限控制
 * 使用方式：v-permission="'system:user:add'"
 */
export const permissionDirective = {
  mounted(el, binding) {
    const authStore = useAuthStore()
    const permission = binding.value
    
    if (!hasPermission(permission, authStore)) {
      el.style.display = 'none'
    }
  },
  updated(el, binding) {
    const authStore = useAuthStore()
    const permission = binding.value
    
    if (!hasPermission(permission, authStore)) {
      el.style.display = 'none'
    } else {
      el.style.display = ''
    }
  }
}

/**
 * 角色指令 - 用于角色级别的权限控制
 * 使用方式：v-role="'ADMIN'"
 */
export const roleDirective = {
  mounted(el, binding) {
    const authStore = useAuthStore()
    const requiredRole = binding.value
    
    if (!hasRole(requiredRole, authStore)) {
      el.style.display = 'none'
    }
  },
  updated(el, binding) {
    const authStore = useAuthStore()
    const requiredRole = binding.value
    
    if (!hasRole(requiredRole, authStore)) {
      el.style.display = 'none'
    } else {
      el.style.display = ''
    }
  }
}

/**
 * 检查权限
 * @param {string|Array} permission - 权限标识或权限标识数组
 * @param {Object} authStore - 认证store
 * @returns {boolean} 是否有权限
 */
function hasPermission(permission, authStore) {
  if (!permission) return true
  if (!authStore.isAuthenticated) return false
  
  // 检查是否为管理员，管理员拥有所有权限
  const isAdmin = authStore.user?.roles?.some(role => 
    role.code === 'ADMIN' || role.name === '管理员' || role.name === 'admin'
  )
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
 * 检查角色
 * @param {string} role - 角色标识
 * @param {Object} authStore - 认证store
 * @returns {boolean} 是否有角色
 */
function hasRole(role, authStore) {
  if (!role) return true
  if (!authStore.isAuthenticated) return false
  
  return authStore.user?.roles?.some(r => r.code === role || r.name === role)
}