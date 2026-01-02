<template>
  <div class="permission-example">
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>权限控制示例</h3>
          <span class="subtitle">演示如何使用按钮级别的权限控制</span>
        </div>
      </template>

      <!-- 权限操作组示例 -->
      <div class="example-section">
        <h4>1. 权限操作组（推荐）</h4>
        <p class="description">使用 PermissionActionGroup 组件快速创建权限控制的按钮组</p>
        
        <PermissionActionGroup
          base-permission="system:user"
          :selection="selectedUsers"
          @add="handleAdd"
          @edit="handleEdit"
          @delete="handleDelete"
          @view="handleView"
          @export="handleExport"
          @import="handleImport"
          :show-view="true"
          :show-export="true"
          :show-import="true"
        />
      </div>

      <!-- 单独权限按钮示例 -->
      <div class="example-section">
        <h4>2. 单独权限按钮</h4>
        <p class="description">使用 PermissionButton 组件控制单个按钮的显示</p>
        
        <div class="button-group">
          <PermissionButton
            permission="system:user:add"
            type="primary"
            button-text="新增用户"
            @click="handleAdd"
          />
          
          <PermissionButton
            permission="system:user:edit"
            type="warning"
            button-text="编辑用户"
            @click="handleEdit"
          />
          
          <PermissionButton
            permission="system:user:delete"
            type="danger"
            button-text="删除用户"
            @click="handleDelete"
          />
          
          <PermissionButton
            permission="system:user:export"
            type="success"
            button-text="导出用户"
            @click="handleExport"
          />
        </div>
      </div>

      <!-- 指令权限控制示例 -->
      <div class="example-section">
        <h4>3. 指令权限控制</h4>
        <p class="description">使用 v-permission 指令直接控制元素显示</p>
        
        <div class="button-group">
          <el-button 
            v-permission="'system:user:add'" 
            type="primary"
            @click="handleAdd"
          >
            新增用户（指令控制）
          </el-button>
          
          <el-button 
            v-permission="'system:user:edit'" 
            type="warning"
            @click="handleEdit"
          >
            编辑用户（指令控制）
          </el-button>
          
          <el-button 
            v-permission="'system:user:delete'" 
            type="danger"
            @click="handleDelete"
          >
            删除用户（指令控制）
          </el-button>
        </div>
      </div>

      <!-- 编程式权限控制示例 -->
      <div class="example-section">
        <h4>4. 编程式权限控制</h4>
        <p class="description">在代码中动态判断权限</p>
        
        <div class="permission-status">
          <el-tag :type="canAdd('system:user') ? 'success' : 'danger'">
            新增权限: {{ canAdd('system:user') ? '有' : '无' }}
          </el-tag>
          
          <el-tag :type="canEdit('system:user') ? 'success' : 'danger'">
            编辑权限: {{ canEdit('system:user') ? '有' : '无' }}
          </el-tag>
          
          <el-tag :type="canDelete('system:user') ? 'success' : 'danger'">
            删除权限: {{ canDelete('system:user') ? '有' : '无' }}
          </el-tag>
          
          <el-tag :type="canExport('system:user') ? 'success' : 'danger'">
            导出权限: {{ canExport('system:user') ? '有' : '无' }}
          </el-tag>
        </div>
        
        <div class="crud-permissions">
          <h5>CRUD 权限状态：</h5>
          <pre>{{ JSON.stringify(crudPermissions, null, 2) }}</pre>
        </div>
      </div>

      <!-- 示例数据表格 -->
      <div class="example-section">
        <h4>5. 实际应用示例</h4>
        <p class="description">模拟用户管理表格，展示权限控制的实际效果</p>
        
        <el-table
          :data="userTableData"
          @selection-change="handleSelectionChange"
          style="width: 100%"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="username" label="用户名" />
          <el-table-column prop="realName" label="真实姓名" />
          <el-table-column prop="email" label="邮箱" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <PermissionButton
                permission="system:user:view"
                type="text"
                size="small"
                @click="handleView(scope.row)"
              >
                查看
              </PermissionButton>
              
              <PermissionButton
                permission="system:user:edit"
                type="text"
                size="small"
                @click="handleEdit(scope.row)"
              >
                编辑
              </PermissionButton>
              
              <PermissionButton
                permission="system:user:delete"
                type="text"
                size="small"
                style="color: #f56c6c"
                @click="handleDelete(scope.row)"
              >
                删除
              </PermissionButton>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  PermissionActionGroup, 
  PermissionButton 
} from '../../components'
import { 
  usePermission,
  hasPermission,
  canAdd,
  canEdit,
  canDelete,
  canExport,
  getCrudPermissions
} from '../../composables/usePermission'

// 权限状态
const crudPermissions = computed(() => getCrudPermissions('system:user'))

// 选中的用户
const selectedUsers = ref([])

// 示例用户数据
const userTableData = ref([
  { id: 1, username: 'admin', realName: '管理员', email: 'admin@example.com' },
  { id: 2, username: 'user1', realName: '用户1', email: 'user1@example.com' },
  { id: 3, username: 'user2', realName: '用户2', email: 'user2@example.com' },
  { id: 4, username: 'user3', realName: '用户3', email: 'user3@example.com' }
])

// 选择变化处理
const handleSelectionChange = (selection) => {
  selectedUsers.value = selection
}

// 操作处理函数
const handleAdd = () => {
  ElMessage.success('新增用户操作')
}

const handleEdit = (user) => {
  const userInfo = user ? `用户: ${user.username}` : '编辑模式'
  ElMessage.info(`编辑用户 - ${userInfo}`)
}

const handleDelete = (users) => {
  const count = Array.isArray(users) ? users.length : 1
  ElMessage.warning(`删除 ${count} 个用户`)
}

const handleView = (user) => {
  ElMessage.info(`查看用户详情 - ${user.username}`)
}

const handleExport = () => {
  ElMessage.success('导出用户数据')
}

const handleImport = () => {
  ElMessage.info('导入用户数据')
}
</script>

<style scoped>
.permission-example {
  padding: 20px;
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-header h3 {
  margin: 0;
  color: #303133;
}

.subtitle {
  color: #909399;
  font-size: 14px;
}

.example-section {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.example-section:last-child {
  border-bottom: none;
}

.example-section h4 {
  margin: 0 0 10px 0;
  color: #409eff;
  font-size: 16px;
}

.description {
  margin: 0 0 15px 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.button-group {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.permission-status {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.crud-permissions {
  background: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  margin-top: 15px;
}

.crud-permissions h5 {
  margin: 0 0 10px 0;
  color: #303133;
}

.crud-permissions pre {
  background: #fff;
  padding: 10px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.4;
  overflow-x: auto;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .permission-example {
    padding: 10px;
  }
  
  .button-group {
    flex-direction: column;
  }
  
  .permission-status {
    flex-direction: column;
  }
}
</style>