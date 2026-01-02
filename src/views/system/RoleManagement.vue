<template>
  <div class="role-management-container">
    <el-card class="role-card">
      <div class="role-header">
        <h3>角色管理</h3>
        <el-button type="primary" @click="showAddRoleDialog">
          <el-icon><Plus /></el-icon>
          新增角色
        </el-button>
      </div>
      
      <el-table
        :data="roleList"
        style="width: 100%"
        border
        v-loading="roleLoading"
        class="role-table"
      >
        <el-table-column prop="name" label="角色名称" width="180">
          <template #default="scope">
            <div class="role-name">
              <el-icon class="role-icon"><User /></el-icon>
              {{ scope.row.name }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="角色编码" width="180">
          <template #default="scope">
            <el-tag type="info" size="small">{{ scope.row.code }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" width="160" label="角色描述" show-overflow-tooltip></el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'" size="small">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <!-- v-permission="'system:role:edit'" 
          v-permission="'system:role:delete'" 
          -->
          <template #default="scope">
            <el-button 
             
              type="primary" 
              size="small" 
              @click="handleEditRole(scope.row)"
            >
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            
            <el-button
              v-permission="'system:role:status'"
              :type="scope.row.status === 1 ? 'warning' : 'success'"
              size="small"
              @click="handleToggleRoleStatus(scope.row)"
            >
              <el-icon>
                <component :is="scope.row.status === 1 ? 'VideoPause' : 'VideoPlay'" />
              </el-icon>
              {{ scope.row.status === 1 ? '禁用' : '启用' }}
            </el-button>
            
            <el-button 
              
              type="primary" 
              size="small" 
              @click="handleRolePermission(scope.row)"
            >
              <el-icon><Setting /></el-icon>
              分配权限
            </el-button>
            
            <el-button 
              
              type="danger" 
              size="small" 
              @click="handleDeleteRole(scope.row)"
            >
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 角色添加/编辑对话框 -->
    <el-dialog
      :title="roleDialogTitle"
      v-model="roleDialogVisible"
      width="600px"
      :close-on-click-modal="false"
      class="role-dialog"
    >
      <el-form :model="roleForm" :rules="roleRules" ref="roleFormRef" label-width="100px">
        <el-form-item label="角色名称" prop="name">
          <el-input 
            v-model="roleForm.name" 
            placeholder="请输入角色名称"
            clearable
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input 
            v-model="roleForm.code" 
            placeholder="请输入角色编码"
            clearable
          >
            <template #prefix>
              <el-icon><Key /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="角色描述" prop="description">
          <el-input
            v-model="roleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          ></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="roleForm.status">
            <el-radio :label="1">
              <el-icon><Select /></el-icon>
              启用
            </el-radio>
            <el-radio :label="0">
              <el-icon><CloseBold /></el-icon>
              禁用
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="roleDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveRole" :loading="roleSaveLoading">
            <el-icon><Check /></el-icon>
            确认
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 权限分配对话框 -->
    <el-dialog
      title="分配权限"
      v-model="permissionDialogVisible"
      width="900px"
      :close-on-click-modal="false"
      @open="onPermissionDialogOpen"
      class="permission-dialog"
    >
      <div class="current-role">
        <el-icon><User /></el-icon>
        当前角色：<strong>{{ currentRole.name }}</strong>
      </div>
      
      <!-- 权限分配选项 -->
      <div class="permission-options">
        <el-radio-group v-model="permissionViewMode" @change="handlePermissionViewChange">
          <el-radio-button label="tree">
            <el-icon><Share /></el-icon>
            树形视图
          </el-radio-button>
          <!-- <el-radio-button label="table">
            <el-icon><Grid /></el-icon>
            表格视图
          </el-radio-button> -->
        </el-radio-group>
        
        <el-checkbox v-model="showButtonsOnly" @change="handleShowButtonsChange">
          <el-icon><Operation /></el-icon>
          仅显示按钮权限
        </el-checkbox>
        
        <el-button type="primary" size="small" @click="expandAllMenus">
          <el-icon><ArrowDown /></el-icon>
          {{ allExpanded ? '收起全部' : '展开全部' }}
        </el-button>
        
        <el-button type="success" size="small" @click="checkAllPermissions">
          <el-icon><Select /></el-icon>
          全选
        </el-button>
        
        <el-button type="warning" size="small" @click="uncheckAllPermissions">
          <el-icon><CloseBold /></el-icon>
          全不选
        </el-button>
      </div>
      
      <!-- 树形视图 -->
      <div v-if="permissionViewMode === 'tree'" class="permission-tree-container">
        <div v-if="filteredMenuTree.length === 0" class="no-data">
          <el-empty description="暂无菜单数据" />
        </div>
        <el-tree
          v-else
          ref="permissionTreeRef"
          :data="filteredMenuTree"
          show-checkbox
          node-key="id"
          :props="{
            label: 'name',
            children: 'children'
          }"
          :default-checked-keys="selectedMenuIds"
          :default-expanded-keys="expandedKeys"
          :filter-node-method="filterNode"
          :expand-on-click-node="false"
          @check="handleNodeCheck"
          class="permission-tree"
        >
          <template #default="{ node, data }">
            <div class="menu-node">
              <span class="menu-name">{{ data.name }}</span>
              
              <!-- 菜单类型标签 -->
              <el-tag v-if="data.type === 0" type="primary" size="small" class="menu-type-tag">
                <el-icon><Folder /></el-icon>
                目录
              </el-tag>
              <el-tag v-else-if="data.type === 1" type="success" size="small" class="menu-type-tag">
                <el-icon><Document /></el-icon>
                菜单
              </el-tag>
              <el-tag v-else-if="data.type === 2" type="warning" size="small" class="menu-type-tag">
                <el-icon><Operation /></el-icon>
                {{ getButtonTypeText(data.buttonType) }}
              </el-tag>
              
              <!-- 权限标识 -->
              <!-- <span v-if="data.permission" class="permission-code">{{ data.permission }}</span> -->
              
              <!-- 路由信息 -->
              <!-- <span v-if="data.path" class="route-path">{{ data.path }}</span> -->
            </div>
          </template>
        </el-tree>
      </div>
      
      <!-- 表格视图 -->
      <div v-else class="permission-table-container">
        <div v-if="flattenMenuData.length === 0" class="no-data">
          <el-empty description="暂无菜单数据" />
        </div>
        <el-table
          v-else
          :data="flattenMenuData"
          style="width: 100%"
          border
          max-height="400"
          @selection-change="handleTableSelection"
          ref="permissionTableRef"
        >
          <el-table-column type="selection" width="55"></el-table-column>
          
          <el-table-column prop="level" label="级别" width="80">
            <template #default="scope">
              <el-tag 
                :type="getLevelTagType(scope.row.level)" 
                size="small"
              >
                {{ scope.row.level }}级
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="name" label="菜单名称" width="180">
            <template #default="scope">
              <span class="menu-indent" :style="{ paddingLeft: (scope.row.level - 1) * 20 + 'px' }">
                <el-icon v-if="scope.row.icon" style="margin-right: 5px">
                  <component :is="scope.row.icon" />
                </el-icon>
                {{ scope.row.name }}
              </span>
            </template>
          </el-table-column>
          
          <el-table-column prop="type" label="类型" width="100">
            <template #default="scope">
              <el-tag v-if="scope.row.type === 0" type="primary" size="small">目录</el-tag>
              <el-tag v-else-if="scope.row.type === 1" type="success" size="small">菜单</el-tag>
              <el-tag v-else-if="scope.row.type === 2" type="warning" size="small">
                {{ getButtonTypeText(scope.row.buttonType) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="permission" label="权限标识" width="200">
            <template #default="scope">
              <span v-if="scope.row.permission" class="permission-code">{{ scope.row.permission }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="path" label="路由路径" width="150">
            <template #default="scope">
              <span v-if="scope.row.path">{{ scope.row.path }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="sort" label="排序" width="80">
            <template #default="scope">
              {{ scope.row.sort || 0 }}
            </template>
          </el-table-column>
        </el-table>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="permissionDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveRolePermission" :loading="permissionSaveLoading">
            <el-icon><Check /></el-icon>
            确认分配 ({{ selectedCount }}项权限)
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { api } from '../../services/api'
import { usePermission } from '../../composables/usePermission'
import { parseQuantity } from '@/utils/quantity';
import {
  Plus, Edit, Delete, Setting, User, Key, Check, CloseBold, Select,
  VideoPlay, VideoPause, Share, Grid, Operation, ArrowDown, Folder,
  Document
} from '@element-plus/icons-vue'
import { formatDateTime} from '@/utils/formatters';
// 权限控制
const { hasPermission } = usePermission()

// 角色相关
const roleList = ref([])
const roleLoading = ref(false)
const roleSaveLoading = ref(false)
const roleDialogVisible = ref(false)
const roleDialogTitle = ref('新增角色')
const roleFormRef = ref(null)

// 权限分配相关
const permissionDialogVisible = ref(false)
const permissionTreeRef = ref(null)
const permissionTableRef = ref(null)
const permissionSaveLoading = ref(false)
const currentRole = ref({})
const selectedMenuIds = ref([])

// 权限视图相关
const permissionViewMode = ref('tree')
const showButtonsOnly = ref(false)
const allExpanded = ref(true)
const expandedKeys = ref([])
const filteredMenuTree = ref([])
const flattenMenuData = ref([])
const selectedCount = ref(0)

// 菜单相关数据
const menuList = ref([])
const menuTree = ref([])

// 角色表单
const roleForm = reactive({
  id: null,
  name: '',
  code: '',
  description: '',
  status: 1
})

// 角色表单验证规则
const roleRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' }
  ]
}

// 加载角色列表
const loadRoles = async () => {
  roleLoading.value = true
  try {
    const params = {
      page: 1,
      limit: 100
    }
    const response = await api.get('/system/roles',params)
    
    let responseData = response.data
    
    if (Array.isArray(responseData)) {
      roleList.value = responseData
    } else if (responseData && responseData.data && Array.isArray(responseData.data)) {
      roleList.value = responseData.data
    } else if (responseData && responseData.list && Array.isArray(responseData.list)) {
      roleList.value = responseData.list
    } else {
      console.error('Expected array for roles but got:', typeof responseData, responseData)
      roleList.value = []
    }
  } catch (error) {
    console.error('加载角色列表失败:', error)
    roleList.value = []
    ElMessage.error('加载角色列表失败')
  } finally {
    roleLoading.value = false
  }
}

// 加载菜单数据
const loadMenus = async () => {
  try {
    roleLoading.value = true
    const response = await api.get('/system/menus')
    
    if (!response || !response.data) {
      console.error('菜单数据响应无效:', response)
      ElMessage.error('加载菜单失败：响应数据无效')
      return
    }
    
    let menuData = response.data
    if (!Array.isArray(menuData) && menuData.data) {
      menuData = menuData.data
    }
    
    if (Array.isArray(menuData)) {
      menuList.value = menuData
      menuTree.value = buildTree(menuList.value)
    } else {
      console.error('菜单数据格式错误:', menuData)
      ElMessage.error('加载菜单失败：数据格式错误')
    }
  } catch (error) {
    console.error('加载菜单失败:', error)
    if (error.response?.status === 401) {
      ElMessage.error('请先登录')
    } else {
      ElMessage.error('加载菜单失败：' + (error.response?.data?.message || error.message))
    }
  } finally {
    roleLoading.value = false
  }
}

// 构建树形结构
const buildTree = (list) => {
  const map = {}
  const tree = []

  list.forEach(item => {
    map[item.id] = { ...item, children: [] }
  })

  list.forEach(item => {
    const node = map[item.id]
    if (item.parent_id === null || item.parent_id === 0) {
      tree.push(node)
    } else {
      const parent = map[item.parent_id]
      if (parent) {
        parent.children.push(node)
      }
    }
  })

  const sortTree = (nodes) => {
    nodes.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        sortTree(node.children)
      }
    })
  }
  sortTree(tree)

  return tree
}

// 删除角色
const handleDeleteRole = (row) => {
  ElMessageBox.confirm(
    '确认要删除该角色吗？删除后不可恢复！', 
    '警告', 
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await api.delete(`/system/roles/${row.id}`)
      ElMessage.success('删除成功')
      loadRoles()
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败: ' + error.message)
    }
  }).catch(() => {})
}

// 新增角色
const showAddRoleDialog = () => {
  roleDialogTitle.value = '新增角色'
  resetRoleForm()
  roleDialogVisible.value = true
}

// 编辑角色
const handleEditRole = (row) => {
  roleDialogTitle.value = '编辑角色'
  resetRoleForm()
  
  Object.keys(roleForm).forEach(key => {
    if (key in row) {
      roleForm[key] = row[key]
    }
  })
  
  roleDialogVisible.value = true
}

// 切换角色状态
const handleToggleRoleStatus = (row) => {
  const statusText = row.status === 1 ? '禁用' : '启用'
  const newStatus = row.status === 1 ? 0 : 1
  
  ElMessageBox.confirm(
    `确认要${statusText}该角色吗？`, 
    '提示', 
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await api.put(`/system/roles/${row.id}/status`, { status: newStatus })
      ElMessage.success(`${statusText}成功`)
      loadRoles()
    } catch (error) {
      console.error(`${statusText}失败:`, error)
      ElMessage.error(`${statusText}失败`)
    }
  }).catch(() => {})
}
const findNodeByValue = (data, targetValue) => {
  for (const node of data) {
    if (node.id === targetValue) {
      return node;
    }
    if (node.children && node.children.length > 0) {
      const found = findNodeByValue(node.children, targetValue);
      if (found) return found;
    }
  }
  return null;
};
// 分配权限
const handleRolePermission = async (row) => {
  try {
    console.log('开始分配权限，角色:', row)
    currentRole.value = row
    
    await loadMenus()
    
    if (!menuList.value || menuList.value.length === 0) {
      console.error('菜单数据为空')
      ElMessage.error('无法加载菜单数据')
      return
    }
    
    permissionDialogVisible.value = true
    
    const response = await api.get(`/system/roles/${row.id}/permissions`)
    console.log('角色权限响应:', response)
    
    if (!response || !response.data) {
      console.error('角色权限响应无效:', response)
      ElMessage.error('获取角色权限失败：响应数据无效')
      return
    }
    const checkedMenuIds = [];
    for( const id of response.data){
      const node =findNodeByValue(menuTree.value,id); //menuTree.value.find(node=>node.id===id);
      if(node){
        if(node.children && node.children.length>0)
          continue;
          checkedMenuIds.push(id);
      }
    }
    selectedMenuIds.value = checkedMenuIds;
    console.log('已选择的菜单权限:', selectedMenuIds.value)
    
    if (permissionTreeRef.value) {
      console.log('更新树形组件选中状态')
      permissionTreeRef.value.setCheckedKeys(selectedMenuIds.value)
    } else {
      console.error('树形组件引用未找到')
    }
    updateSelectedCount();
  } catch (error) {
    console.error('获取角色权限失败:', error)
    if (error.response?.status === 401) {
      ElMessage.error('请先登录')
    } else {
      ElMessage.error('获取角色权限失败：' + (error.response?.data?.message || error.message))
    }
  }
}

// 保存角色
const saveRole = async () => {
  if (!roleFormRef.value) return
  
  await roleFormRef.value.validate(async (valid) => {
    if (valid) {
      roleSaveLoading.value = true
      try {
        if (roleForm.id) {
          await api.put(`/system/roles/${roleForm.id}`, roleForm)
          ElMessage.success('更新成功')
        } else {
          await api.post('/system/roles', roleForm)
          ElMessage.success('添加成功')
        }
        roleDialogVisible.value = false
        loadRoles()
      } catch (error) {
        console.error('保存角色失败:', error)
        ElMessage.error('保存角色失败')
      } finally {
        roleSaveLoading.value = false
      }
    }
  })
}

// 保存角色权限
const saveRolePermission = async () => {
  permissionSaveLoading.value = true
  try {
    let menuIds = []
    
    if (permissionViewMode.value === 'tree') {
      if (permissionTreeRef.value) {
        const checkedKeys = permissionTreeRef.value.getCheckedKeys()
        const halfCheckedKeys = permissionTreeRef.value.getHalfCheckedKeys()
        menuIds = [...checkedKeys, ...halfCheckedKeys]
      } else {
        menuIds = selectedMenuIds.value
      }
    } else {
      menuIds = selectedMenuIds.value
    }
    
    const permissionsByLevel = {
      level1: menuIds.filter(id => {
        const item = findMenuItemById(menuList.value, id)
        return item && item.type === 0
      }),
      level2: menuIds.filter(id => {
        const item = findMenuItemById(menuList.value, id)
        return item && item.type === 1
      }),
      level3: menuIds.filter(id => {
        const item = findMenuItemById(menuList.value, id)
        return item && item.type === 2
      })
    }
    
    const response = await api.put(`/system/roles/${currentRole.value.id}/permissions`, { 
      menuIds,
      permissionsByLevel
    })
    
    ElMessage.success(`权限分配成功！共分配 ${menuIds.length} 项权限（一级：${permissionsByLevel.level1.length}，二级：${permissionsByLevel.level2.length}，三级：${permissionsByLevel.level3.length}）`)
    permissionDialogVisible.value = false
  } catch (error) {
    console.error('保存角色权限失败:', error)
    ElMessage.error('保存角色权限失败: ' + (error.response?.data?.message || error.message))
  } finally {
    permissionSaveLoading.value = false
  }
}

// 根据ID查找菜单项
const findMenuItemById = (menuList, id) => {
  const findInList = (list) => {
    for (const item of list) {
      if (item.id === id) {
        return item
      }
      if (item.children && item.children.length > 0) {
        const found = findInList(item.children)
        if (found) return found
      }
    }
    return null
  }
  return findInList(menuList)
}

// 权限对话框打开时的处理
const onPermissionDialogOpen = async () => {
  console.log('权限对话框已打开，开始准备数据')
  try {
    if (!menuList.value || menuList.value.length === 0) {
      await loadMenus()
    }
    
    if (menuTree.value.length === 0) {
      menuTree.value = buildTree(menuList.value)
    }
    
    updateFilteredMenuTree()
    
    await nextTick()
    
    console.log('权限对话框数据准备完成')
  } catch (error) {
    console.error('权限对话框打开时出错:', error)
    ElMessage.error('准备权限数据失败')
  }
}

// 更新过滤后的菜单树
const updateFilteredMenuTree = () => {
  if (!menuTree.value || menuTree.value.length === 0) {
    filteredMenuTree.value = []
    flattenMenuData.value = []
    return
  }

  if (showButtonsOnly.value) {
    const filterButtons = (nodes) => {
      return nodes.filter(node => {
        if (node.type === 2) {
          return true
        }
        if (node.children && node.children.length > 0) {
          node.children = filterButtons(node.children)
          return node.children.length > 0
        }
        return false
      })
    }
    filteredMenuTree.value = filterButtons(JSON.parse(JSON.stringify(menuTree.value)))
  } else {
    filteredMenuTree.value = JSON.parse(JSON.stringify(menuTree.value))
  }
  
  updateFlattenData()
}

// 扁平化菜单数据
const updateFlattenData = () => {
  const flatten = (nodes, level = 1) => {
    let result = []
    nodes.forEach(node => {
      result.push({
        ...node,
        level
      })
      if (node.children && node.children.length > 0) {
        result = result.concat(flatten(node.children, level + 1))
      }
    })
    return result
  }
  
  let sourceData = showButtonsOnly.value ? 
    filteredMenuTree.value : 
    menuTree.value
  
  flattenMenuData.value = flatten(sourceData)
}

// 权限视图模式切换
const handlePermissionViewChange = async (mode) => {
  permissionViewMode.value = mode
  updateFilteredMenuTree()
  
  await nextTick()
  
  if (mode === 'tree' && permissionTreeRef.value) {
    permissionTreeRef.value.setCheckedKeys(selectedMenuIds.value)
  } else if (mode === 'table' && permissionTableRef.value) {
    const selectedRows = flattenMenuData.value.filter(item => 
      selectedMenuIds.value.includes(item.id)
    )
    selectedRows.forEach(row => {
      permissionTableRef.value.toggleRowSelection(row, true)
    })
  }
}

// 显示模式切换
const handleShowButtonsChange = () => {
  updateFilteredMenuTree()
}

// 展开全部菜单
const expandAllMenus = () => {
  allExpanded.value = !allExpanded.value
  if (allExpanded.value) {
    const getAllIds = (nodes) => {
      let ids = []
      nodes.forEach(node => {
        ids.push(node.id)
        if (node.children && node.children.length > 0) {
          ids = ids.concat(getAllIds(node.children))
        }
      })
      return ids
    }
    expandedKeys.value = getAllIds(filteredMenuTree.value)
  } else {
    expandedKeys.value = []
  }
}

// 节点选择处理
const handleNodeCheck = (data, checked) => {
  console.log('节点选择:', data.name, checked)
  updateSelectedCount()
}

// 表格选择处理
const handleTableSelection = (selection) => {
  selectedMenuIds.value = selection.map(item => item.id)
  updateSelectedCount()
  console.log('表格选择变化，选中项数:', selectedMenuIds.value.length)
}

// 更新选中数量
const updateSelectedCount = () => {
  selectedCount.value = selectedMenuIds.value.length
}

// 获取级别标签类型
const getLevelTagType = (level) => {
  const typeMap = {
    1: 'primary',
    2: 'success',
    3: 'warning'
  }
  return typeMap[level] || 'info'
}

// 过滤节点
const filterNode = (value, data) => {
  if (!value) return true
  return data.name.toLowerCase().includes(value.toLowerCase()) || 
         (data.permission && data.permission.toLowerCase().includes(value.toLowerCase()))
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

// 获取按钮类型标签类型
const getButtonTypeTag = (buttonType) => {
  return buttonTypes[buttonType]?.tagType || ''
}

// 获取按钮类型文本
const getButtonTypeText = (buttonType) => {
  return buttonTypes[buttonType]?.text || buttonType || '按钮'
}

// 重置角色表单
const resetRoleForm = () => {
  roleForm.id = null
  roleForm.name = ''
  roleForm.code = ''
  roleForm.description = ''
  roleForm.status = 1
  
  if (roleFormRef.value) {
    roleFormRef.value.resetFields()
  }
}

// 全选权限
const checkAllPermissions = () => {
  if (permissionViewMode.value === 'tree') {
    const getAllIds = (nodes) => {
      let ids = []
      nodes.forEach(node => {
        ids.push(node.id)
        if (node.children && node.children.length > 0) {
          ids = ids.concat(getAllIds(node.children))
        }
      })
      return ids
    }
    selectedMenuIds.value = getAllIds(filteredMenuTree.value)
    if (permissionTreeRef.value) {
      permissionTreeRef.value.setCheckedKeys(selectedMenuIds.value)
    }
  } else {
    selectedMenuIds.value = flattenMenuData.value.map(item => item.id)
  }
  updateSelectedCount()
}

// 全不选权限
const uncheckAllPermissions = () => {
  selectedMenuIds.value = []
  if (permissionTreeRef.value) {
    permissionTreeRef.value.setCheckedKeys([])
  }
  updateSelectedCount()
}

// 页面加载时执行
onMounted(() => {
  loadRoles()
})
</script>

<style scoped>
.role-management-container {
  padding: 20px;
  height: 100%;
}

.role-card {
  margin-bottom: 20px;
}

.role-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.role-header h3 {
  margin: 0;
  color: #303133;
}

.role-table {
  margin-top: 20px;
}

.role-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.role-icon {
  color: #409eff;
}

/* 对话框样式 */
.role-dialog .el-dialog__body {
  padding: 20px;
}

.permission-dialog .el-dialog__body {
  padding: 20px;
}

.current-role {
  margin-bottom: 20px;
  font-size: 16px;
  padding: 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.permission-options {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  flex-wrap: wrap;
}

.permission-tree-container {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 10px;
}

.permission-table-container {
  max-height: 400px;
  overflow-y: auto;
}

.permission-tree {
  --el-node-content-height: 40px;
}

.menu-node {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.menu-name {
  font-weight: 500;
  color: #303133;
}

.menu-type-tag {
  margin-left: 8px;
}

.permission-code {
  color: #909399;
  font-size: 12px;
  background-color: #f0f0f0;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

.route-path {
  color: #67c23a;
  font-size: 12px;
  background-color: #f0f9ff;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

.menu-indent {
  display: flex;
  align-items: center;
  gap: 8px;
}

.no-data {
  text-align: center;
  padding: 40px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .role-management-container {
    padding: 10px;
  }
  
  .permission-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .role-header {
    flex-direction: column;
    gap: 10px;
    align-items: stretch;
  }
}
</style>