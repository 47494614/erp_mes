<template>
  <div class="permissions-dashboard">
    <el-row :gutter="20">
      <!-- 角色管理卡片 -->
      <el-col :xs="24" :sm="12" :md="8">
        <el-card class="dashboard-card" shadow="hover" @click="navigateToRoles">
          <div class="card-content">
            <div class="card-icon role-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="card-info">
              <h3>角色管理</h3>
              <p>管理系统角色、权限分配</p>
              <div class="card-stats">
                <el-tag type="primary" size="small">{{ roleCount }} 个角色</el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <!-- 菜单管理卡片 -->
      <el-col :xs="24" :sm="12" :md="8">
        <el-card class="dashboard-card" shadow="hover" @click="navigateToMenus">
          <div class="card-content">
            <div class="card-icon menu-icon">
              <el-icon><Menu /></el-icon>
            </div>
            <div class="card-info">
              <h3>菜单管理</h3>
              <p>管理系统菜单、按钮权限</p>
              <div class="card-stats">
                <el-tag type="success" size="small">{{ menuCount }} 个菜单</el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <!-- 权限统计卡片 -->
      <el-col :xs="24" :sm="12" :md="8">
        <el-card class="dashboard-card" shadow="hover">
          <div class="card-content">
            <div class="card-icon stats-icon">
              <el-icon><DataAnalysis /></el-icon>
            </div>
            <div class="card-info">
              <h3>权限统计</h3>
              <p>系统权限概览</p>
              <div class="card-stats">
                <el-tag type="warning" size="small">{{ permissionCount }} 个权限</el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 快速操作区域 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="24">
        <el-card class="quick-actions-card" shadow="never">
          <template #header>
            <div class="card-header">
              <h4>快速操作</h4>
              <el-button type="text" @click="refreshData">
                <el-icon><Refresh /></el-icon>
                刷新数据
              </el-button>
            </div>
          </template>
          
          <div class="quick-actions">
            <el-button 
              type="primary" 
              @click="navigateToRoles"
              v-permission="'system:roles'"
            >
              <el-icon><User /></el-icon>
              角色管理
            </el-button>
            <el-button 
              type="success" 
              @click="navigateToMenus"
              v-permission="'system:menus'"
            >
              <el-icon><Menu /></el-icon>
              菜单管理
            </el-button>
            <el-button 
              type="warning" 
              @click="handleImportMenus"
              v-permission="'system:menus:import'"
            >
              <el-icon><Download /></el-icon>
              导入菜单
            </el-button>
            <el-button 
              type="info" 
              @click="handleGeneratePermissions"
              v-permission="'system:permissions:generate'"
            >
              <el-icon><Operation /></el-icon>
              生成权限
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 系统权限概览 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="24">
        <el-card class="overview-card" shadow="never">
          <template #header>
            <div class="card-header">
              <h4>系统权限概览</h4>
            </div>
          </template>
          
          <el-table
            :data="permissionSummary"
            style="width: 100%"
            border
            v-loading="loading"
          >
            <el-table-column prop="module" label="模块" width="150">
              <template #default="scope">
                <el-icon style="margin-right: 8px">
                  <component :is="scope.row.icon" />
                </el-icon>
                {{ scope.row.module }}
              </template>
            </el-table-column>
            <el-table-column prop="menus" label="菜单数量" width="120">
              <template #default="scope">
                <el-tag type="success" size="small">{{ scope.row.menus }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="buttons" label="按钮权限" width="120">
              <template #default="scope">
                <el-tag type="warning" size="small">{{ scope.row.buttons }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="total" label="总权限数" width="120">
              <template #default="scope">
                <el-tag type="primary" size="small">{{ scope.row.total }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" show-overflow-tooltip></el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="scope">
                <el-button 
                  type="primary" 
                  size="small" 
                  @click="navigateToModule(scope.row.path)"
                >
                  管理权限
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
        
        <el-table
          :data="menuTree"
          style="width: 100%"
          border
          row-key="id"
          default-expand-all
          :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
          v-loading="menuLoading"
          :default-sort="{ prop: 'sort', order: 'ascending' }"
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
          <el-table-column prop="sort" label="排序" width="80"></el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                {{ scope.row.status === 1 ? '显示' : '隐藏' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="280" fixed="right">
            <template #default="scope">
              <el-button type="primary" size="small" @click="handleEditMenu(scope.row)">编辑</el-button>
              <el-button type="success" size="small" @click="handleAddChildMenu(scope.row)" v-if="scope.row.type < 2">添加子菜单</el-button>
              <el-button type="info" size="small" @click="handleGenerateCrudButtons(scope.row)" v-if="scope.row.type === 1">生成CRUD按钮</el-button>
              <el-button type="danger" size="small" @click="handleDeleteMenu(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    
    <!-- 角色添加/编辑对话框 -->
    <el-dialog
      :title="roleDialogTitle"
      v-model="roleDialogVisible"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="roleForm" :rules="roleRules" ref="roleFormRef" label-width="100px">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="roleForm.name" placeholder="请输入角色名称"></el-input>
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="roleForm.code" placeholder="请输入角色编码"></el-input>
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
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="roleDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveRole" :loading="roleSaveLoading">确认</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 分配权限对话框 -->
    <el-dialog
      title="分配权限"
      v-model="permissionDialogVisible"
      width="900px"
      :close-on-click-modal="false"
      @open="onPermissionDialogOpen"
    >
      <div class="current-role">当前角色：<strong>{{ currentRole.name }}</strong></div>
      
      <!-- 权限分配选项 -->
      <div class="permission-options">
        <el-radio-group v-model="permissionViewMode" @change="handlePermissionViewChange">
          <el-radio-button label="tree">树形视图</el-radio-button>
          <el-radio-button label="table">表格视图</el-radio-button>
        </el-radio-group>
        
        <el-checkbox v-model="showButtonsOnly" @change="handleShowButtonsChange">
          仅显示按钮权限
        </el-checkbox>
        
        <el-button type="primary" size="small" @click="expandAllMenus">
          {{ allExpanded ? '收起全部' : '展开全部' }}
        </el-button>
        
        <el-button type="success" size="small" @click="checkAllPermissions">
          全选
        </el-button>
        
        <el-button type="warning" size="small" @click="uncheckAllPermissions">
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
          default-expand-all
        >
          <template #default="{ node, data }">
            <div class="menu-node">
              <span class="menu-name">{{ data.name }}</span>
              
              <!-- 菜单类型标签 -->
              <el-tag v-if="data.type === 0" type="primary" size="small" class="menu-type-tag">目录</el-tag>
              <el-tag v-else-if="data.type === 1" type="success" size="small" class="menu-type-tag">菜单</el-tag>
              <el-tag v-else-if="data.type === 2" type="warning" size="small" class="menu-type-tag">
                {{ getButtonTypeText(data.buttonType) }}
              </el-tag>
              
              <!-- 权限标识 -->
              <span v-if="data.permission" class="permission-code">{{ data.permission }}</span>
              
              <!-- 路由信息 -->
              <span v-if="data.path" class="route-path">{{ data.path }}</span>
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
          
          <el-table-column prop="buttonType" label="按钮类型" width="120" v-if="hasButtonPermissions">
            <template #default="scope">
              <el-tag v-if="scope.row.type === 2 && scope.row.buttonType" 
                      :type="getButtonTypeTag(scope.row.buttonType)" size="small">
                {{ getButtonTypeText(scope.row.buttonType) }}
              </el-tag>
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
            确认分配 ({{ selectedCount }}项权限)
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 菜单添加/编辑对话框 -->
    <el-dialog
      :title="menuDialogTitle"
      v-model="menuDialogVisible"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="menuForm" :rules="menuRules" ref="menuFormRef" label-width="100px">
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="menuForm.parentId"
            :data="menuTree"
            check-strictly
            default-expand-all
            node-key="id"
            :render-after-expand="false"
            :props="{ label: 'name', children: 'children' }"
            placeholder="请选择上级菜单"
            style="width: 100%"
          ></el-tree-select>
        </el-form-item>
        <el-form-item label="菜单类型" prop="type">
          <el-radio-group v-model="menuForm.type">
            <el-radio :label="0">目录</el-radio>
            <el-radio :label="1">菜单</el-radio>
            <el-radio :label="2">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称" prop="name">
          <el-input v-model="menuForm.name" placeholder="请输入菜单名称"></el-input>
        </el-form-item>
        <el-form-item label="路由路径" prop="path" v-if="menuForm.type !== 2">
          <el-input v-model="menuForm.path" placeholder="请输入路由路径"></el-input>
        </el-form-item>
        <el-form-item label="组件路径" prop="component" v-if="menuForm.type === 1">
          <el-input v-model="menuForm.component" placeholder="请输入组件路径"></el-input>
        </el-form-item>
        <el-form-item label="权限标识" prop="permission">
          <el-input v-model="menuForm.permission" placeholder="请输入权限标识"></el-input>
        </el-form-item>
        <el-form-item label="按钮类型" prop="buttonType" v-if="menuForm.type === 2">
          <el-select v-model="menuForm.buttonType" placeholder="请选择按钮类型">
            <el-option label="新增" value="add"></el-option>
            <el-option label="编辑" value="edit"></el-option>
            <el-option label="删除" value="delete"></el-option>
            <el-option label="查看" value="view"></el-option>
            <el-option label="导出" value="export"></el-option>
            <el-option label="导入" value="import"></el-option>
            <el-option label="打印" value="print"></el-option>
            <el-option label="审核" value="audit"></el-option>
            <el-option label="提交" value="submit"></el-option>
            <el-option label="撤销" value="cancel"></el-option>
            <el-option label="自定义" value="custom"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="图标" prop="icon" v-if="menuForm.type !== 2">
          <el-input v-model="menuForm.icon" placeholder="请输入图标名称"></el-input>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="menuForm.sort" :min="0" :max="999" style="width: 100%"></el-input-number>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="menuForm.status">
            <el-radio :label="1">显示</el-radio>
            <el-radio :label="0">隐藏</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="menuDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveMenu" :loading="menuSaveLoading">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { api } from '../../services/api';
import { usePermission } from '../../composables/usePermission';
import {
  User, Menu, DataAnalysis, Refresh, Download, Operation,
  Setting, Folder, Document, OfficeBuilding, Box, ShoppingCart,
  Wallet, Money, CircleCheck, Tools
} from '@element-plus/icons-vue';

const router = useRouter();
const { hasPermission } = usePermission();

// 数据状态
const loading = ref(false);
const roleCount = ref(0);
const menuCount = ref(0);
const permissionCount = ref(0);

// 权限概览数据
const permissionSummary = ref([
  {
    module: '系统管理',
    icon: 'Setting',
    menus: 0,
    buttons: 0,
    total: 0,
    path: '/system',
    description: '用户、角色、菜单等系统基础权限管理'
  },
  {
    module: '基础资料',
    icon: 'Folder',
    menus: 0,
    buttons: 0,
    total: 0,
    path: '/baseData',
    description: '物料、客户、供应商等基础数据管理权限'
  },
  {
    module: '库存管理',
    icon: 'Box',
    menus: 0,
    buttons: 0,
    total: 0,
    path: '/inventory',
    description: '库存查询、出入库等仓储管理权限'
  },
  {
    module: '生产管理',
    icon: 'Tools',
    menus: 0,
    buttons: 0,
    total: 0,
    path: '/production',
    description: '生产计划、任务、报工等生产流程权限'
  },
  {
    module: '采购管理',
    icon: 'ShoppingCart',
    menus: 0,
    buttons: 0,
    total: 0,
    path: '/purchase',
    description: '采购申请、订单、入库等采购管理权限'
  },
  {
    module: '销售管理',
    icon: 'Wallet',
    menus: 0,
    buttons: 0,
    total: 0,
    path: '/sales',
    description: '销售订单、出库、退货等销售管理权限'
  },
  {
    module: '财务管理',
    icon: 'Money',
    menus: 0,
    buttons: 0,
    total: 0,
    path: '/finance',
    description: '应收应付、资产管理等财务权限'
  },
  {
    module: '质量管理',
    icon: 'CircleCheck',
    menus: 0,
    buttons: 0,
    total: 0,
    path: '/quality',
    description: '来料检验、成品检验等质量管理权限'
  }

// 菜单相关
const menuList = ref([]);
const menuTree = ref([]);
const menuLoading = ref(false);
const menuSaveLoading = ref(false);
const menuDialogVisible = ref(false);
const menuDialogTitle = ref('新增菜单');
const menuFormRef = ref(null);

// 权限分配相关
const permissionDialogVisible = ref(false);
const permissionTreeRef = ref(null);
const permissionTableRef = ref(null);
const permissionSaveLoading = ref(false);
const currentRole = ref({});
const selectedMenuIds = ref([]);

// 权限视图相关
const permissionViewMode = ref('tree');
const showButtonsOnly = ref(false);
const allExpanded = ref(true);
const expandedKeys = ref([]);
const filteredMenuTree = ref([]);
const flattenMenuData = ref([]);
const selectedCount = ref(0);

// 权限控制
const { hasPermission, canEdit, canDelete, canAdd, canView } = usePermission();

// 角色表单
const roleForm = reactive({
  id: null,
  name: '',
  code: '',
  description: '',
  status: 1
});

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
});

// 角色表单验证规则
const roleRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' }
  ]
};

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
};

// 加载角色列表
const loadRoles = async () => {
  roleLoading.value = true;
  try {
    const response = await api.get('/system/roles');
    
    // 确保处理的是数组数据
    let responseData = response.data;
    
    if (Array.isArray(responseData)) {
      roleList.value = responseData;
    } else if (responseData && responseData.data && Array.isArray(responseData.data)) {
      roleList.value = responseData.data;
    } else if (responseData && responseData.list && Array.isArray(responseData.list)) {
      roleList.value = responseData.list;
    } else {
      console.error('Expected array for roles but got:', typeof responseData, responseData);
      roleList.value = []; // 确保是空数组
    }
  } catch (error) {
    console.error('加载角色列表失败:', error);
    roleList.value = []; // 确保错误时也是空数组
    ElMessage.error('加载角色列表失败');
  } finally {
    roleLoading.value = false;
  }
};

// 加载菜单数据
const loadMenus = async () => {
  try {
    menuLoading.value = true;
    console.log('开始加载菜单数据...');
    const response = await api.get('/system/menus');
    console.log('菜单数据响应:', response);
    
    // 检查响应数据
    if (!response || !response.data) {
      console.error('菜单数据响应无效:', response);
      ElMessage.error('加载菜单失败：响应数据无效');
      return;
    }
    
    let menuData = response.data;
    // 如果响应数据被包装在data字段中
    if (!Array.isArray(menuData) && menuData.data) {
      menuData = menuData.data;
    }
    
    if (Array.isArray(menuData)) {
      menuList.value = menuData;
      console.log('原始菜单数据:', menuList.value);
      
      // 构建菜单树
      menuTree.value = buildTree(menuList.value);
      console.log('构建的菜单树:', menuTree.value);
    } else {
      console.error('菜单数据格式错误:', menuData);
      ElMessage.error('加载菜单失败：数据格式错误');
    }
  } catch (error) {
    console.error('加载菜单失败:', error);
    if (error.response?.status === 401) {
      ElMessage.error('请先登录');
    } else {
      ElMessage.error('加载菜单失败：' + (error.response?.data?.message || error.message));
    }
  } finally {
    menuLoading.value = false;
  }
};

// 构建树形结构
const buildTree = (list) => {
  const map = {};
  const tree = [];

  // 首先创建一个以id为键的映射
  list.forEach(item => {
    map[item.id] = { ...item, children: [] };
  });

  // 然后构建树形结构
  list.forEach(item => {
    const node = map[item.id];
    if (item.parent_id === null || item.parent_id === 0) {
      // 顶级节点直接加入树中
      tree.push(node);
    } else {
      // 将当前节点添加到父节点的children中
      const parent = map[item.parent_id];
      if (parent) {
        parent.children.push(node);
      }
    }
  });

  // 对树进行排序
  const sortTree = (nodes) => {
    nodes.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        sortTree(node.children);
      }
    });
  };
  sortTree(tree);

  return tree;
};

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
      await api.delete(`/system/roles/${row.id}`);
      ElMessage.success('删除成功');
      loadRoles();
    } catch (error) {
      console.error('删除失败:', error);
      ElMessage.error('删除失败: ' + error.message);
    }
  }).catch(() => {});
};

// 新增角色
const showAddRoleDialog = () => {
  roleDialogTitle.value = '新增角色';
  resetRoleForm();
  roleDialogVisible.value = true;
};

// 编辑角色
const handleEditRole = (row) => {
  roleDialogTitle.value = '编辑角色';
  resetRoleForm();
  
  // 填充表单数据
  Object.keys(roleForm).forEach(key => {
    if (key in row) {
      roleForm[key] = row[key];
    }
  });
  
  roleDialogVisible.value = true;
};

// 切换角色状态
const handleToggleRoleStatus = (row) => {
  const statusText = row.status === 1 ? '禁用' : '启用';
  const newStatus = row.status === 1 ? 0 : 1;
  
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
      await api.put(`/system/roles/${row.id}/status`, { status: newStatus });
      ElMessage.success(`${statusText}成功`);
      loadRoles();
    } catch (error) {
      console.error(`${statusText}失败:`, error);
      ElMessage.error(`${statusText}失败`);
    }
  }).catch(() => {});
};

// 分配权限
const handleRolePermission = async (row) => {
  try {
    console.log('开始分配权限，角色:', row);
    currentRole.value = row;
    
    // 先加载菜单数据
    console.log('加载菜单数据...');
    await loadMenus();
    
    if (!menuList.value || menuList.value.length === 0) {
      console.error('菜单数据为空');
      ElMessage.error('无法加载菜单数据');
      return;
    }
    
    // 显示对话框
    permissionDialogVisible.value = true;
    
    // 获取角色权限
    console.log('获取角色权限...');
    const response = await api.get(`/system/roles/${row.id}/permissions`);
    console.log('角色权限响应:', response);
    
    if (!response || !response.data) {
      console.error('角色权限响应无效:', response);
      ElMessage.error('获取角色权限失败：响应数据无效');
      return;
    }
    
    // 设置选中的菜单ID
    selectedMenuIds.value = Array.isArray(response.data) ? response.data : [];
    console.log('已选择的菜单权限:', selectedMenuIds.value);
    
    // 确保树形组件更新选中状态
    if (permissionTreeRef.value) {
      console.log('更新树形组件选中状态');
      permissionTreeRef.value.setCheckedKeys(selectedMenuIds.value);
    } else {
      console.error('树形组件引用未找到');
    }
  } catch (error) {
    console.error('获取角色权限失败:', error);
    if (error.response?.status === 401) {
      ElMessage.error('请先登录');
    } else {
      ElMessage.error('获取角色权限失败：' + (error.response?.data?.message || error.message));
    }
  }
};

// 保存角色
const saveRole = async () => {
  if (!roleFormRef.value) return;
  
  await roleFormRef.value.validate(async (valid) => {
    if (valid) {
      roleSaveLoading.value = true;
      try {
        if (roleForm.id) {
          // 更新
          await api.put(`/system/roles/${roleForm.id}`, roleForm);
          ElMessage.success('更新成功');
        } else {
          // 新增
          await api.post('/system/roles', roleForm);
          ElMessage.success('添加成功');
        }
        roleDialogVisible.value = false;
        loadRoles();
      } catch (error) {
        console.error('保存角色失败:', error);
        ElMessage.error('保存角色失败');
      } finally {
        roleSaveLoading.value = false;
      }
    }
  });
};

// 保存角色权限
const saveRolePermission = async () => {
  permissionSaveLoading.value = true;
  try {
    let menuIds = [];
    
    if (permissionViewMode.value === 'tree') {
      // 树形视图：获取选中和半选中的节点
      if (permissionTreeRef.value) {
        const checkedKeys = permissionTreeRef.value.getCheckedKeys();
        const halfCheckedKeys = permissionTreeRef.value.getHalfCheckedKeys();
        menuIds = [...checkedKeys, ...halfCheckedKeys];
      } else {
        menuIds = selectedMenuIds.value;
      }
    } else {
      // 表格视图：直接使用选中的ID
      menuIds = selectedMenuIds.value;
    }
    
    console.log('选中的菜单ID:', menuIds);
    console.log('当前角色:', currentRole.value);
    
    // 验证权限数据
    const permissionsByLevel = {
      level1: menuIds.filter(id => {
        const item = findMenuItemById(menuList.value, id);
        return item && item.type === 0;
      }),
      level2: menuIds.filter(id => {
        const item = findMenuItemById(menuList.value, id);
        return item && item.type === 1;
      }),
      level3: menuIds.filter(id => {
        const item = findMenuItemById(menuList.value, id);
        return item && item.type === 2;
      })
    };
    
    console.log('权限分级统计:', permissionsByLevel);
    
    const response = await api.put(`/system/roles/${currentRole.value.id}/permissions`, { 
      menuIds,
      permissionsByLevel
    });
    console.log('保存权限响应:', response);
    
    ElMessage.success(`权限分配成功！共分配 ${menuIds.length} 项权限（一级：${permissionsByLevel.level1.length}，二级：${permissionsByLevel.level2.length}，三级：${permissionsByLevel.level3.length}）`);
    permissionDialogVisible.value = false;
  } catch (error) {
    console.error('保存角色权限失败:', error);
    console.error('错误详情:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    ElMessage.error('保存角色权限失败: ' + (error.response?.data?.message || error.message));
  } finally {
    permissionSaveLoading.value = false;
  }
};

// 根据ID查找菜单项
const findMenuItemById = (menuList, id) => {
  const findInList = (list) => {
    for (const item of list) {
      if (item.id === id) {
        return item;
      }
      if (item.children && item.children.length > 0) {
        const found = findInList(item.children);
        if (found) return found;
      }
    }
    return null;
  };
  return findInList(menuList);
};

// 权限对话框打开时的处理
const onPermissionDialogOpen = async () => {
  console.log('权限对话框已打开，开始准备数据');
  try {
    // 确保菜单数据已加载
    if (!menuList.value || menuList.value.length === 0) {
      await loadMenus();
    }
    
    // 确保菜单树已构建
    if (menuTree.value.length === 0) {
      menuTree.value = buildTree(menuList.value);
    }
    
    // 初始化过滤菜单树
    updateFilteredMenuTree();
    
    // 等待DOM更新
    await nextTick();
    
    console.log('权限对话框数据准备完成');
  } catch (error) {
    console.error('权限对话框打开时出错:', error);
    ElMessage.error('准备权限数据失败');
  }
};

// 更新过滤后的菜单树
const updateFilteredMenuTree = () => {
  if (!menuTree.value || menuTree.value.length === 0) {
    filteredMenuTree.value = [];
    flattenMenuData.value = [];
    return;
  }

  if (showButtonsOnly.value) {
    // 只显示按钮权限
    const filterButtons = (nodes) => {
      return nodes.filter(node => {
        if (node.type === 2) {
          return true;
        }
        if (node.children && node.children.length > 0) {
          node.children = filterButtons(node.children);
          return node.children.length > 0;
        }
        return false;
      });
    };
    filteredMenuTree.value = filterButtons(JSON.parse(JSON.stringify(menuTree.value)));
  } else {
    // 显示完整菜单树
    filteredMenuTree.value = JSON.parse(JSON.stringify(menuTree.value));
  }
  
  // 更新扁平化数据
  updateFlattenData();
};

// 扁平化菜单数据
const updateFlattenData = () => {
  const flatten = (nodes, level = 1) => {
    let result = [];
    nodes.forEach(node => {
      result.push({
        ...node,
        level
      });
      if (node.children && node.children.length > 0) {
        result = result.concat(flatten(node.children, level + 1));
      }
    });
    return result;
  };
  
  let sourceData = showButtonsOnly.value ? 
    filteredMenuTree.value : 
    menuTree.value;
  
  flattenMenuData.value = flatten(sourceData);
};

// 权限视图模式切换
const handlePermissionViewChange = async (mode) => {
  permissionViewMode.value = mode;
  updateFilteredMenuTree();
  
  // 等待DOM更新
  await nextTick();
  
  // 同步选中状态
  if (mode === 'tree' && permissionTreeRef.value) {
    permissionTreeRef.value.setCheckedKeys(selectedMenuIds.value);
  } else if (mode === 'table' && permissionTableRef.value) {
    // 表格视图需要在数据更新后重新设置选中状态
    const selectedRows = flattenMenuData.value.filter(item => 
      selectedMenuIds.value.includes(item.id)
    );
    selectedRows.forEach(row => {
      permissionTableRef.value.toggleRowSelection(row, true);
    });
  }
};

// 显示模式切换
const handleShowButtonsChange = () => {
  updateFilteredMenuTree();
};

// 展开全部菜单
const expandAllMenus = () => {
  allExpanded.value = !allExpanded.value;
  if (allExpanded.value) {
    // 展开所有节点
    const getAllIds = (nodes) => {
      let ids = [];
      nodes.forEach(node => {
        ids.push(node.id);
        if (node.children && node.children.length > 0) {
          ids = ids.concat(getAllIds(node.children));
        }
      });
      return ids;
    };
    expandedKeys.value = getAllIds(filteredMenuTree.value);
  } else {
    // 收起所有节点
    expandedKeys.value = [];
  }
};

// 节点选择处理
const handleNodeCheck = (data, checked) => {
  console.log('节点选择:', data.name, checked);
  updateSelectedCount();
};

// 表格选择处理
const handleTableSelection = (selection) => {
  selectedMenuIds.value = selection.map(item => item.id);
  updateSelectedCount();
  console.log('表格选择变化，选中项数:', selectedMenuIds.value.length);
};

// 更新选中数量
const updateSelectedCount = () => {
  selectedCount.value = selectedMenuIds.value.length;
};

// 全选权限
const checkAllPermissions = () => {
  if (permissionViewMode.value === 'tree') {
    const getAllIds = (nodes) => {
      let ids = [];
      nodes.forEach(node => {
        ids.push(node.id);
        if (node.children && node.children.length > 0) {
          ids = ids.concat(getAllIds(node.children));
        }
      });
      return ids;
    };
    selectedMenuIds.value = getAllIds(filteredMenuTree.value);
    if (permissionTreeRef.value) {
      permissionTreeRef.value.setCheckedKeys(selectedMenuIds.value);
    }
  } else {
    // 表格视图全选
    selectedMenuIds.value = flattenMenuData.value.map(item => item.id);
  }
  updateSelectedCount();
};

// 全不选权限
const uncheckAllPermissions = () => {
  selectedMenuIds.value = [];
  if (permissionTreeRef.value) {
    permissionTreeRef.value.setCheckedKeys([]);
  }
  updateSelectedCount();
};

// 获取级别标签类型
const getLevelTagType = (level) => {
  const typeMap = {
    1: 'primary',
    2: 'success',
    3: 'warning'
  };
  return typeMap[level] || 'info';
};

// 过滤节点
const filterNode = (value, data) => {
  if (!value) return true;
  return data.name.toLowerCase().includes(value.toLowerCase()) || 
         (data.permission && data.permission.toLowerCase().includes(value.toLowerCase()));
};

// 计算是否有按钮权限显示
const hasButtonPermissions = computed(() => {
  return flattenMenuData.value.some(item => item.type === 2);
});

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
};

// 获取按钮类型标签类型
const getButtonTypeTag = (buttonType) => {
  return buttonTypes[buttonType]?.tagType || '';
};

// 获取按钮类型文本
const getButtonTypeText = (buttonType) => {
  return buttonTypes[buttonType]?.text || buttonType || '未知';
};

// 新增菜单
const showAddMenuDialog = () => {
  menuDialogTitle.value = '新增菜单';
  resetMenuForm();
  menuForm.parentId = 0; // 默认顶级菜单
  menuDialogVisible.value = true;
};

// 添加子菜单
const handleAddChildMenu = (row) => {
  menuDialogTitle.value = '新增子菜单';
  resetMenuForm();
  menuForm.parentId = row.id;
  
  // 如果父级是目录，则子级默认为菜单
  if (row.type === 0) {
    menuForm.type = 1;
  }
  // 如果父级是菜单，则子级默认为按钮
  else if (row.type === 1) {
    menuForm.type = 2;
  }
  
  menuDialogVisible.value = true;
};

// 编辑菜单
const handleEditMenu = (row) => {
  menuDialogTitle.value = '编辑菜单';
  resetMenuForm();
  
  // 填充表单数据
  Object.keys(menuForm).forEach(key => {
    if (key in row) {
      menuForm[key] = row[key];
    }
  });
  
  menuDialogVisible.value = true;
};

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
      await api.delete(`/system/menus/${row.id}`);
      ElMessage.success('删除成功');
      loadMenus(); // 重新加载菜单数据
    } catch (error) {
      if(error.response.data && error.response.data.message){
        if( String(error.response.data.message).indexOf('foreign key')>0){
          ElMessage.error('删除失败，有关联数据在使用中');
          return;
        }
      }
      console.error('删除失败:', error);
      ElMessage.error('删除失败: ' + error.message);
    }
  }).catch(() => {});
};

// 保存菜单
const saveMenu = async () => {
  if (!menuFormRef.value) return;
  
  await menuFormRef.value.validate(async (valid) => {
    if (valid) {
      menuSaveLoading.value = true;
      try {
        if (menuForm.id) {
          // 更新
          await api.put(`/system/menus/${menuForm.id}`, menuForm);
          ElMessage.success('更新成功');
        } else {
          // 新增
          const response = await api.post('/system/menus', menuForm);
          ElMessage.success('添加成功');
          // 如果API返回了新创建的菜单ID，更新表单
          if (response.data && response.data.id) {
            menuForm.id = response.data.id;
          }
        }
        menuDialogVisible.value = false;
        loadMenus(); // 重新加载菜单数据
      } catch (error) {
        console.error('保存菜单失败:', error);
        ElMessage.error('保存菜单失败: ' + error.message);
      } finally {
        menuSaveLoading.value = false;
      }
    }
  });
};

// 重置角色表单
const resetRoleForm = () => {
  roleForm.id = null;
  roleForm.name = '';
  roleForm.code = '';
  roleForm.description = '';
  roleForm.status = 1;
  
  // 清除校验
  if (roleFormRef.value) {
    roleFormRef.value.resetFields();
  }
};

// 重置菜单表单
const resetMenuForm = () => {
  menuForm.id = null;
  menuForm.parentId = null;
  menuForm.name = '';
  menuForm.path = '';
  menuForm.component = '';
  menuForm.permission = '';
  menuForm.type = 1;
  menuForm.icon = '';
  menuForm.sort = 0;
  menuForm.status = 1;
  menuForm.buttonType = null;
  
  // 清除校验
  if (menuFormRef.value) {
    menuFormRef.value.resetFields();
  }
};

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
      await api.post('/system/menus/import', { menus: menuPermissions });
      ElMessage.success('菜单数据导入成功');
      loadMenus(); // 重新加载菜单数据
    } catch (error) {
      console.error('导入菜单数据失败:', error);
      ElMessage.error('导入菜单数据失败: ' + error.message);
    }
  }).catch(() => {});
};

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
    );

    const crudButtons = [
      { name: '新增', permission: `${menu.permission}:add`, buttonType: 'add', sort: 1 },
      { name: '编辑', permission: `${menu.permission}:edit`, buttonType: 'edit', sort: 2 },
      { name: '删除', permission: `${menu.permission}:delete`, buttonType: 'delete', sort: 3 },
      { name: '查看', permission: `${menu.permission}:view`, buttonType: 'view', sort: 4 },
      { name: '导出', permission: `${menu.permission}:export`, buttonType: 'export', sort: 5 },
      { name: '导入', permission: `${menu.permission}:import`, buttonType: 'import', sort: 6 }
    ];

    for (const button of crudButtons) {
      const buttonData = {
        parentId: menu.id,
        name: button.name,
        permission: button.permission,
        type: 2,
        buttonType: button.buttonType,
        sort: button.sort,
        status: 1
      };

      await api.post('/system/menus', buttonData);
    }

    ElMessage.success('CRUD按钮权限生成成功');
    loadMenus(); // 重新加载菜单数据
  } catch (error) {
    if (error !== 'cancel') {
      console.error('生成CRUD按钮失败:', error);
      ElMessage.error('生成CRUD按钮失败: ' + (error.response?.data?.message || error.message));
    }
  }
};
const handleGenerateCrudButtonsNoConfirm = async (menu) => {
  try {
    const crudButtons = [
      { name: '新增', permission: `${menu.permission}:add`, buttonType: 'add', sort: 1 },
      { name: '编辑', permission: `${menu.permission}:edit`, buttonType: 'edit', sort: 2 },
      { name: '删除', permission: `${menu.permission}:delete`, buttonType: 'delete', sort: 3 },
      { name: '查看', permission: `${menu.permission}:view`, buttonType: 'view', sort: 4 },
      { name: '导出', permission: `${menu.permission}:export`, buttonType: 'export', sort: 5 },
      { name: '导入', permission: `${menu.permission}:import`, buttonType: 'import', sort: 6 }
    ];

    for (const button of crudButtons) {
      const buttonData = {
        parentId: menu.id,
        name: button.name,
        permission: button.permission,
        type: 2,
        buttonType: button.buttonType,
        sort: button.sort,
        status: 1
      };

      await api.post('/system/menus', buttonData);
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('生成CRUD按钮失败:', error);
      ElMessage.error('生成CRUD按钮失败: ' + (error.response?.data?.message || error.message));
    }
  }
};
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
    );

    const menus = menuList.value.filter(menu => menu.type === 1); // 筛选二级菜单
    
    for (const menu of menus) {
      await handleGenerateCrudButtonsNoConfirm(menu);
    }
    loadMenus(); // 重新加载菜单数据
    ElMessage.success('所有菜单的按钮权限生成完成');
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量生成按钮权限失败:', error);
      ElMessage.error('批量生成按钮权限失败');
    }
  }
};

// 递归查找菜单项


// 页面加载时执行
onMounted(() => {
  loadRoles();
  loadMenus();
});
</script>

<style scoped>
.permissions-dashboard {
  padding: 20px;
  height: 100%;
}

/* 仪表盘卡片样式 */
.dashboard-card {
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 20px;
}

.dashboard-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

.card-content {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.role-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.menu-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stats-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.card-info {
  flex: 1;
}

.card-info h3 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
}

.card-info p {
  margin: 0 0 10px 0;
  color: #909399;
  font-size: 14px;
}

.card-stats {
  display: flex;
  gap: 5px;
}

/* 快速操作卡片 */
.quick-actions-card {
  border: 1px solid #ebeef5;
}

.quick-actions-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.quick-actions-card h4 {
  margin: 0;
  color: #303133;
}

.quick-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* 概览卡片 */
.overview-card {
  border: 1px solid #ebeef5;
}

.overview-card .card-header h4 {
  margin: 0;
  color: #303133;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .permissions-dashboard {
    padding: 10px;
  }
  
  .card-content {
    flex-direction: column;
    text-align: center;
    gap: 10px;
  }
  
  .card-icon {
    width: 50px;
    height: 50px;
    font-size: 20px;
  }
  
  .quick-actions {
    flex-direction: column;
  }
  
  .quick-actions .el-button {
    width: 100%;
  }
}

/* 表格样式调整 */
.el-table :deep(.el-table__row:hover) {
  background-color: #f5f7fa;
}

/* 卡片悬浮效果 */
.el-card.is-hover-shadow:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-color: #c0c4cc;
}
</style>