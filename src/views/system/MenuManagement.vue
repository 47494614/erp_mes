<template>
  <div class="menu-management-container">
    <el-card class="menu-card">
      <div class="menu-header">
        <h3>菜单管理</h3>
        <div class="header-buttons">
          <el-button type="primary" @click="showAddMenuDialog">
            <el-icon><Plus /></el-icon>
            新增菜单
          </el-button>
         
        </div>
      </div>
      
      <el-table
          :data="menuTree"
          style="width: 100%"
          border
          row-key="id"
          
          :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
          v-loading="menuLoading"
          
        >
          <el-table-column prop="name" label="菜单名称" width="180">
            <template #default="scope">
              <span v-if="scope.row.icon" class="menu-icon">
                <i :class="scope.row.icon"></i>
              </span>
              {{ scope.row.name }}
              <el-tag v-if="scope.row.type === 0" type="primary" size="small">目录</el-tag>
              <el-tag v-else-if="scope.row.type === 1" type="success" size="small">菜单</el-tag>
              <el-tag v-else-if="scope.row.type === 2" type="warning" size="small">按钮</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="path" label="路由路径" width="180"></el-table-column>
          <el-table-column label="菜单类型" width="120">
            <template #default="scope">
              <el-tag v-if="scope.row.type === 0" type="primary">目录</el-tag>
              <el-tag v-else-if="scope.row.type === 1" type="success">菜单</el-tag>
              <el-tag v-else-if="scope.row.type === 2" type="warning">按钮</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="permission" label="权限标识" width="180"></el-table-column>
          <el-table-column prop="icon" label="图标" width="100">
            <template #default="scope">
              <el-icon v-if="scope.row.icon">
                <component :is="scope.row.icon" />
              </el-icon>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column prop="sort_order" label="排序" width="80"></el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                {{ scope.row.status === 1 ? '显示' : '隐藏' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="320" fixed="right">
            <template #default="scope">
              <el-button type="primary" size="small" @click="handleEditMenu(scope.row)">编辑</el-button>
              <el-button type="success" size="small" @click="handleAddChildMenu(scope.row)" v-if="scope.row.type < 2">添加子菜单</el-button>
              <el-button type="danger" size="small" @click="handleDeleteMenu(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
    </el-card>
    
    <!-- 菜单添加/编辑对话框 -->
    <el-dialog
      :title="menuDialogTitle"
      v-model="menuDialogVisible"
      width="600px"
      :close-on-click-modal="false"
      class="menu-dialog"
    >
      <el-form :model="menuForm" :rules="menuRules" ref="menuFormRef" label-width="100px">
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="menuForm.parentId"
            :data="menuTree"
            check-strictly
            node-key="id"
            :render-after-expand="false"
            :props="{ label: 'name', children: 'children' }"
            placeholder="请选择上级菜单"
            style="width: 100%"
            clearable
          ></el-tree-select>
        </el-form-item>
        
        <el-form-item label="菜单类型" prop="type">
          <el-radio-group v-model="menuForm.type">
            <el-radio :label="0">
              <el-icon><Folder /></el-icon>
              目录
            </el-radio>
            <el-radio :label="1">
              <el-icon><Document /></el-icon>
              菜单
            </el-radio>
            <el-radio :label="2">
              <el-icon><Operation /></el-icon>
              按钮
            </el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="菜单名称" prop="name">
          <el-input 
            v-model="menuForm.name" 
            placeholder="请输入菜单名称"
            clearable
          >
            <template #prefix>
              <el-icon><EditPen /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="路由路径" prop="path" v-if="menuForm.type !== 2">
          <el-input 
            v-model="menuForm.path" 
            placeholder="请输入路由路径"
            clearable
          >
            <template #prefix>
              <el-icon><Link /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="组件路径" prop="component" v-if="menuForm.type === 1">
          <el-input 
            v-model="menuForm.component" 
            placeholder="请输入组件路径"
            clearable
          >
            <template #prefix>
              <el-icon><Document /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="权限标识" prop="permission">
          <el-input 
            v-model="menuForm.permission" 
            placeholder="请输入权限标识"
            clearable
          >
            <template #prefix>
              <el-icon><Key /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="按钮类型" prop="buttonType" v-if="menuForm.type === 2">
          <el-select v-model="menuForm.buttonType" placeholder="请选择按钮类型" style="width: 100%">
            <el-option 
              v-for="(config, value) in buttonTypes" 
              :key="value"
              :label="config.text" 
              :value="value"
            >
              <el-icon><component :is="getButtonIcon(value)" /></el-icon>
              {{ config.text }}
            </el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="图标" prop="icon" v-if="menuForm.type !== 2">
          <el-input 
            v-model="menuForm.icon" 
            placeholder="请输入图标名称"
            clearable
          >
            <template #prefix>
              <el-icon><Picture /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="排序" prop="sort">
          <el-input-number 
            v-model="menuForm.sort" 
            :min="0" 
            :max="999" 
            style="width: 100%"
            controls-position="right"
          ></el-input-number>
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="menuForm.status">
            <el-radio :label="1">
              <el-icon><Select /></el-icon>
              显示
            </el-radio>
            <el-radio :label="0">
              <el-icon><CloseBold /></el-icon>
              隐藏
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="menuDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveMenu" :loading="menuSaveLoading">
            <el-icon><Check /></el-icon>
            确认
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { api } from '../../services/api'
import menuPermissions, { buildMenuTree, generateMenuSQL } from '../../utils/menuPermissions'
import {
  Plus, Edit, Delete, Operation, Folder, Document, EditPen, Link, Key,
  Picture, Select, CloseBold, Check, Download
} from '@element-plus/icons-vue'

// 菜单相关
const menuList = ref([])
const menuTree = ref([])
const menuLoading = ref(false)
const menuSaveLoading = ref(false)
const menuDialogVisible = ref(false)
const menuDialogTitle = ref('新增菜单')
const menuFormRef = ref(null)

// 菜单表单
const menuForm = reactive({
  id: null,
  parentId: null,
  name: '',
  path: '',
  component: '',
  permission: '',
  type: 1,
  icon: '',
  sort: 0,
  status: 1,
  buttonType: null
})

// 菜单表单验证规则
const menuRules = {
  name: [
    { required: true, message: '请输入菜单名称', trigger: 'blur' }
  ],
  path: [
    { required: true, message: '请输入路由路径', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择菜单类型', trigger: 'change' }
  ]
}

// 按钮类型配置
const buttonTypes = {
  'add': { text: '新增', tagType: 'success' },
  'edit': { text: '编辑', tagType: 'warning' },
  'delete': { text: '删除', tagType: 'danger' },
  'view': { text: '查看', tagType: 'info' },
  'export': { text: '导出', tagType: 'primary' },
  'import': { text: '导入', tagType: 'primary' },
  'print': { text: '打印', tagType: 'primary' },
  'audit': { text: '审核', tagType: 'warning' },
  'submit': { text: '提交', tagType: 'success' },
  'cancel': { text: '撤销', tagType: 'warning' },
  'copy': { text: '复制', tagType: 'info' },
  'refresh': { text: '刷新', tagType: 'info' },
  'search': { text: '搜索', tagType: 'info' },
  'reset': { text: '重置', tagType: 'info' },
  'custom': { text: '自定义', tagType: '' }
}

// 获取按钮图标
const getButtonIcon = (buttonType) => {
  const iconMap = {
    'add': 'Plus',
    'edit': 'Edit',
    'delete': 'Delete',
    'view': 'View',
    'export': 'Download',
    'import': 'Upload',
    'print': 'Printer',
    'audit': 'Select',
    'submit': 'Check',
    'cancel': 'CloseBold',
    'copy': 'CopyDocument',
    'refresh': 'Refresh',
    'search': 'Search',
    'reset': 'RefreshLeft',
    'custom': 'Operation'
  }
  return iconMap[buttonType] || 'Operation'
}

// 加载菜单数据
const loadMenus = async () => {
  try {
    menuLoading.value = true
    console.log('开始加载菜单数据...')
    const response = await api.get('/system/menus')
    console.log('菜单数据响应:', response)
    
    if (!response || !response.data) {
      console.error('菜单数据响应无效:', response)
      ElMessage.error('加载菜单失败：响应数据无效')
      return
    }
    
    //let menuData = response.data
    menuTree.value = buildTree(response.data.data)
      console.log('构建的菜单树:', menuTree.value)
  } catch (error) {
    console.error('加载菜单失败:', error)
    if (error.response?.status === 401) {
      ElMessage.error('请先登录')
    } else {
      ElMessage.error('加载菜单失败：' + (error.response?.data?.message || error.message))
    }
  } finally {
    menuLoading.value = false
  }
}
// 构建树形结构
const buildTree = (list) => {
  const map = {}
  const tree = []

  // 创建所有节点的映射
  list.forEach(item => {
    map[item.id] = { 
      ...item, 
      children: [],
      hasChildren: false
    }
  })

  // 构建父子关系
  list.forEach(item => {
    const node = map[item.id]
    if (item.parent_id === null || item.parent_id === 0) {
      tree.push(node)
    } else {
      const parent = map[item.parent_id]
      if (parent) {
        parent.children.push(node)
        parent.hasChildren = true
      }
    }
  })

  // 排序并更新hasChildren属性
  const sortTree = (nodes) => {
    nodes.sort((a, b) => (a.sort || 0) - (b.sort || 0))
    nodes.forEach(node => {
      node.hasChildren = node.children && node.children.length > 0
      if (node.children && node.children.length > 0) {
        sortTree(node.children)
      }
    })
  }
  sortTree(tree)
  
  console.log('排序后的菜单树:', tree)
  return tree
}

// 新增菜单
const showAddMenuDialog = () => {
  menuDialogTitle.value = '新增菜单'
  resetMenuForm()
  menuForm.parentId = null;
  menuDialogVisible.value = true
}

// 添加子菜单
const handleAddChildMenu = (row) => {
  menuDialogTitle.value = '新增子菜单'
  resetMenuForm()
  menuForm.parentId = row.id
  
  if (row.type === 0) {
    menuForm.type = 1
  } else if (row.type === 1) {
    menuForm.type = 2
  }
  
  menuDialogVisible.value = true
}

// 编辑菜单
const handleEditMenu = (row) => {
  menuDialogTitle.value = '编辑菜单'
  resetMenuForm()
  
  Object.keys(menuForm).forEach(key => {
    if (key in row) {
      menuForm[key] = row[key]
    }
  })
  
  menuDialogVisible.value = true
}

// 删除菜单
const handleDeleteMenu = (row) => {
  ElMessageBox.confirm(
    '确认要删除该菜单吗？删除后不可恢复！', 
    '警告', 
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await api.delete(`/system/menus/${row.id}`)
      ElMessage.success('删除成功')
      loadMenus()
    } catch (error) {
      if(error.response.data && error.response.data.message){
        if( String(error.response.data.message).indexOf('foreign key')>0){
          ElMessage.error('删除失败，有关联数据在使用中')
          return
        }
      }
      console.error('删除失败:', error)
      ElMessage.error('删除失败: ' + error.message)
    }
  }).catch(() => {})
}

// 保存菜单
const saveMenu = async () => {
  if (!menuFormRef.value) return
  
  await menuFormRef.value.validate(async (valid) => {
    if (valid) {
      menuSaveLoading.value = true
      try {
        if (menuForm.id) {
          await api.put(`/system/menus/${menuForm.id}`, menuForm)
          ElMessage.success('更新成功')
        } else {
          const response = await api.post('/system/menus', menuForm)
          ElMessage.success('添加成功')
          if (response.data && response.data.id) {
            menuForm.id = response.data.id
          }
        }
        menuDialogVisible.value = false
        loadMenus()
      } catch (error) {
        console.error('保存菜单失败:', error)
        ElMessage.error('保存菜单失败: ' + error.message)
      } finally {
        menuSaveLoading.value = false
      }
    }
  })
}

// 导入菜单数据
const importMenuData = async () => {
  ElMessageBox.confirm(
    '确认要导入完整的菜单数据吗？这将覆盖现有的菜单配置。',
    '确认导入',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await api.post('/system/menus/import', { menus: menuPermissions })
      ElMessage.success('菜单数据导入成功')
      loadMenus()
    } catch (error) {
      console.error('导入菜单数据失败:', error)
      ElMessage.error('导入菜单数据失败: ' + error.message)
    }
  }).catch(() => {})
}

// 生成CRUD按钮权限
const handleGenerateCrudButtons = async (menu) => {
  try {
    await ElMessageBox.confirm(
      `确认为 "${menu.name}" 生成CRUD按钮权限吗？这将为该菜单创建新增、编辑、删除、查看等按钮权限。`,
      '生成CRUD按钮权限',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const crudButtons = [
      { name: '新增', permission: `${menu.permission}:add`, buttonType: 'add', sort: 1 },
      { name: '编辑', permission: `${menu.permission}:edit`, buttonType: 'edit', sort: 2 },
      { name: '删除', permission: `${menu.permission}:delete`, buttonType: 'delete', sort: 3 },
      { name: '查看', permission: `${menu.permission}:view`, buttonType: 'view', sort: 4 },
      { name: '导出', permission: `${menu.permission}:export`, buttonType: 'export', sort: 5 },
      { name: '导入', permission: `${menu.permission}:import`, buttonType: 'import', sort: 6 }
    ]

    for (const button of crudButtons) {
      const buttonData = {
        parentId: menu.id,
        name: button.name,
        permission: button.permission,
        type: 2,
        buttonType: button.buttonType,
        sort: button.sort,
        status: 1
      }

      await api.post('/system/menus', buttonData)
    }

    ElMessage.success('CRUD按钮权限生成成功')
    loadMenus()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('生成CRUD按钮失败:', error)
      ElMessage.error('生成CRUD按钮失败: ' + (error.response?.data?.message || error.message))
    }
  }
}

// 批量生成所有菜单的按钮权限
const generateButtonPermissions = async () => {
  try {
    await ElMessageBox.confirm(
      '确认为所有二级菜单生成按钮权限吗？这将为所有菜单创建新增、编辑、删除等按钮权限。',
      '批量生成按钮权限',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const menus = menuList.value.filter(menu => menu.type === 1)
    
    for (const menu of menus) {
      await handleGenerateCrudButtonsNoConfirm(menu)
    }
    loadMenus()
    ElMessage.success('所有菜单的按钮权限生成完成')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量生成按钮权限失败:', error)
      ElMessage.error('批量生成按钮权限失败')
    }
  }
}

// 不带确认的CRUD按钮生成
const handleGenerateCrudButtonsNoConfirm = async (menu) => {
  try {
    const crudButtons = [
      { name: '新增', permission: `${menu.permission}:add`, buttonType: 'add', sort: 1 },
      { name: '编辑', permission: `${menu.permission}:edit`, buttonType: 'edit', sort: 2 },
      { name: '删除', permission: `${menu.permission}:delete`, buttonType: 'delete', sort: 3 },
      { name: '查看', permission: `${menu.permission}:view`, buttonType: 'view', sort: 4 },
      { name: '导出', permission: `${menu.permission}:export`, buttonType: 'export', sort: 5 },
      { name: '导入', permission: `${menu.permission}:import`, buttonType: 'import', sort: 6 }
    ]

    for (const button of crudButtons) {
      const buttonData = {
        parentId: menu.id,
        name: button.name,
        permission: button.permission,
        type: 2,
        buttonType: button.buttonType,
        sort: button.sort,
        status: 1
      }

      await api.post('/system/menus', buttonData)
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('生成CRUD按钮失败:', error)
      ElMessage.error('生成CRUD按钮失败: ' + (error.response?.data?.message || error.message))
    }
  }
}

// 重置菜单表单
const resetMenuForm = () => {
  menuForm.id = null
  menuForm.parentId = null
  menuForm.name = ''
  menuForm.path = ''
  menuForm.component = ''
  menuForm.permission = ''
  menuForm.type = 1
  menuForm.icon = ''
  menuForm.sort = 0
  menuForm.status = 1
  menuForm.buttonType = null
  
  if (menuFormRef.value) {
    menuFormRef.value.resetFields()
  }
}

// 获取按钮类型文本
const getButtonTypeText = (buttonType) => {
  return buttonTypes[buttonType]?.text || buttonType || '未知'
}

// 页面加载时执行
onMounted(() => {
  loadMenus()
})
</script>

<style scoped>
.menu-management-container {
  padding: 20px;
  height: 100%;
}

.menu-card {
  margin-bottom: 20px;
}

.menu-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.menu-header h3 {
  margin: 0;
  color: #303133;
}

.header-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.menu-table {
  margin-top: 20px;
}

.menu-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.menu-icon {
  color: #409eff;
  font-size: 16px;
}

.menu-name {
  font-weight: 500;
  color: #303133;
}

.menu-type-tag {
  margin-left: 8px;
}

.route-path {
  color: #67c23a;
  font-size: 12px;
  background-color: #f0f9ff;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

.permission-code {
  color: #909399;
  font-size: 12px;
  background-color: #f0f0f0;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

.menu-icon-preview {
  color: #409eff;
  font-size: 18px;
}

.no-data {
  color: #c0c4cc;
  font-style: italic;
}

/* 对话框样式 */
.menu-dialog .el-dialog__body {
  padding: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .menu-management-container {
    padding: 10px;
  }
  
  .menu-header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  
  .header-buttons {
    flex-direction: column;
    gap: 8px;
  }
  
  .menu-name-cell {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
}

/* 表格行高调整 */
.menu-table :deep(.el-table__row) {
  height: 50px;
}

/* 树形表格缩进调整 */
.menu-table :deep(.el-table__expand-icon) {
  margin-right: 8px;
}

.menu-table :deep(.el-table__indent) {
  padding-left: 10px;
}
</style>