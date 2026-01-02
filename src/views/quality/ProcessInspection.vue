<template>
  <div class="inspection-container">
    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.total }}</div>
        <div class="stat-label">全部检验单</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.pending }}</div>
        <div class="stat-label">待检验</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.passed }}</div>
        <div class="stat-label">合格</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.failed }}</div>
        <div class="stat-label">不合格</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ inspectionStats.rework }}</div>
        <div class="stat-label">返工</div>
      </div>
    </div>

    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>过程检验管理</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <div class="search-container">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchKeyword"
              placeholder="请输入检验单号/工单号/产品名称"
              @keyup.enter="handleSearch"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          
          <el-col :span="4">
            <el-select v-model="statusFilter" placeholder="检验状态" clearable @change="handleSearch" style="width: 100%">
              <el-option label="待检验" value="pending" />
              <el-option label="合格" value="passed" />
              <el-option label="不合格" value="failed" />
              <el-option label="返工" value="rework" />
            </el-select>
          </el-col>
          
          <el-col :span="8">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              @change="handleSearch"
              style="width: 100%"
            />
          </el-col>
          
          <el-col :span="6">
            <div class="search-buttons">
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>查询
              </el-button>
              <el-button @click="handleRefresh">
                <el-icon><Refresh /></el-icon>重置
              </el-button>
              <el-button type="primary" @click="handleCreate">
                <el-icon><Plus /></el-icon>新增
              </el-button>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 检验单列表 -->
      <el-table
        :data="inspectionList"
        border
        style="width: 100%; margin-top: 16px;"
        v-loading="loading"
        :max-height="tableHeight"
      >
        <el-table-column prop="inspectionNo" label="检验单号" min-width="150" />
        <el-table-column prop="productionOrderNo" label="工单号" min-width="150" />
        <el-table-column prop="processName" label="工序名称" min-width="150" />
        <el-table-column prop="productName" label="产品名称" min-width="180" />
        <el-table-column prop="batchNo" label="批次号" min-width="120" />
        <el-table-column prop="quantity" label="检验数量" min-width="100">
          <template #default="scope">
            {{ scope.row.quantity }} {{ scope.row.unit }}
          </template>
        </el-table-column>
        <el-table-column prop="inspectionDate" label="检验日期" min-width="120">
          <template #default="scope">
            {{ formatDate(scope.row.inspectionDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="inspector" label="检验员" min-width="120" />
        <el-table-column prop="status" label="检验状态" min-width="100">
          <template #default="scope">
            <el-tag
              :type="getStatusType(scope.row.status)"
            >
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleView(scope.row)">
              <el-icon><View /></el-icon>查看
            </el-button>
            <el-button
              v-if="scope.row.status === 'pending'"
              link
              type="primary"
              size="small"
              @click="handleInspect(scope.row)"
            >
              <el-icon><Check /></el-icon>检验
            </el-button>
            <el-button
              v-if="scope.row.status !== 'passed'"
              link
              type="warning"
              size="small"
              @click="handleEdit(scope.row)"
            >
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-dropdown v-if="scope.row.status !== 'pending'" @command="command => handleDropdownCommand(command, scope.row)">
              <el-button link type="success" size="small">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="report">查看报告</el-dropdown-item>
                  <el-dropdown-item command="preview">打印预览</el-dropdown-item>
                  <el-dropdown-item v-if="scope.row.status === 'failed'" command="rework">返工</el-dropdown-item>
                  <el-dropdown-item command="print">打印报告</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:currentPage="currentPage"
          v-model:pageSize="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 新建检验单弹窗 -->
    <el-dialog
      v-model="createDialogVisible"
      title="新建过程检验单"
      width="650px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="采购单号" prop="purchaseOrderNo">
          <el-select 
            v-model="form.purchaseOrderNo" 
            placeholder="选择采购单号"
            filterable
            :loading="orderLoading"
            :remote-method="fetchPurchaseOrders"
            @change="handleOrderChange"
          >
            <el-option 
              v-for="order in purchaseOrderOptions" 
              :key="order.id" 
              :label="order.orderNo" 
              :value="order.orderNo" 
            />
            <template #empty>
              <el-empty description="暂无采购单数据" />
            </template>
          </el-select>
        </el-form-item>
        
        <el-form-item label="产品名称" prop="productName">
          <el-input v-model="form.productName" disabled />
        </el-form-item>
        
        <el-form-item label="工序" prop="processId">
          <el-select 
            v-model="form.processId" 
            placeholder="选择工序"
            filterable
          >
            <el-option 
              v-for="process in processOptions" 
              :key="process.id" 
              :label="process.name" 
              :value="process.id" 
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="批次号" prop="batchNo">
          <el-input v-model="form.batchNo" placeholder="请输入批次号" />
        </el-form-item>
        
        <el-form-item label="检验数量" prop="quantity">
          <el-input-number v-model="form.quantity" :min="1" />
          <span class="unit-text">{{ form.unit }}</span>
        </el-form-item>
        
        <el-form-item label="计划检验日期" prop="plannedDate">
          <el-date-picker 
            v-model="form.plannedDate"
            type="date"
            placeholder="选择计划检验日期"
          />
        </el-form-item>
        
        <el-form-item label="备注" prop="note">
          <el-input
            v-model="form.note"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 检验弹窗 -->
    <el-dialog
      v-model="inspectDialogVisible"
      title="过程检验"
      width="1000px"
      destroy-on-close
    >
      <el-form ref="inspectFormRef" :model="inspectForm" :rules="inspectRules" label-width="100px">
        <el-descriptions :column="2" border style="margin-bottom: 20px;">
          <el-descriptions-item label="检验单号">{{ currentInspection?.inspectionNo }}</el-descriptions-item>
          <el-descriptions-item label="工单号">{{ currentInspection?.productionOrderNo }}</el-descriptions-item>
          <el-descriptions-item label="产品名称">{{ currentInspection?.productName }}</el-descriptions-item>
          <el-descriptions-item label="工序名称">{{ currentInspection?.processName }}</el-descriptions-item>
          <el-descriptions-item label="批次号">{{ currentInspection?.batchNo }}</el-descriptions-item>
          <el-descriptions-item label="检验数量">{{ currentInspection?.quantity }} {{ currentInspection?.unit }}</el-descriptions-item>
        </el-descriptions>

        <el-form-item label="检验项目" prop="items">
          <div class="inspection-items">
            <el-table :data="inspectForm.items" border>
              <el-table-column prop="item_name" label="检验项目" min-width="150" />
              <el-table-column prop="standard" label="检验标准" min-width="150" />
              <el-table-column prop="type" label="检验类型" min-width="100">
                <template #default="scope">
                  {{ getInspectionTypeText(scope.row.type) }}
                </template>
              </el-table-column>
              <el-table-column prop="is_critical" label="关键项" width="80">
                <template #default="scope">
                  <el-tag size="small" :type="scope.row.is_critical ? 'danger' : 'info'">
                    {{ scope.row.is_critical ? '是' : '否' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="actual_value" label="实际值" min-width="120">
                <template #default="scope">
                  <el-input v-model="scope.row.actual_value" placeholder="请输入实际值" />
                </template>
              </el-table-column>
              <el-table-column prop="result" label="结果" min-width="100">
                <template #default="scope">
                  <el-select v-model="scope.row.result" placeholder="选择结果">
                    <el-option label="合格" value="passed" />
                    <el-option label="不合格" value="failed" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column prop="remarks" label="备注" min-width="150">
                <template #default="scope">
                  <el-input v-model="scope.row.remarks" placeholder="请输入备注" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-form-item>
        
        <el-form-item label="检验员" prop="inspector_name">
          
          <el-input readonly placeholder="请选择检验员" v-model="inspectForm.inspector_name" @click="openChoiceStaffDlg()" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg()">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
        </el-form-item>
        
        <el-form-item label="检验日期" prop="inspectionDate">
          <el-date-picker
            v-model="inspectForm.inspectionDate"
            type="date"
            placeholder="选择检验日期"
          />
        </el-form-item>
        
        <el-form-item label="备注" prop="note">
          <el-input
            v-model="inspectForm.note"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="inspectDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitInspection">提交检验</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 查看检验单弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="检验单详情"
      width="900px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="检验单号">{{ currentInspection?.inspectionNo }}</el-descriptions-item>
        <el-descriptions-item label="工单号">{{ currentInspection?.productionOrderNo }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentInspection?.productName }}</el-descriptions-item>
        <el-descriptions-item label="工序名称">{{ currentInspection?.processName }}</el-descriptions-item>
        <el-descriptions-item label="批次号">{{ currentInspection?.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="检验数量">{{ currentInspection?.quantity }} {{ currentInspection?.unit }}</el-descriptions-item>
        <el-descriptions-item label="检验日期">{{ formatDate(currentInspection?.inspectionDate) }}</el-descriptions-item>
        <el-descriptions-item label="检验员">{{ currentInspection?.inspector || '-' }}</el-descriptions-item>
        <el-descriptions-item label="检验状态">
          <el-tag :type="getStatusType(currentInspection?.status)">
            {{ getStatusText(currentInspection?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentInspection?.note || '-' }}</el-descriptions-item>
      </el-descriptions>
      
      <!-- 检验项列表 -->
      <div class="inspection-items" v-if="currentInspection?.items?.length">
        <h3>检验项</h3>
        <el-table :data="currentInspection.items" border>
          <el-table-column prop="item_name" label="检验项目" min-width="150" />
          <el-table-column prop="standard" label="检验标准" min-width="150" />
          <el-table-column prop="type" label="检验类型" min-width="100">
            <template #default="scope">
              {{ getInspectionTypeText(scope.row.type) }}
            </template>
          </el-table-column>
          <el-table-column prop="is_critical" label="关键项" width="80">
            <template #default="scope">
              <el-tag size="small" :type="scope.row.is_critical ? 'danger' : 'info'">
                {{ scope.row.is_critical ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="actual_value" label="实际值" min-width="120" />
          <el-table-column prop="result" label="结果" min-width="100">
            <template #default="scope">
              <el-tag :type="scope.row.result === 'passed' ? 'success' : 'danger'">
                {{ scope.row.result === 'passed' ? '合格' : '不合格' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remarks" label="备注" min-width="150" />
        </el-table>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handlePrintReport">打印报告</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 检验报告弹窗 -->
    <el-dialog
      v-model="reportDialogVisible"
      title="过程检验报告"
      width="900px"
      destroy-on-close
    >
      <div ref="reportRef" class="report-container">
        <div class="report-header">
          <h2 class="text-center">过程检验报告</h2>
          <p class="text-center">No. {{ currentInspection?.inspectionNo }}</p>
        </div>
        <el-divider />
        
        <el-descriptions :column="2" border>
        <el-descriptions-item label="检验单号">{{ currentInspection?.inspectionNo }}</el-descriptions-item>
        <el-descriptions-item label="工单号">{{ currentInspection?.productionOrderNo }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentInspection?.productName }}</el-descriptions-item>
        <el-descriptions-item label="工序名称">{{ currentInspection?.processName }}</el-descriptions-item>
        <el-descriptions-item label="批次号">{{ currentInspection?.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="检验数量">{{ currentInspection?.quantity }} {{ currentInspection?.unit }}</el-descriptions-item>
        <el-descriptions-item label="检验员">{{ currentInspection?.inspector }}</el-descriptions-item>
        <el-descriptions-item label="检验日期">{{ formatDate(currentInspection?.inspectionDate) }}</el-descriptions-item> 
          
        <el-descriptions-item label="检验结果">
          <el-tag :type="getStatusType(currentInspection?.status)">
                {{ getStatusText(currentInspection?.status) }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
        
        <div class="report-standards">
          <h3>检验项目</h3>
          <el-table :data="currentInspection?.items" border>
            <el-table-column prop="item_name" label="检验项目" min-width="150" />
            <el-table-column prop="standard" label="检验标准" min-width="150" />
            <el-table-column prop="type" label="检验类型" min-width="100">
              <template #default="scope">
                {{ getInspectionTypeText(scope.row.type) }}
              </template>
            </el-table-column>
            <el-table-column prop="is_critical" label="关键项" width="80">
              <template #default="scope">
                <el-tag size="small" :type="scope.row.is_critical ? 'danger' : 'info'">
                  {{ scope.row.is_critical ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="actual_value" label="实际值" min-width="120" />
            <el-table-column prop="result" label="结果" min-width="100">
              <template #default="scope">
                <el-tag :type="scope.row.result === 'passed' ? 'success' : 'danger'">
                  {{ scope.row.result === 'passed' ? '合格' : '不合格' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="remarks" label="备注" min-width="150" />
          </el-table>
        </div>
        
        <div class="report-result">
          <div class="report-conclusion">
            <h3>检验结论</h3>
            <p>根据检验结果，本批次产品
              <el-tag :type="getStatusType(currentInspection?.status)">
                {{ getStatusText(currentInspection?.status) }}
              </el-tag>
            </p>
            <p v-if="currentInspection?.note">备注: {{ currentInspection?.note }}</p>
          </div>
        </div>
        
        <div class="report-signature">
          <div class="signature-item">
            <p>检验员: {{ currentInspection?.inspector }}</p>
            <p>日期: {{ formatDate(currentInspection?.inspectionDate) }}</p>
          </div>
          <div class="signature-item">
            <p>审核人: ____________</p>
            <p>日期: ____________</p>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reportDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handlePrintReport">打印报告</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 打印预览对话框 -->
    <el-dialog
      v-model="previewDialogVisible"
      title="打印预览"
      width="900px"
      destroy-on-close
    >
      <div class="preview-container">
        <div class="preview-actions">
          <el-button type="primary" @click="printFromPreview">
            <el-icon><Printer /></el-icon>打印
          </el-button>
          <el-button @click="previewDialogVisible = false">关闭</el-button>
        </div>
        <div ref="previewRef" class="preview-content" v-html="previewData"></div>
      </div>
    </el-dialog>

    <!-- 编辑检验单弹窗 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑过程检验单"
      width="650px"
      destroy-on-close
    >
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="100px">
        <el-form-item label="检验单号">
          <el-input v-model="editForm.inspectionNo" disabled />
        </el-form-item>
        
        <el-form-item label="工单号" prop="productionOrderNo">
          <el-select 
            v-model="editForm.productionOrderNo" 
            placeholder="选择工单号"
            filterable
            :loading="orderLoading"
            :remote-method="fetchPurchaseOrders"
            @change="handleOrderChange"
          >
            <el-option 
              v-for="order in purchaseOrderOptions" 
              :key="order.id" 
              :label="order.orderNo" 
              :value="order.orderNo" 
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="产品名称" prop="productName">
          <el-input v-model="editForm.productName" disabled />
        </el-form-item>
        
        <el-form-item label="工序" prop="processId">
          <el-select 
            v-model="editForm.processId" 
            placeholder="选择工序"
            filterable
          >
            <el-option 
              v-for="process in processOptions" 
              :key="process.id" 
              :label="process.name" 
              :value="process.id" 
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="批次号" prop="batchNo">
          <el-input v-model="editForm.batchNo" placeholder="请输入批次号" />
        </el-form-item>
        
        <el-form-item label="检验数量" prop="quantity">
          <el-input-number v-model="editForm.quantity" :min="1" />
          <span class="unit-text">{{ editForm.unit }}</span>
        </el-form-item>
        
        <el-form-item label="计划检验日期" prop="plannedDate">
          <el-date-picker 
            v-model="editForm.plannedDate"
            type="date"
            placeholder="选择计划检验日期"
          />
        </el-form-item>
        
        <el-form-item label="备注" prop="note">
          <el-input
            v-model="editForm.note"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitEdit">保存</el-button>
        </span>
      </template>
    </el-dialog>
    <StaffChoiceDlg ref="refStaffChoiceDlg" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh, Plus, ArrowDown, View, Check, Printer, Edit,MoreFilled } from '@element-plus/icons-vue'
import { 
  ElMessage, 
  ElTable, 
  ElTableColumn, 
  ElForm, 
  ElFormItem, 
  ElInput, 
  ElButton, 
  ElSelect, 
  ElOption, 
  ElPagination, 
  ElCard, 
  ElDatePicker, 
  ElDialog, 
  ElInputNumber, 
  ElTag, 
  ElDescriptions, 
  ElDescriptionsItem, 
  ElDivider,
  ElMessageBox
} from 'element-plus'
import dayjs from 'dayjs'
import { api, qualityApi, purchaseApi, baseDataApi } from '@/services/api'
import StaffChoiceDlg from '@/views/dialog/StaffChoiceDlg.vue';
const refStaffChoiceDlg = ref();

const choiceStaffCallback = (data) => {
  console.log(data);
  inspectForm.inspector_name = data.user_name;
  
}

const openChoiceStaffDlg = async () => {
  await refStaffChoiceDlg.value.openDlg(choiceStaffCallback,false);
}
// 搜索相关
const searchKeyword = ref('')
const statusFilter = ref('')
const dateRange = ref([])

// 表格数据相关
const loading = ref(false)
const inspectionList = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 创建检验单相关
const createDialogVisible = ref(false)
const formRef = ref(null)
const form = reactive({
  purchaseOrderNo: '',
  productName: '',
  processId: '',
  processName: '',
  batchNo: '',
  quantity: 1,
  unit: '',
  plannedDate: new Date(),
  note: ''
})

// 表单验证规则
const rules = {
  purchaseOrderNo: [{ required: true, message: '请选择采购单号', trigger: 'change' }],
  processId: [{ required: true, message: '请选择工序', trigger: 'change' }],
  batchNo: [{ required: true, message: '请输入批次号', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入检验数量', trigger: 'blur' }],
  plannedDate: [{ required: true, message: '请选择计划检验日期', trigger: 'change' }]
}

// 工单选项和工序选项
const purchaseOrderOptions = ref([])
const processOptions = ref([])
const orderLoading = ref(false)

// 添加表格高度自适应
const tableHeight = ref('calc(100vh - 280px)')

// 详情相关
const viewDialogVisible = ref(false)
const reportDialogVisible = ref(false)
const currentInspection = ref(null)
const reportRef = ref(null)

// 检验相关
const inspectDialogVisible = ref(false)
const inspectFormRef = ref(null)
const inspectForm = reactive({
  items: [],
  inspector_name: '',
  inspectionDate: new Date(),
  note: ''
})

// 检验表单验证规则
const inspectRules = {
  inspector_name: [{ required: true, message: '请输入检验员姓名', trigger: 'blur' }],
  inspectionDate: [{ required: true, message: '请选择检验日期', trigger: 'change' }],
  items: [
    {
      validator: (rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error('请填写检验项'))
        } else if (value.some(item => !item.actual_value || !item.result)) {
          callback(new Error('请填写所有检验项的实际值和结果'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

// 打印预览相关
const previewDialogVisible = ref(false)
const previewData = ref(null)
const previewRef = ref(null)

// 编辑相关
const editDialogVisible = ref(false)
const editFormRef = ref(null)
const editForm = reactive({
  inspectionNo: '',
  productionOrderNo: '',
  productName: '',
  processName: '',
  batchNo: '',
  quantity: 1,
  unit: '',
  plannedDate: new Date(),
  note: ''
})

// 编辑表单验证规则
const editRules = {
  productionOrderNo: [{ required: true, message: '请选择工单号', trigger: 'change' }],
  processName: [{ required: true, message: '请选择工序', trigger: 'change' }],
  batchNo: [{ required: true, message: '请输入批次号', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入检验数量', trigger: 'blur' }],
  plannedDate: [{ required: true, message: '请选择计划检验日期', trigger: 'change' }]
}

// 添加检验单统计数据
const inspectionStats = ref({
  total: 0,
  pending: 0,
  passed: 0,
  failed: 0,
  rework: 0
})

// 计算统计数据的方法
const calculateInspectionStats = () => {
  const stats = {
    total: inspectionList.value.length,
    pending: 0,
    passed: 0,
    failed: 0,
    rework: 0
  }
  
  inspectionList.value.forEach(inspection => {
    if (inspection.status === 'pending') stats.pending++
    else if (inspection.status === 'passed') stats.passed++
    else if (inspection.status === 'failed') stats.failed++
    else if (inspection.status === 'rework') stats.rework++
  })
  
  inspectionStats.value = stats
}

// 添加统一的日期格式化方法
const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

// 初始化
onMounted(() => {
  fetchData()
  fetchPurchaseOrders()
})
const getApiParams = (baseParams = {}) => {
  return { 
    params: {
      ...baseParams,
      include_supplier: true, // 请求包含供应商详细信息
      include_reference: true, // 请求包含关联的参考数据
      with_details: true, // 请求包含详细信息
      include_material: true // 添加请求包含物料信息的参数
    }
  };
};
// 获取检验单列表
const fetchData = async () => {
  try {
    loading.value = true;
    
    // 构造过滤参数
    const filters = {
      keyword: searchKeyword.value,
      status: statusFilter.value,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1],
      include_supplier: true,
      include_reference: true,
      with_details: true,
      include_material: true // 添加请求包含物料信息的参数
    };
    
    const response = await qualityApi.getProcessInspections(getApiParams(filters).params);
    
    if (response.data && response.data.success) {
      inspectionList.value = response.data.data.map(item => {
        // 映射数据结构更简洁明了
        const mappedItem = {
          ...item,
          inspectionNo: item.inspection_no,
          purchaseOrderNo: item.reference_no,
          materialName: extractMaterialName(item),
          specs: item.specs || item.item_specs || (item.material && item.material.specs) || extractMaterialSpecs(item),
          supplierName: extractSupplierName(item),
          batchNo: item.batch_no,
          inspectionDate: item.actual_date || item.planned_date,
          inspector: item.inspector_name || '-'
        }
        return mappedItem;
      });
      total.value = response.data.total;
      Object.assign(inspectionStats.value, response.data.static);
      // 异步加载缺失的物料名称和型号信息
      
    } else {
      console.error('检验单列表API返回格式错误:', response.data);
      ElMessage.error(response.data.message || '获取检验单列表失败');
    }

  } catch (error) {
    console.error('获取检验单列表失败:', error);
    ElMessage.error(`获取检验单列表失败: ${error.message}`);
  } finally {
    loading.value = false;
  }


}

// 获取采购单选项
const fetchPurchaseOrders = async () => {
  orderLoading.value = true
  try {
    // 这里应该替换为实际的API调用
    // const response = await api.getPurchaseOrders()
    // purchaseOrderOptions.value = response.data
    
    // 模拟数据，实际项目中应该从API获取
    purchaseOrderOptions.value = [
      { id: 1, orderNo: 'PO20250413001', productName: '智能照明控制器', unit: '个' },
      { id: 2, orderNo: 'PO20250412002', productName: '电路板组件', unit: '个' },
      { id: 3, orderNo: 'PO20250412001', productName: '外壳部件', unit: '个' },
      { id: 4, orderNo: 'PO20250411003', productName: '面板', unit: '个' }
    ]
  } catch (error) {
    console.error('获取采购单列表失败:', error)
    ElMessage.error('获取采购单列表失败，请稍后重试')
    purchaseOrderOptions.value = []
  } finally {
    orderLoading.value = false
  }
}

// 根据采购单获取工序选项
const handleOrderChange = (orderNo) => {
  const order = purchaseOrderOptions.value.find(item => item.orderNo === orderNo)
  if (order) {
    form.productName = order.productName
    form.unit = order.unit
    
    // 模拟获取该采购单对应的工序
    if (orderNo === 'PO20250413001') {
      processOptions.value = [
        { id: 1, name: '组装' },
        { id: 2, name: '测试' }
      ]
    } else if (orderNo === 'PO20250412002') {
      processOptions.value = [
        { id: 3, name: '焊接' },
        { id: 4, name: '清洗' }
      ]
    } else if (orderNo === 'PO20250412001') {
      processOptions.value = [
        { id: 5, name: '注塑' },
        { id: 6, name: '修边' }
      ]
    } else if (orderNo === 'PO20250411003') {
      processOptions.value = [
        { id: 7, name: '涂装' },
        { id: 8, name: '烘干' }
      ]
    }
  }
}

// 获取状态类型（用于tag颜色）
const getStatusType = (status) => {
  const statusMap = {
    pending: 'info',
    passed: 'success',
    failed: 'danger',
    rework: 'warning'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    pending: '待检验',
    passed: '合格',
    failed: '不合格',
    rework: '返工'
  }
  return statusMap[status] || '未知'
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

// 刷新
const handleRefresh = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  pageSize.value = 20
  fetchData()
}

// 分页相关
const handleSizeChange = (val) => {
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchData()
}

// 新建检验单
const handleCreate = () => {
  // 重置表单
  Object.keys(form).forEach(key => {
    if (key === 'quantity') {
      form[key] = 1
    } else if (key === 'plannedDate') {
      form[key] = new Date()
    } else {
      form[key] = ''
    }
  })
  
  createDialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    // 模拟提交
    setTimeout(() => {
      ElMessage.success('检验单创建成功')
      createDialogVisible.value = false
      fetchData()
    }, 500)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}




// 处理下拉菜单命令
const handleDropdownCommand = (command, row) => {
  if (command === 'report') {
    handleReport(row)
  } else if (command === 'preview') {
    handlePrintPreview(row)
  } else if (command === 'rework') {
    handleRework(row)
  } else if (command === 'print') {
    handlePrint(row)
  }
}



// 返工


// 打印报告
const handlePrint = (row) => {
  // 获取检验单详情并显示打印预览
  handleGetInspectionDetail(row).then(() => {
    reportDialogVisible.value = true;
    // 延迟一下再执行打印，确保内容已经渲染
    setTimeout(() => {
      handlePrintReport();
    }, 500);
  }).catch(error => {
    console.log('error', error)
    ElMessage.error('获取打印数据失败: ' + error.message);
  });
}

// 获取检验单详情
const handleGetInspectionDetail = async (row) => {
  try {
    // 模拟API调用，实际项目中应该调用真实API
    // const response = await api.getInspectionDetail(row.id);
    // if (response && response.data) {
    //   currentInspection.value = response.data;
    // }
    
    // 模拟数据
    currentInspection.value = {
      ...row,
      items: [
        {
          item_name: '外观检查',
          standard: '表面无划痕、无变形',
          type: 'visual',
          is_critical: false,
          actual_value: '符合要求',
          result: 'passed',
          remarks: '外观良好'
        },
        {
          item_name: '尺寸测量',
          standard: '长100±0.5mm, 宽50±0.3mm',
          type: 'dimensional',
          is_critical: true,
          actual_value: '长100.2mm, 宽50.1mm',
          result: 'passed',
          remarks: '尺寸符合标准'
        },
        {
          item_name: '功能测试',
          standard: '各项功能正常',
          type: 'functional',
          is_critical: true,
          actual_value: '功能正常',
          result: 'passed',
          remarks: '通过所有功能测试'
        }
      ]
    };
  } catch (error) {
    ElMessage.error('获取检验单详情失败: ' + error.message);
    throw error;
  }
}

// 查看详情
const handleView = (row) => {
  handleGetInspectionDetail(row).then(() => {
    viewDialogVisible.value = true;
  }).catch(error => {
    ElMessage.error('获取检验详情失败: ' + error.message);
  });
}

// 进行检验
const handleInspect = (row) => {
  handleGetInspectionDetail(row).then(() => {
    // 重置检验表单
    inspectForm.items = currentInspection.value.items ? currentInspection.value.items.map(item => ({
      ...item,
      actual_value: row.quantity,
      result: '',
      remarks: ''
    })) : [];
    inspectForm.inspector_name = '';
    inspectForm.inspectionDate = new Date();
    inspectForm.note = '';
    
    inspectDialogVisible.value = true;
  }).catch(error => {
    ElMessage.error('获取检验数据失败: ' + error.message);
  });
}

// 提交检验
const submitInspection = async () => {
  if (!inspectFormRef.value) return;
  
  try {
    await inspectFormRef.value.validate();
    
    // 模拟提交
    setTimeout(() => {
      // 更新当前检验单状态
      if (currentInspection.value) {
        currentInspection.value.status = 'passed';
        currentInspection.value.inspector = inspectForm.inspector_name;
        currentInspection.value.inspectionDate = inspectForm.inspectionDate;
        currentInspection.value.items = inspectForm.items;
        currentInspection.value.note = inspectForm.note;
      }
      
      // 更新列表中的对应项
      const index = inspectionList.value.findIndex(item => item.id === currentInspection.value.id);
      if (index !== -1) {
        inspectionList.value[index] = {
          ...inspectionList.value[index],
          status: 'passed',
          inspector: inspectForm.inspector_name,
          inspectionDate: inspectForm.inspectionDate
        };
      }
      
      calculateInspectionStats();
      ElMessage.success('检验提交成功');
      inspectDialogVisible.value = false;
    }, 500);
  } catch (error) {
    console.error('表单验证失败:', error);
  }
}

// 查看报告
const handleReport = (row) => {
  handleGetInspectionDetail(row).then(() => {
    reportDialogVisible.value = true;
  }).catch(error => {
    ElMessage.error('获取检验报告数据失败: ' + error.message);
  });
}

// 打印预览
const handlePrintPreview = (row) => {
  handleGetInspectionDetail(row).then(() => {
    const reportContent = generateReportContent(currentInspection.value);
    previewData.value = reportContent;
    previewDialogVisible.value = true;
  }).catch(error => {
    ElMessage.error('获取预览数据失败: ' + error.message);
  });
}

// 从预览打印
const printFromPreview = () => {
  if (previewRef.value) {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(previewData.value);
      printWindow.document.close();
      printWindow.print();
      printWindow.close();
    }
  }
}

// 打印报告
const handlePrintReport = () => {
  if (currentInspection.value) {
    const reportContent = generateReportContent(currentInspection.value);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(reportContent);
      printWindow.document.close();
      
      // 等待内容加载完成后再打印
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
      };
    }
  }
}

// 生成报告内容
const generateReportContent = (inspectionData) => {
  if (!inspectionData) return '';
  
  const items = inspectionData.items || [];
  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.item_name || ''}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.standard || ''}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">${getInspectionTypeText(item.type) || ''}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">${item.is_critical ? '是' : '否'}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.actual_value || ''}</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: center; vertical-align: top;">
        <span style="padding: 2px 6px; border-radius: 3px; font-size: 11px; font-weight: bold; 
          background-color: ${item.result === 'passed' ? '#d4edda' : '#f8d7da'}; 
          color: ${item.result === 'passed' ? '#155724' : '#721c24'};">
          ${item.result === 'passed' ? '合格' : '不合格'}
        </span>
      </td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: left; vertical-align: top;">${item.remarks || ''}</td>
    </tr>
  `).join('');
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>过程检验报告 - ${inspectionData.inspectionNo}</title>
      <style>
        * { box-sizing: border-box; }
        body { 
          font-family: 'Microsoft YaHei', 'SimSun', Arial, sans-serif; 
          margin: 20px; 
          font-size: 14px;
          line-height: 1.6;
          color: #333;
          background: white;
        }
        
        .header { 
          text-align: center; 
          margin-bottom: 30px; 
          border-bottom: 2px solid #333;
          padding-bottom: 20px;
        }
        
        .header h1 { 
          font-size: 24px; 
          margin: 0 0 10px 0; 
          color: #333; 
          font-weight: bold;
        }
        
        .header .subtitle { 
          font-size: 16px; 
          color: #666; 
          margin: 5px 0;
        }
        
        .info-section { 
          margin-bottom: 25px;
          border: 1px solid #ddd;
          border-radius: 5px;
          overflow: hidden;
        }
        
        .info-table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 0;
        }
        
        .info-table td { 
          border: 1px solid #ddd; 
          padding: 12px 15px; 
          vertical-align: middle;
          font-size: 14px;
        }
        
        .info-table .label { 
          font-weight: bold; 
          background-color: #f8f9fa; 
          width: 120px;
          text-align: right;
        }
        
        .items-section { 
          margin-bottom: 25px;
          border: 1px solid #ddd;
          border-radius: 5px;
          overflow: hidden;
        }
        
        .items-section h3 {
          margin: 0;
          padding: 15px 20px;
          background-color: #f8f9fa;
          border-bottom: 1px solid #ddd;
          font-size: 16px;
          font-weight: bold;
        }
        
        .items-table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 0;
        }
        
        .items-table th { 
          background-color: #f8f9fa; 
          font-weight: bold;
          font-size: 14px;
          padding: 12px 15px;
          border: 1px solid #ddd;
          text-align: center;
          white-space: nowrap;
        }
        
        .items-table td { 
          padding: 8px 15px; 
          border: 1px solid #ddd; 
          text-align: left;
          vertical-align: top;
          font-size: 13px;
        }
        
        .items-table td:nth-child(3),
        .items-table td:nth-child(4),
        .items-table td:nth-child(6) {
          text-align: center;
        }
        
        .conclusion { 
          margin: 25px 0; 
          padding: 20px; 
          border: 2px solid #ddd; 
          border-radius: 5px;
          background-color: #f8f9fa;
        }
        
        .conclusion h3 {
          margin: 0 0 15px 0;
          font-size: 16px;
          font-weight: bold;
          color: #333;
        }
        
        .conclusion p {
          margin: 10px 0;
          font-size: 14px;
          line-height: 1.6;
        }
        
        .signatures { 
          margin-top: 50px; 
          display: flex; 
          justify-content: space-between;
          border-top: 1px solid #ddd;
          padding-top: 30px;
        }
        
        .signature-box { 
          width: 45%; 
          padding: 20px;
          border: 1px solid #ddd;
          border-radius: 5px;
          background-color: #fafafa;
        }
        
        .signature-box p { 
          margin: 10px 0; 
          font-size: 14px;
        }
        
        .signature-box strong {
          display: inline-block;
          min-width: 80px;
          font-weight: bold;
        }
        
        .signature-line { 
          display: inline-block;
          width: 150px;
          border-bottom: 1px solid #333; 
          height: 20px; 
          margin-left: 10px;
        }
        
        .footer { 
          text-align: center; 
          margin-top: 40px; 
          font-size: 12px; 
          color: #666;
          border-top: 1px solid #ddd;
          padding-top: 20px;
        }
        
        .status-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          display: inline-block;
        }
        
        .status-passed { background-color: #d4edda; color: #155724; }
        .status-failed { background-color: #f8d7da; color: #721c24; }
        
        @media print {
          body { margin: 15px; font-size: 12px; }
          .header h1 { font-size: 20px; }
          .header .subtitle { font-size: 14px; }
          .info-table td { padding: 8px 10px; font-size: 12px; }
          .items-table th { padding: 8px 10px; font-size: 12px; }
          .items-table td { padding: 6px 10px; font-size: 11px; }
          .conclusion { margin: 20px 0; padding: 15px; }
          .signatures { margin-top: 30px; }
          .signature-box { padding: 15px; }
          .footer { margin-top: 30px; }
          
          @page {
            margin: 15mm;
            size: A4;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>过程检验报告</h1>
        <div class="subtitle">报告编号：${inspectionData.inspectionNo || ''}</div>
        <div class="subtitle">检验日期：${formatDate(inspectionData.inspectionDate) || ''}</div>
      </div>
      
      <div class="info-section">
        <table class="info-table">
          <tr>
            <td class="label">工单号</td>
            <td>${inspectionData.productionOrderNo || '-'}</td>
            <td class="label">产品名称</td>
            <td>${inspectionData.productName || '-'}</td>
          </tr>
          <tr>
            <td class="label">工序名称</td>
            <td>${inspectionData.processName || '-'}</td>
            <td class="label">批次号</td>
            <td>${inspectionData.batchNo || '-'}</td>
          </tr>
          <tr>
            <td class="label">检验数量</td>
            <td>${inspectionData.quantity || '-'} ${inspectionData.unit || ''}</td>
            <td class="label">检验员</td>
            <td>${inspectionData.inspector || '-'}</td>
          </tr>
          <tr>
            <td class="label">检验结果</td>
            <td>
              <span class="status-badge status-${inspectionData.status}">
                ${getStatusText(inspectionData.status)}
              </span>
            </td>
            <td class="label">检验日期</td>
            <td>${formatDate(inspectionData.inspectionDate)}</td>
          </tr>
        </table>
      </div>
      
      <div class="items-section">
        <h3>检验项目详情</h3>
        <table class="items-table">
          <thead>
            <tr>
              <th style="width: 15%;">检验项目</th>
              <th style="width: 20%;">检验标准</th>
              <th style="width: 10%;">检验类型</th>
              <th style="width: 8%;">关键项</th>
              <th style="width: 17%;">实际值</th>
              <th style="width: 10%;">结果</th>
              <th style="width: 20%;">备注</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
      </div>
      
      <div class="conclusion">
        <h3>检验结论</h3>
        <p>根据上述检验结果，本批次产品<span class="status-badge status-${inspectionData.status}">${getStatusText(inspectionData.status)}</span></p>
        ${inspectionData.note ? `<p><strong>备注：</strong>${inspectionData.note}</p>` : ''}
      </div>
      
      <div class="signatures">
        <div class="signature-box">
          <p><strong>检验员：</strong><span class="signature-line"></span></p>
          <p><strong>姓名：</strong>${inspectionData.inspector || '____________'}</p>
          <p><strong>日期：</strong>${formatDate(inspectionData.inspectionDate)}</p>
        </div>
        <div class="signature-box">
          <p><strong>审核人：</strong><span class="signature-line"></span></p>
          <p><strong>姓名：</strong>____________</p>
          <p><strong>日期：</strong>____________</p>
        </div>
      </div>
      
      <div class="footer">
        <p>此报告为系统自动生成，具有同等法律效力 | 生成时间：${new Date().toLocaleString()}</p>
      </div>
    </body>
    </html>
  `;
}

// 获取检验类型文本
const getInspectionTypeText = (type) => {
  const typeMap = {
    'visual': '外观检查',
    'dimensional': '尺寸测量',
    'functional': '功能测试',
    'performance': '性能测试',
    'material': '材料检查',
    'environmental': '环境测试'
  }
  return typeMap[type] || '其他'
}

// 编辑检验单
const handleEdit = (row) => {
  editForm.inspectionNo = row.inspectionNo;
  editForm.productionOrderNo = row.productionOrderNo;
  editForm.productName = row.productName;
  editForm.processName = row.processName;
  editForm.batchNo = row.batchNo;
  editForm.quantity = row.quantity;
  editForm.unit = row.unit;
  editForm.plannedDate = new Date();
  editForm.note = row.note || '';
  
  editDialogVisible.value = true;
}

// 提交编辑
const submitEdit = async () => {
  if (!editFormRef.value) return;
  
  try {
    await editFormRef.value.validate();
    
    // 模拟提交
    setTimeout(() => {
      ElMessage.success('检验单更新成功');
      editDialogVisible.value = false;
      fetchData();
    }, 500);
  } catch (error) {
    console.error('表单验证失败:', error);
  }
}

// 返工
const handleRework = (row) => {
  ElMessageBox.confirm(
    `确定要对检验单 ${row.inspectionNo} 进行返工吗？`,
    '确认返工',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 模拟返工操作
    setTimeout(() => {
      const index = inspectionList.value.findIndex(item => item.id === row.id);
      if (index !== -1) {
        inspectionList.value[index].status = 'rework';
      }
      calculateInspectionStats();
      ElMessage.success('返工操作成功');
    }, 500);
  }).catch(() => {
    ElMessage.info('已取消返工操作');
  });
}
</script>

<style scoped>
.inspection-container {
  padding: 16px;
}

.search-container {
  margin-bottom: 16px;
}

.search-buttons {
  display: flex;
  gap: 8px;
}

.stat-cards {
  display: flex;
  margin-bottom: 16px;
  gap: 16px;
}

.stat-card {
  background-color: #fff;
  border-radius: 4px;
  padding: 16px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  flex: 1;
  text-align: center;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.unit-text {
  margin-left: 8px;
}

.inspection-criteria {
  margin-top: 16px;
}

.criteria-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.criteria-item {
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px dashed #eee;
}

.criteria-item:last-child {
  border-bottom: none;
}

/* 打印相关样式 */
.report-container {
  padding: 20px;
  background: white;
}

.report-header {
  text-align: center;
  margin-bottom: 20px;
}

.report-header h2 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.report-header p {
  margin: 5px 0;
  color: #666;
}

.report-standards {
  margin: 20px 0;
}

.report-standards h3 {
  margin-bottom: 10px;
  font-size: 14px;
}

.report-result {
  margin: 20px 0;
}

.report-conclusion {
  padding: 15px;
  border: 1px solid #ddd;
  background-color: #f8f9fa;
}

.report-conclusion h3 {
  margin: 0 0 10px 0;
  font-size: 14px;
}

.report-signature {
  margin-top: 40px;
  display: flex;
  justify-content: space-between;
}

.signature-item {
  width: 45%;
}

.signature-item p {
  margin: 5px 0;
}

.preview-container {
  max-height: 70vh;
  overflow-y: auto;
}

.preview-actions {
  margin-bottom: 16px;
  text-align: right;
}

.preview-content {
  border: 1px solid #ddd;
  padding: 20px;
  background: white;
  min-height: 400px;
}

.inspection-items {
  margin-top: 10px;
}

.inspection-items h3 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #333;
}

@media print {
  .no-print {
    display: none;
  }
  
  .report-container {
    padding: 10px;
  }
}
</style> 