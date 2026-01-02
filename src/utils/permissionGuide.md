# 权限控制系统使用指南

## 概述

本系统实现了完整的权限控制体系，包括菜单级别和按钮级别的权限控制，支持基于角色和权限的灵活访问控制。

## 权限数据结构

### 用户权限数据格式
```javascript
user: {
  id: 1,
  username: 'admin',
  roles: [
    { id: 1, name: '管理员', code: 'ADMIN' }
  ],
  rolePermissions: [
    { permission: 'system:users:add', path: '/system/users/add' },
    { permission: 'system:users:edit', path: '/system/users/edit' },
    { permission: 'system:users:delete', path: '/system/users/delete' },
    { permission: 'system:users:view', path: '/system/users/view' }
  ]
}
```

### 权限命名规范
- **模块权限**: `module:view` (如: `system:users`)
- **操作权限**: `module:resource:action` (如: `system:users:add`)
- **常用操作类型**: `add`, `edit`, `delete`, `view`, `export`, `import`, `print`, `audit`, `submit`, `cancel`

## 使用方式

### 1. 指令方式 (推荐)

#### v-permission 指令
```vue
<template>
  <!-- 单个权限控制 -->
  <el-button v-permission="'system:users:add'">新增用户</el-button>
  
  <!-- 多个权限控制（满足其中一个即可） -->
  <el-button v-permission="['system:users:add', 'hr:staff:add']">
    新增操作
  </el-button>
  
  <!-- 菜单权限控制 -->
  <el-menu-item v-permission="'system:users:view'" index="/system/users">
    用户管理
  </el-menu-item>
</template>
```

#### v-role 指令
```vue
<template>
  <!-- 基于角色的控制 -->
  <el-button v-role="'ADMIN'">管理员专用</el-button>
  <el-button v-role="'MANAGER'">经理专用</el-button>
</template>
```

### 2. 组合式函数方式

```vue
<script setup>
import { usePermission } from '@/composables/usePermission'

const { 
  hasPermission, 
  hasMenuPermission, 
  hasButtonPermission,
  getCrudPermissions 
} = usePermission()

// 检查单个权限
const canAddUser = hasPermission('system:users:add')

// 检查菜单权限（包括:view权限）
const canViewUserMenu = hasMenuPermission('system:users')

// 检查按钮权限
const canEditUser = hasButtonPermission('system:users', 'edit')

// 获取完整的CRUD权限状态
const userPermissions = getCrudPermissions('system:users')
// userPermissions = {
//   canAdd: true,
//   canEdit: true,
//   canDelete: false,
//   canView: true,
//   canExport: true,
//   canImport: false,
//   canPrint: true,
//   canAudit: false,
//   canSubmit: true,
//   canCancel: true
// }
</script>

<template>
  <el-button v-if="canAddUser">新增用户</el-button>
  <el-button v-if="userPermissions.canEdit">编辑用户</el-button>
  <el-button v-if="userPermissions.canDelete">删除用户</el-button>
</template>
```

### 3. 路由守卫 (可选)

在路由配置中添加权限检查：

```javascript
// router/index.js
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const { hasMenuPermission } = usePermission()
  
  // 检查路由是否需要权限
  if (to.meta.requiresPermission && !hasMenuPermission(to.meta.permission)) {
    next('/403') // 无权限页面
  } else {
    next()
  }
})
```

## 实际应用场景

### 1. 动态菜单控制

```vue
<!-- Layout.vue -->
<template>
  <el-menu>
    <template v-for="menu in filteredMenus" :key="menu.id">
      <el-menu-item 
        v-if="menu.type === 1 && hasMenuPermission(menu.permission)" 
        :index="`/${menu.path}`"
      >
        {{ menu.name }}
      </el-menu-item>
      
      <el-sub-menu 
        v-else-if="menu.type === 0 && hasVisibleChildren(menu)" 
        :index="`/${menu.path}`"
      >
        <template #title>{{ menu.name }}</template>
        <el-menu-item 
          v-for="submenu in menu.children" 
          :key="submenu.id"
          v-if="hasMenuPermission(submenu.permission)"
          :index="`/${submenu.path}`"
        >
          {{ submenu.name }}
        </el-menu-item>
      </el-sub-menu>
    </template>
  </el-menu>
</template>
```

### 2. 表格操作按钮控制

```vue
<template>
  <el-table :data="tableData">
    <el-table-column label="操作" width="200">
      <template #default="{ row }">
        <el-button 
          size="small" 
          v-permission="'basedata:materials:view'"
          @click="handleView(row)"
        >
          查看
        </el-button>
        <el-button 
          size="small" 
          v-permission="'basedata:materials:edit'"
          @click="handleEdit(row)"
        >
          编辑
        </el-button>
        <el-button 
          size="small" 
          v-permission="'basedata:materials:delete'"
          @click="handleDelete(row)"
        >
          删除
        </el-button>
      </template>
    </el-table-column>
  </el-table>
</template>
```

### 3. 页面级权限控制

```vue
<template>
  <div>
    <!-- 有权限时显示内容 -->
    <div v-if="hasMenuPermission('hr:staff')">
      <!-- 页面内容 -->
    </div>
    
    <!-- 无权限时显示提示 -->
    <div v-else>
      <el-result
        icon="warning"
        title="权限不足"
        sub-title="您没有访问此页面的权限"
      />
    </div>
  </div>
</template>
```

## 权限配置示例

### 系统管理模块权限
```javascript
const systemPermissions = [
  'system:view',           // 系统管理菜单
  'system:users:add',     // 新增用户
  'system:users:edit',    // 编辑用户
  'system:users:delete',  // 删除用户
  'system:users:view',    // 查看用户
  'system:users:export',  // 导出用户
  'system:users:import',  // 导入用户
  'system:roles:add',     // 新增角色
  'system:roles:edit',    // 编辑角色
  'system:roles:delete',  // 删除角色
  'system:roles:view',    // 查看角色
  'system:permissions:add',    // 新增权限
  'system:permissions:edit',   // 编辑权限
  'system:permissions:delete', // 删除权限
  'system:permissions:view'    // 查看权限
]
```

### 生产管理模块权限
```javascript
const productionPermissions = [
  'production:view',         // 生产管理菜单
  'production:plan:add',     // 新增生产计划
  'production:plan:edit',    // 编辑生产计划
  'production:plan:delete',  // 删除生产计划
  'production:plan:view',    // 查看生产计划
  'production:plan:submit', // 提交生产计划
  'production:plan:audit',   // 审核生产计划
  'production:task:add',     // 新增生产任务
  'production:task:edit',    // 编辑生产任务
  'production:task:delete',  // 删除生产任务
  'production:task:view',    // 查看生产任务
  'production:task:submit',  // 提交生产任务
  'production:report:add',    // 新增生产报工
  'production:report:edit',   // 编辑生产报工
  'production:report:delete', // 删除生产报工
  'production:report:view'    // 查看生产报工
]
```

## 最佳实践

1. **权限设计原则**
   - 遵循最小权限原则，用户只获得完成任务所需的最小权限
   - 权限命名要清晰明了，便于理解和维护
   - 优先使用模块化权限命名，便于批量管理

2. **前端权限控制**
   - 前端权限控制主要是用户体验优化，真正的权限控制必须在后端实现
   - 使用指令方式进行简单权限控制
   - 使用组合式函数进行复杂权限逻辑处理

3. **性能优化**
   - 权限检查计算属性缓存结果，避免重复计算
   - 大量权限数据时考虑懒加载
   - 菜单权限过滤在 computed 中进行，自动响应权限变化

4. **错误处理**
   - 无权限访问时提供友好的提示信息
   - 权限变更后及时更新界面显示
   - 记录权限相关的操作日志

## 注意事项

1. **安全性**: 前端权限控制仅用于改善用户体验，真正的安全控制必须依赖后端验证
2. **数据同步**: 权限数据变更后需要及时更新前端权限状态
3. **缓存策略**: 合理使用权限数据缓存，避免频繁请求后端
4. **测试覆盖**: 确保各种权限场景都有对应的测试用例