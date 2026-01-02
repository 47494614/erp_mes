# 路由权限控制说明

## 概述

本系统实现了完整的路由级权限控制，防止用户直接在浏览器地址栏输入URL访问没有权限的页面。

## 实现原理

### 1. 路由守卫
在 `router/index.js` 中配置了全局路由守卫 `router.beforeEach`，每次路由跳转前都会进行权限检查。

### 2. 权限映射表
在 `utils/routePermissions.js` 中维护了路由路径与权限标识的映射关系：

```javascript
export const routePermissionMap = {
  '/': 'dashboard',
  '/production': 'production',
  '/production/plan': 'production:plan',
  // ... 更多路由映射
}
```

### 3. 权限检查逻辑
- **管理员特权**：管理员角色（code为'ADMIN'或name为'管理员'）拥有所有权限
- **权限匹配**：支持精确匹配和前缀匹配
- **权限前缀**：支持 `module:action` 格式的权限标识

## 权限检查流程

```mermaid
graph TD
    A[用户访问路由] --> B{检查是否需要登录}
    B -->|是| C{用户已登录?}
    B -->|否| D[允许访问]
    C -->|否| E[跳转到登录页]
    C -->|是| F{权限数据已加载?}
    F -->|否| G[加载用户权限数据]
    F -->|是| H[检查路由权限]
    G --> H
    H --> I{有权限访问?}
    I -->|是| J[允许访问]
    I -->|否| K[显示错误信息]
    K --> L[跳转到有权限的页面]
```

## 配置说明

### 添加新的路由权限映射

在 `routePermissionMap` 中添加新的映射：

```javascript
// 在 utils/routePermissions.js 中
export const addRoutePermission = (path, permission) => {
  routePermissionMap[path] = permission
}

// 使用示例
addRoutePermission('/new/module', 'newModule:view')
```

### 批量添加路由权限映射

```javascript
import { addRoutePermissions } from '../utils/routePermissions'

const newMappings = {
  '/report/sales': 'report:sales',
  '/report/inventory': 'report:inventory'
}

addRoutePermissions(newMappings)
```

## 权限标识命名规范

建议采用 `模块:操作` 的格式：

- `dashboard` - 数据看板
- `production:plan` - 生产计划
- `production:task` - 生产任务
- `basedata:materials` - 基础资料-物料管理
- `system:users` - 系统管理-用户管理
- `system:users:add` - 系统管理-用户新增

## 使用示例

### 1. 基本权限检查

系统会自动检查用户是否有访问目标路由的权限：

```javascript
// 用户访问 /production/plan
// 系统检查用户是否有 'production:plan' 权限
```

### 2. 权限前缀匹配

如果用户有 `production:*` 权限，可以访问所有生产相关页面：

```javascript
// 用户权限: ['production:*']
// 可访问: /production, /production/plan, /production/task 等
```

### 3. 页面内权限控制

除了路由级权限，页面内还可以使用 `v-permission` 指令：

```vue
<template>
  <el-button v-permission="'production:plan:add'">
    新增计划
  </el-button>
</template>
```

## 安全特性

1. **路由级拦截**：防止直接URL访问
2. **权限数据验证**：确保权限数据加载完成
3. **友好错误提示**：无权限时显示明确提示
4. **智能跳转**：自动跳转到用户有权限的页面
5. **管理员特权**：管理员拥有所有权限

## 常见问题

### Q: 用户直接访问URL时会发生什么？
A: 系统会检查用户权限，如果没有权限则显示错误信息并跳转到有权限的页面。

### Q: 如何为管理员绕过权限检查？
A: 系统自动识别管理员角色（code为'ADMIN'或name为'管理员'），管理员拥有所有权限。

### Q: 权限检查支持哪些匹配方式？
A: 支持精确匹配、前缀匹配和通配符匹配。

### Q: 如何调试权限问题？
A: 检查浏览器控制台的权限日志，确认用户的 `rolePermissions` 数据和路由映射配置。

## 最佳实践

1. **统一权限命名**：遵循 `模块:操作` 规范
2. **权限粒度控制**：合理设计权限粒度，避免过细或过粗
3. **权限缓存**：合理缓存权限数据，避免重复请求
4. **日志记录**：记录权限检查日志，便于问题排查
5. **用户友好**：提供清晰的权限错误提示