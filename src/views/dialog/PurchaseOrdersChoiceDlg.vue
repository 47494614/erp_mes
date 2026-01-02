<template>
  <el-dialog
      v-model="staffDialogVisible"
      title="选择采购单"
      width="900px"
    >
    <el-row :gutter="20">
      <!-- 左侧部门树 -->
     
      <el-col :span="24" :xs="24">
        <!-- 搜索 -->
        <el-card>
          <el-form
            
            :model="queryParams"
            ref="queryFormRef"
            :inline="true"
            
          >
            <el-row :gutter="20"> 
              <el-col :span="21"> 
                <el-form-item width="400px" label="订单编号" prop="keyword">
                  <el-input style="width: 400px;"
                    v-model="queryParams.keyword"
                    placeholder="订单编号/客户名称"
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
            <el-table-column prop="order_no" label="订单编号" min-width="140" show-overflow-tooltip></el-table-column>
            <el-table-column prop="staff_name" label="负责人" min-width="150" show-overflow-tooltip></el-table-column>
            <el-table-column prop="title" label="订单标题" min-width="160"></el-table-column>
            <el-table-column prop="order_date" label="订单日期" min-width="110">
              <template #default="scope">
                {{ formatDate(scope.row.order_date) }}
              </template>
            </el-table-column>
            <el-table-column prop="expected_delivery_date" label="预计到货日期" min-width="120">
              <template #default="scope">
                {{ formatDate(scope.row.expected_delivery_date) }}
              </template>
            </el-table-column>
            
            <el-table-column prop="total_amount" label="订单金额" min-width="120">
              <template #default="scope">
                ¥{{ parseFloat(scope.row.total_amount).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" min-width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
              </template>
            </el-table-column>
            
            <el-table-column prop="paid_status" label="付款状态" width="100" >
              <template #default="{ row }">
                <el-tag :type="parseInt(row.paid_status) === 1 ? 'success' : 'danger'">
                  {{ parseInt(row.paid_status)===1?'已付款':'未付款' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="操作时间" min-width="160">
              <template #default="scope">
                {{ formatDateTime(scope.row.created_at) }}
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
import { api,baseDataApi,stageCateApi,purchaseApi } from '../../services/api';
import PurchaseOrdersTree from '@/views/dialog/PurchaseOrdersTree.vue'
import { formatDate,formatDateTime} from '@/utils/formatters';
//import type { TableInstance } from 'element-plus'
defineOptions({ name: 'stageCateDlg' })

const staffDialogVisible = ref(false)
const tableRef = ref()
const currentRow = ref()
const refPurchaseOrdersTree= ref(null);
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

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'draft': '草稿',
    'pending': '待处理',
    'approved': '已批准',
    'completed': '已完成',
    'cancelled': '已取消'
  };
  return statusMap[status] || status;
};

// 获取状态类型（用于标签颜色）
const getStatusType = (status) => {
  const statusTypeMap = {
    'draft': 'info',
    'pending': 'warning',
    'approved': 'success',
    'completed': 'success',
    'cancelled': 'info'
  };
  return statusTypeMap[status] || '';
};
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
  supplier_id: null,
  keyword: '',
  noInspections:null,
  status: null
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
      keyword: queryParams.keyword,
      supplierId: queryParams.supplier_id,
      noInspections:queryParams.noInspections,
      status: queryParams.status
    };
    const resp = await purchaseApi.getOrders(params);
    list.value = resp.data.items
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
    queryParams.supplier_id = undefined
    currentPage.value = 1;
    await getList()
  } else {
    queryParams.supplier_id = row.id;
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
const openDlg = async ( callback,choiceMult,noInspections,status) => {
  await nextTick();
   choiceItemCallbackRef.value = callback;
   if(choiceMult) choiceMultRef.value = true;
   else choiceMultRef.value = false;
   queryParams.cate_id = null;
   queryParams.code = null;
   queryParams.name = null;
   currentPage.value = 1;
   staffDialogVisible.value = true;
   if (noInspections) queryParams.noInspections = noInspections;
   if (status) queryParams.status = status; 
   if (refPurchaseOrdersTree.value && refPurchaseOrdersTree.value.clearClick) {
      refPurchaseOrdersTree.value.clearClick()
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
