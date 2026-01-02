# Admin 用户菜单显示指南

## 问题解决

现在 admin 用户应该能够看到所有菜单了！我已经对权限系统进行了以下优化：

### 🎯 **核心修改**

1. **管理员特权逻辑**
   ```javascript
   // 在 usePermission.js 中添加了管理员检查
   const isAdmin = authStore.user?.roles?.some(role => 
     role.code === 'ADMIN' || role.name === '管理员' || role.name === 'admin'
   )
   if (isAdmin) {
     return true // 管理员拥有所有权限
   }
   ```

2. **权限指令优化**
   - `v-permission` 指令现在也会检查管理员身份
   - 管理员可以直接看到所有按钮和菜单项

3. **开发环境测试工具**
   - 在用户下拉菜单中添加了用户切换功能
   - 可以快速在管理员和普通用户之间切换测试

### 🔧 **使用方法**

#### 方法1: 设置正确的用户角色
确保用户数据包含管理员角色：
```javascript
{
  username: 'admin',
  roles: [
    { id: 1, name: '管理员', code: 'ADMIN' }
  ]
}
```

#### 方法2: 开发环境快速切换
在开发环境中，点击右上角用户头像下拉菜单：
- **切换为管理员** - 显示所有菜单
- **切换为普通用户** - 只显示有限菜单

#### 方法3: 手动设置管理员数据
```javascript
// 在控制台中执行
import { adminUserData } from './utils/initAdminUser.js'
localStorage.setItem('user', JSON.stringify(adminUserData))
localStorage.setItem('token', 'admin-token-demo')
window.location.reload()
```

### 📋 **验证步骤**

1. **检查用户角色**
   ```javascript
   // 在浏览器控制台执行
   const user = JSON.parse(localStorage.getItem('user'))
   console.log('用户角色:', user.roles)
   ```

2. **检查权限过滤**
   ```javascript
   // 在组件中检查
   const { hasPermission } = usePermission()
   console.log('是否有系统管理权限:', hasPermission('system:users:add'))
   ```

3. **验证菜单显示**
   - 管理员应该看到所有10个主菜单模块
   - 每个模块下的子菜单都应该显示

### 🎨 **权限命名规范**

系统使用以下权限命名规范：
- **模块权限**: `module:view` (如: `system:users`)
- **操作权限**: `module:resource:action` (如: `system:users:add`)
- **管理员特权**: 角色代码为 'ADMIN' 自动获得所有权限

### 🔍 **调试技巧**

1. **查看当前用户权限**
   ```javascript
   const user = JSON.parse(localStorage.getItem('user'))
   console.log('用户权限列表:', user.rolePermissions)
   ```

2. **检查菜单过滤结果**
   ```javascript
   // 在 Layout.vue 的 computed 中
   console.log('过滤后的菜单:', filteredMenus.value)
   ```

3. **验证权限检查逻辑**
   ```javascript
   const { hasPermission } = usePermission()
   console.log('管理员检查:', hasPermission('any:permission'))
   // 管理员应该返回 true
   ```

### 🚀 **预期效果**

✅ **管理员用户应该看到：**
- 数据看板
- 生产管理（6个子菜单）
- 基础资料（11个子菜单）
- 库存管理（6个子菜单）
- 采购管理（5个子菜单）
- 销售管理（5个子菜单）
- 财务管理（5个子菜单）
- 质量管理（5个子菜单）
- 人力资源（6个子菜单）
- 系统管理（5个子菜单）

✅ **所有操作按钮都应该可见**，包括：
- 新增、编辑、删除按钮
- 导入、导出、打印按钮
- 审核、提交、撤销按钮

### 📞 **如果仍有问题**

1. 检查浏览器控制台是否有错误信息
2. 确认用户角色设置正确
3. 验证权限数据格式
4. 重新加载页面重置权限状态

现在 admin 用户应该能正常显示所有菜单和功能了！