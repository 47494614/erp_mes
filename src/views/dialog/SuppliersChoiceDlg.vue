<template>
  <el-dialog
      v-model="staffDialogVisible"
      title="选择供应商"
      width="900px"
    >
    <el-row :gutter="20">
      <!-- 左侧部门树 -->
      <el-col :span="6" :xs="24">
        <el-card class="h-1/1">
          <SuppliersCateTree ref="refSuppliersCateTree" @node-click="handleDeptNodeClick" />
        </el-card>
      </el-col>
      <el-col :span="18" :xs="24">
        <!-- 搜索 -->
        <el-card>
          <el-form
            
            :model="queryParams"
            ref="queryFormRef"
            :inline="true"
            
          >
            <el-row :gutter="20"> 
              <el-col :span="21"> 
                <el-form-item width="400px" label="供应商名称" prop="code">
                  <el-input 
                    v-model="queryParams.name"
                    placeholder="供应商名称"
                    clearable
                    @keyup.enter="handleQuery"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="3"> 
                <el-form-item>
                  <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
                </el-form-item>
              </el-col>
            </el-row>
            
            
           
          </el-form>
        </el-card>
        <el-card>
          <el-table :header-cell-class-name="headerCellClass" ref="tableRef" v-loading="loading" :data="list" highlight-current-row @current-change="handleCurrentChange" @row-click="handleRowClick" @select="handleSelect" >
            <el-table-column type="selection" width="50"/>
            <el-table-column prop="code" label="供应商编码" width="120">
              <template #default="scope">
                {{ scope.row.code || scope.row.supplier_code }}
              </template>
            </el-table-column>
            <el-table-column prop="name" label="供应商名称" min-width="200">
              <template #default="scope">
                <el-tooltip :content="scope.row.name || scope.row.supplier_name" placement="top" :show-after="500">
                  <span class="ellipsis-cell">{{ scope.row.name || scope.row.supplier_name }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="cate_name" label="分类名称" min-width="120"/>
            <el-table-column prop="contact_person" label="联系人" width="200">
              <template #default="scope">
                {{ scope.row.contact_person || scope.row.contact || scope.row.contactPerson || '无' }}
              </template>
            </el-table-column>
            <el-table-column prop="contact_phone" label="联系电话" width="120">
              <template #default="scope">
                {{ scope.row.contact_phone || scope.row.phone || scope.row.contactPhone || '无' }}
              </template>
            </el-table-column>
            
            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <el-tag :type="(scope.row.status || scope.row.is_active) === 1 ? 'success' : 'danger'">
                  {{ (scope.row.status || scope.row.is_active) === 1 ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="address" label="地址" min-width="200">
              <template #default="scope">
                <el-tooltip :content="scope.row.address || '无'" placement="top" :show-after="500">
                  <span class="ellipsis-cell">{{ scope.row.address || '无' }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
           
          </el-table>
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :small="false"
              :disabled="false"
              :background="true"
              layout="total, sizes, prev, pager, next, jumper"
              :total="total"
              @size-change="handleSizeChange"
              @current-change="handleCurrentPageChange"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="staffDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleStaffConfirm">确定</el-button>
        </span>
      </template>
  </el-dialog>
</template>
<script setup>
import { ref, reactive, onMounted, nextTick, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { api,baseDataApi,supplierApi } from '../../services/api';
import SuppliersCateTree from '@/views/dialog/SuppliersCateTree.vue'
import { handleTree } from '../../utils/tree';
//import type { TableInstance } from 'element-plus'
defineOptions({ name: 'suppliersCateDlg' })

const staffDialogVisible = ref(false)
const tableRef = ref()
const currentRow = ref()
const refSuppliersCateTree= ref(null);
const handleSelect = (selection, row) => {
  selectedMaterials.value = selection
  console.log(selection);
  //currentRow.value=row;
  if(choiceMultRef.value ) return ;
  // 如果本次选择后，选中数组长度大于1，说明用户想选新的行
  if (selection.length > 1) {
    const lastSelectedRow = selection[selection.length - 1]; // 获取最新选中的行
    // 清空所有选中状态
    selection.forEach((item) => {
      tableRef.value.toggleRowSelection(item, false);
    });
    // 下一次DOM更新后，再重新选中用户最后点击的那一行
    nextTick(() => {
      tableRef.value.toggleRowSelection(lastSelectedRow, true);
      currentRow.value = [lastSelectedRow];
    });
  } else {
    // 正常单选或取消选择时，更新当前选中状态
    currentRow.value = selection;
  }
};
const headerCellClass = ({ columnIndex }) => {
  if(choiceMultRef.value === true) return "";
  if (columnIndex === 0) {
    return 'hide-checkbox'
  }
  return ''
}

// 处理行点击
const handleRowClick = (row) => {
  if(choiceMultRef.value === true) return;
  // 清空所有选中状态
  tableRef.value.clearSelection()
  // 选中当前行
  tableRef.value.toggleRowSelection(row, true)
}
const handleCurrentChange = (val) => {
  currentRow.value = val;
  if(!choiceMultRef.value) selectedMaterials.value = [val];
}
const choiceMultRef = ref(false);
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const currentPage = ref(1);
const pageSize = ref(10);
const list = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 6,
  code: null,
  name: null,
  cate_id: null
})

const selectedMaterials = ref([]);

const queryFormRef = ref() // 搜索的表单
//type CallbackFunction = ( data) => void;
const choiceItemCallbackRef = ref(null);

// 分页相关
const handleSizeChange = (val) => {
  pageSize.value = val;
  getList();
};

const handleCurrentPageChange = (val) => {
  currentPage.value = val;
  getList();
};
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      code: queryParams.code,
      name: queryParams.name,
      cate_id: queryParams.cate_id
    };
    const resp = await supplierApi.getSuppliersPage(params);
    list.value = resp.data.data
    total.value = resp.data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1;
  currentPage.value = 1;
  getList()
}


/** 处理部门被点击 */
const handleDeptNodeClick = async (row) => {
  if (row === undefined) {
    queryParams.cate_id = undefined
    currentPage.value = 1;
    await getList()
  } else {
    queryParams.cate_id = row.id;
    currentPage.value = 1;
    await getList()
  }
}
// 确认选择仓库
const handleStaffConfirm = async () => {
  if(!choiceMultRef.value) {
    // if ( !currentRow.value) {
    //   ElMessage.warning('请点击选择一个')
    //   return
    // }
    if(selectedMaterials.value.length<=0 ) {
      ElMessage.warning('请选择一个')
      return
    }
    // 添加选中的商品到表单
    for (const materials of selectedMaterials.value) {
      // 获取商品详细信息
      try {
        if(choiceItemCallbackRef.value)
          choiceItemCallbackRef.value(materials);
        
      } catch (error) {
        
      }
    }
    staffDialogVisible.value = false;
    selectedMaterials.value = [];
  }else{
    if(selectedMaterials.value.length<=0 ) {
      ElMessage.warning('请选择一个')
      return
    }
    // 添加选中的商品到表单
    for (const materials of selectedMaterials.value) {
      // 获取商品详细信息
      try {
        if(choiceItemCallbackRef.value)
          choiceItemCallbackRef.value(materials);
        
      } catch (error) {
        
      }
    }
    
    staffDialogVisible.value = false;
    selectedMaterials.value = [];
  }
 
  
}
/** 打开弹窗 */
const openDlg = async ( callback,choiceMult) => {
  await nextTick();
   choiceItemCallbackRef.value = callback;
   if(choiceMult) choiceMultRef.value = true;
   else choiceMultRef.value = false;
   queryParams.cate_id = null;
   queryParams.code = null;
   queryParams.name = null;
   currentPage.value = 1;
   staffDialogVisible.value = true;
   if (refSuppliersCateTree.value && refSuppliersCateTree.value.clearClick) {
      refSuppliersCateTree.value.clearClick()
   }
   await getList()
}
defineExpose({ openDlg }) // 提供 open 方法，用于打开弹窗

</script>
<style scoped>
/*隐藏全选复选框*/
:deep(.hide-checkbox .el-checkbox) {
  display: none;
}
</style>
