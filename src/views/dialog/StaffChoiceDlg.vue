<template>
  <el-dialog
      v-model="staffDialogVisible"
      title="员工"
      width="800px"
    >
    <el-row :gutter="20">
      <!-- 左侧部门树 -->
      <el-col :span="6" :xs="24">
        <el-card class="h-1/1">
          <DeptTree @node-click="handleDeptNodeClick" />
        </el-card>
      </el-col>
      <el-col :span="18" :xs="24">
        <!-- 搜索 -->
        <el-card>
          <el-form
            class="-mb-15px"
            :model="queryParams"
            ref="queryFormRef"
            :inline="true"
            label-width="68px"
          >
            <el-form-item label="员工名称" prop="userName">
              <el-input
                v-model="queryParams.userName"
                placeholder="员工名称"
                clearable
                @keyup.enter="handleQuery"
                class="!w-240px"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
            </el-form-item>
          </el-form>
        </el-card>
        <el-card>
          <el-table :header-cell-class-name="headerCellClass" ref="tableRef" v-loading="loading" :data="list" highlight-current-row @current-change="handleCurrentChange" @row-click="handleRowClick" @select="handleSelect" >
            <el-table-column type="selection" width="50"/>
            <el-table-column label="员工编号" align="center" prop="worker_num" />
            <el-table-column
              label="员工名称"
              prop="user_name"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              label="部门"
              key="deptName"
              prop="deptName"
              :show-overflow-tooltip="true"
            />
            <el-table-column width="160px" label="岗位"  prop="jobName"/>
            <el-table-column label="手机号码" prop="phone" width="120" />
            <el-table-column label="状态" key="status">
              <template #default="scope">
                <el-switch
                  v-model="scope.row.status"
                  :active-value="0"
                  :inactive-value="1"
                />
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
          <!-- <Pagination
            :total="total"
            v-model:page="queryParams.pageNo"
            v-model:limit="queryParams.pageSize"
            @pagination="getList"
          /> -->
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
import { ref, reactive, onMounted, nextTick } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { staffApi,api,systemPostApi } from '../../services/api';
import DeptTree from '@/views/dialog/DeptTree.vue'
import { handleTree } from '../../utils/tree';
//import type { TableInstance } from 'element-plus'
defineOptions({ name: 'SystemStaffChoiceDlg' })

const staffDialogVisible = ref(false)
const tableRef = ref()
const currentRow = ref()

const handleSelect = (selection, row) => {
  selectedMaterials.value = selection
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
  if(!choiceMultRef.value) selectedMaterials.value=[val];
}
const choiceMultRef = ref(false);
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const currentPage = ref(1);
const pageSize = ref(10);
const list = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userName: null,
  deptId: null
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
      limit: pageSize.value,
      userName: queryParams.userName,
      deptId: queryParams.deptId
    };
    const data = await staffApi.getList(params)
    list.value = data.data.items
    total.value = data.data.total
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
    queryParams.deptId = undefined;
    currentPage.value = 1;
    await getList()
  } else {
    queryParams.deptId = row.id;
    currentPage.value = 1;
    await getList()
  }
}
// 确认选择仓库
const handleStaffConfirm = async () => {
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
/** 打开弹窗 */
const openDlg = async ( callback,choiceMult) => {
   choiceItemCallbackRef.value = callback;
   if(choiceMult) choiceMultRef.value = true;
   else choiceMultRef.value = false;
   staffDialogVisible.value = true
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
