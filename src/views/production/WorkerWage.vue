<template>
  <div class="worker-wage-management">
    <div class="page-header">
      <h2>工人工资管理</h2>
      <div>
        
        <el-button type="success" @click="handleExport">
          <el-icon><Download /></el-icon>导出工资表
        </el-button>
        <el-button type="info" @click="handlePrintPayslip">
          <el-icon><Printer /></el-icon>打印工资单
        </el-button>
      </div>
    </div>
    
    <!-- 搜索区域 -->
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="工人姓名">
          <el-input v-model="searchForm.search" placeholder="搜索工人姓名" clearable />
        </el-form-item>
        <el-form-item label="查询方式">
          <el-radio-group v-model="searchForm.queryType" @change="handleQueryTypeChange">
            <el-radio-button label="month">按月查询</el-radio-button>
            <el-radio-button label="range">时段查询</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="searchForm.queryType === 'month'" label="月份">
          <el-date-picker
            v-model="searchForm.month"
            type="month"
            placeholder="选择月份"
            format="YYYY-MM"
            value-format="YYYY-MM"
            clearable
          />
        </el-form-item>
        <el-form-item v-if="searchForm.queryType === 'range'" label="时间段">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            clearable
          />
        </el-form-item>
        <el-form-item label="支付状态">
          <el-select style="width:120px" v-model="searchForm.paymentStatus" placeholder="支付状态" clearable>
            <el-option label="未支付" :value="0" />
            <el-option label="已支付" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 统计信息 -->
    
    <!-- 数据表格 -->
    <div class="table-container">
      <el-table 
        :data="wageList" 
        v-loading="loading" 
        stripe 
        border
        style="width: 100%"
        @sort-change="handleSortChange"
      >
        <el-table-column prop="姓名" label="姓名" width="120" sortable="custom" />
        <el-table-column prop="手机号" label="手机号" width="130" />
        <el-table-column prop="月份" label="月份" width="100" sortable="custom" />
        <el-table-column prop="计时工资" label="计时工资" width="110" sortable="custom">
          <template #default="{ row }">
            <span class="money-text">¥{{ formatMoney(row['计时工资']) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="计件工资" label="计件工资" width="110" sortable="custom">
          <template #default="{ row }">
            <span class="money-text">¥{{ formatMoney(row['计件工资']) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="base_wage" label="基本工资" width="160" sortable="custom">
          <template #default="{ row }">
            <span class="money-text">¥{{ formatMoney(row['base_wage']) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="grant_wage" label="本月补贴" width="160" sortable="custom">
          <template #default="{ row }">
            <span class="money-text">¥{{ formatMoney(row['grant_wage']) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="bonus_overtime" label="奖金/加班费" width="160" sortable="custom">
          <template #default="{ row }">
            <span class="money-text">¥{{ formatMoney(row['bonus_overtime']) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="deductions" label="扣减" width="100" sortable="custom">
          <template #default="{ row }">
            <span class="money-text negative">-¥{{ formatMoney(row['deductions']) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="实发工资" label="实发工资" width="120" sortable="custom">
          <template #default="{ row }">
            <span class="money-text total">¥{{ calculateActualTotalWage(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="payment_status" label="支付状态" width="100">
          <template #default="{ row }">
            <el-tag 
              :type="row['payment_status'] === 1 ? 'success' : 'warning'"
            >
              {{ row['payment_status'] === 1 ? '已支付' : '未支付' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="payment_date" label="支付时间" width="160">
          <template #default="{ row }">
            {{ row['payment_date'] ? formatDateTime(row['payment_date']) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="350" fixed="right">
          <template #default="{ row }">
            <!-- <el-button link type="primary" size="small" @click="handleViewDetail(row)">
              <el-icon><View /></el-icon>查看详情
            </el-button> -->
            <el-button link type="info" size="small" @click="handleViewWageDetails(row)">
              <el-icon><Document /></el-icon>工资明细
            </el-button>
            <el-button link type="warning" size="small" @click="handleUpdateAllowances(row)">
              <el-icon><Edit /></el-icon>修改补贴扣减
            </el-button>
            <el-button 
              v-if="row['payment_status'] === 0"
              link 
              type="success" 
              size="small" 
              @click="handleConfirmPayment(row)"
            >
              <el-icon><Check /></el-icon>确认已发工资
            </el-button>
            <el-button 
              link 
              type="info" 
              size="small" 
              @click="handlePrintSinglePayslip(row)"
            >
              <el-icon><Printer /></el-icon>打印工资单
            </el-button>
           
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    
    <!-- 创建/编辑工资记录对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle" 
      width="600px"
      @close="resetForm"
    >
      <el-form 
        ref="formRef" 
        :model="formData" 
        :rules="formRules" 
        label-width="120px"
      >
        <el-form-item label="员工" prop="staff_id">
          <el-select 
            v-model="formData.staff_id" 
            placeholder="选择员工" 
            filterable
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="staff in staffList"
              :key="staff.id"
              :label="staff.user_name"
              :value="staff.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="月份" prop="month">
          <el-date-picker
            v-model="formData.month"
            type="month"
            placeholder="选择月份"
            format="YYYY-MM"
            value-format="YYYY-MM"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="基本工资" prop="base_wage">
          <el-input-number 
            v-model="formData.base_wage" 
            :precision="2" 
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="计件工资" prop="piece_wage">
          <el-input-number 
            v-model="formData.piece_wage" 
            :precision="2" 
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="奖金/加班费" prop="bonus_overtime">
          <el-input-number 
            v-model="formData.bonus_overtime" 
            :precision="2" 
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="扣减" prop="deductions">
          <el-input-number 
            v-model="formData.deductions" 
            :precision="2" 
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="实发工资">
          <el-input 
            :value="formatMoney(calculateActualWage())" 
            disabled
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input 
            v-model="formData.remarks" 
            type="textarea" 
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="saveLoading">
            {{ formData.id ? '更新' : '创建' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 修改补贴扣减对话框 -->
    <el-dialog 
      v-model="allowancesDialogVisible" 
      title="修改补贴扣减" 
      width="500px"
    >
      <el-form 
        ref="allowancesFormRef" 
        :model="allowancesForm" 
        :rules="allowancesRules" 
        label-width="120px"
      >
        <el-form-item label="当前员工">
          <el-input :value="currentRow?.姓名" disabled />
        </el-form-item>
        <el-form-item label="当前月份">
          <el-input :value="currentRow?.月份" disabled />
        </el-form-item>
        <el-form-item label="基本工资" prop="base_wage">
          <el-input-number 
            v-model="allowancesForm.base_wage" 
            :precision="2" 
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="补贴" prop="grant_wage">
          <el-input-number 
            v-model="allowancesForm.grant_wage" 
            :precision="2" 
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="奖金/加班费" prop="bonus_overtime">
          <el-input-number 
            v-model="allowancesForm.bonus_overtime" 
            :precision="2" 
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="扣减" prop="deductions">
          <el-input-number 
            v-model="allowancesForm.deductions" 
            :precision="2" 
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input 
            v-model="allowancesForm.remarks" 
            type="textarea" 
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="allowancesDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleUpdateAllowancesSubmit" :loading="saveLoading">
            更新
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 工资详情对话框 -->
    <el-dialog 
      v-model="detailDialogVisible" 
      title="工资详情" 
      width="800px"
    >
      <div v-if="wageDetail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="员工姓名">{{ wageDetail.姓名 }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ wageDetail.手机号 }}</el-descriptions-item>
          <el-descriptions-item label="月份">{{ wageDetail.month }}</el-descriptions-item>
          <el-descriptions-item label="支付状态">
            <el-tag :type="wageDetail.payment_status === 1 ? 'success' : 'warning'">
              {{ wageDetail.payment_status === 1 ? '已支付' : '未支付' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="基本工资">¥{{ formatMoney(wageDetail.base_wage) }}</el-descriptions-item>
          <el-descriptions-item label="计件工资">¥{{ formatMoney(wageDetail.piece_wage) }}</el-descriptions-item>
          <el-descriptions-item label="奖金/加班费">¥{{ formatMoney(wageDetail.bonus_overtime) }}</el-descriptions-item>
          <el-descriptions-item label="扣减">¥{{ formatMoney(wageDetail.deductions) }}</el-descriptions-item>
          <el-descriptions-item label="实发工资">
            <span class="total-wage">¥{{ formatMoney(wageDetail.grant_wage) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="支付时间">
            {{ wageDetail.payment_date ? formatDateTime(wageDetail.payment_date) : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ wageDetail.remarks || '-' }}</el-descriptions-item>
        </el-descriptions>
        
        <!-- 工资明细 -->
        <div v-if="wageDetail.details && wageDetail.details.length > 0" style="margin-top: 20px;">
          <h4>工资明细</h4>
          <el-table :data="wageDetail.details" border>
            <el-table-column prop="type" label="类型" width="120" />
            <el-table-column prop="amount" label="金额" width="120">
              <template #default="{ row }">
                <span :class="row.type === '扣减项' ? 'negative' : ''">
                  {{ row.type === '扣减项' ? '-' : '' }}¥{{ formatMoney(row.amount) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" />
            <el-table-column prop="date" label="发生日期" width="120" />
            <el-table-column prop="关联任务编号" label="关联任务" width="120" />
          </el-table>
        </div>
      </div>
    </el-dialog>
    
    <!-- 工资明细对话框 -->
    <el-dialog 
      v-model="wageDetailsDialogVisible" 
      title="工资明细" 
      width="1200px"
    >
      <div v-if="wageDetails">
        
        <!-- 汇总信息 -->
        <div class="detail-summary" style="margin-bottom: 20px;">
          <el-descriptions :column="4" border>
            <el-descriptions-item label="员工姓名">{{ wageDetails.info.姓名 }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ wageDetails.info.手机号 }}</el-descriptions-item>
            <el-descriptions-item label="月份">{{ wageDetails.info.month|| wageDetails.info.月份}}</el-descriptions-item>
            <el-descriptions-item label="支付状态">
              <el-tag :type="wageDetails.info.payment_status === 1 ? 'success' : 'warning'">
                {{ wageDetails.info.payment_status === 1 ? '已支付' : '未支付' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="基本工资">¥{{ formatMoney(wageDetails.info.base_wage) }}</el-descriptions-item>
            <el-descriptions-item label="计时工资">¥{{ formatMoney(wageDetails.info['计时工资']) }}</el-descriptions-item>
            <el-descriptions-item label="计件工资">¥{{ formatMoney(wageDetails.info['计件工资']) }}</el-descriptions-item>
            
            <el-descriptions-item label="本月补贴">¥{{ formatMoney(wageDetails.info.grant_wage) }}</el-descriptions-item>
            <el-descriptions-item label="奖金/加班费">¥{{ formatMoney(wageDetails.info.bonus_overtime) }}</el-descriptions-item>
            <el-descriptions-item label="扣减">¥{{ formatMoney(wageDetails.info.deductions) }}</el-descriptions-item>
            <el-descriptions-item label="实发工资">
              <span class="total-wage">¥{{ calculateActualTotalWage(wageDetails.info) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="支付时间">
              {{ wageDetails.info.payment_date ? formatDateTime(wageDetails.info.payment_date) : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="报工次数">{{ wageDetails.summary.totalReports }}</el-descriptions-item>
            <el-descriptions-item label="总工时">{{ wageDetails.summary.totalHours }}小时</el-descriptions-item>
            <el-descriptions-item label="总产量">{{ wageDetails.summary.totalQuantity }}</el-descriptions-item>
            <el-descriptions-item label="合格产量">{{ wageDetails.summary.totalQualified }}</el-descriptions-item>
            
            <el-descriptions-item label="不良品数量">{{ wageDetails.summary.totalDefective }}</el-descriptions-item>
            <el-descriptions-item label="备注" :span="4">{{ wageDetails.info.remarks || '-' }}</el-descriptions-item>
          </el-descriptions>
        </div>
        
        <!-- 明细表格 -->
        <el-table :data="wageDetails.items" border v-loading="detailsLoading">
          <el-table-column prop="报工单号" label="报工单号" width="170" />
          <el-table-column prop="报工日期" label="报工日期" width="160" >
            <template #default="{ row }">
              {{ formatDateTime(row['报工日期']) }}
            </template>
          </el-table-column>
          <el-table-column prop="工单号" label="工单号" width="140" />
          <el-table-column prop="产品名称" label="产品名称" width="150" />
          <el-table-column prop="工序名称" label="工序名称" width="120" />
          <el-table-column prop="stage_type" label="工序类型" width="120" >
           
          </el-table-column>
          <el-table-column prop="工作时长" label="工时" width="80" />
          <el-table-column prop="报工数量" label="报工数" width="80" />
          <el-table-column prop="完成数量" label="完成数" width="80" />
          <el-table-column prop="合格数量" label="合格数" width="80" />
          <el-table-column prop="不良品数量" label="不良品" width="80" />
          <el-table-column prop="计时单价" label="计时单价" width="100">
            <template #default="{ row }">
              ¥{{ formatMoney(row['计时单价']) }}
            </template>
          </el-table-column>
          <el-table-column prop="计件单价" label="计件单价" width="100">
            <template #default="{ row }">
              ¥{{ formatMoney(row['计件单价']) }}
            </template>
          </el-table-column>
          <el-table-column prop="计时工资" label="计时工资" width="100">
            <template #default="{ row }">
              <span class="money-text">¥{{ formatMoney(row['计时工资']) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="计件工资" label="计件工资" width="100">
            <template #default="{ row }">
              <span class="money-text">¥{{ formatMoney(row['计件工资']) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="小计工资" label="小计" width="100">
            <template #default="{ row }">
              <span class="money-text">¥{{ formatMoney(row['小计工资']) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="备注" label="备注" min-width="120" />
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination-container" style="margin-top: 20px;">
          <el-pagination
            v-model:current-page="detailsPage"
            v-model:page-size="detailsPageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="wageDetails.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleDetailsSizeChange"
            @current-change="handleDetailsPageChange"
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  Plus, Download, Search, Refresh, View, Edit, Check, Delete, Document, Printer 
} from '@element-plus/icons-vue';
import { staffApi,productionApi } from '../../services/api';
import dayjs from 'dayjs';
// 数据状态
const loading = ref(false);
const saveLoading = ref(false);
const wageList = ref([]);
const staffList = ref([]);
const wageStats = ref({});
const wageDetail = ref(null);
const currentRow = ref(null);

// 分页相关
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 搜索表单
const searchForm = reactive({
  search: '',
  queryType: 'month', // 'month' 或 'range'
  month: dayjs().format('YYYY-MM'),
  dateRange: [],
  paymentStatus: null
});

// 对话框状态
const dialogVisible = ref(false);
const allowancesDialogVisible = ref(false);
const detailDialogVisible = ref(false);
const wageDetailsDialogVisible = ref(false);
const dialogTitle = ref('新建工资记录');

// 工资明细相关
const wageDetails = ref(null);
const detailsLoading = ref(false);
const detailsPage = ref(1);
const detailsPageSize = ref(20);
const currentStaffId = ref(null);

// 表单引用
const formRef = ref(null);
const allowancesFormRef = ref(null);

// 表单数据
const formData = reactive({
  id: null,
  staff_id: null,
  month: '',
  base_wage: 0,
  piece_wage: 0,
  bonus_overtime: 0,
  deductions: 0,
  remarks: ''
});

const allowancesForm = reactive({
  staff_id: null,
  grant_wage: 0,
  base_wage: 0,
  bonus_overtime: 0,
  deductions: 0,
  remarks: ''
});

// 表单验证规则
const formRules = {
  staff_id: [{ required: true, message: '请选择员工', trigger: 'change' }],
  month: [{ required: true, message: '请选择月份', trigger: 'change' }],
  base_wage: [{ required: true, message: '请输入基本工资', trigger: 'blur' }],
  piece_wage: [{ required: true, message: '请输入计件工资', trigger: 'blur' }]
};

const allowancesRules = {
  bonus_overtime: [{ required: true, message: '请输入奖金/加班费', trigger: 'blur' }],
  deductions: [{ required: true, message: '请输入扣减', trigger: 'blur' }]
};

// 计算实发工资
const calculateActualWage = () => {
  const hourly = parseFloat(formData.base_wage) || 0;
  const piece = parseFloat(formData.piece_wage) || 0;
  const bonus = parseFloat(formData.bonus_overtime) || 0;
  const deductions = parseFloat(formData.deductions) || 0;
  return hourly + piece + bonus - deductions;
};
const calculateActualTotalWage = (row) => {
  const base_wage = parseFloat(row.base_wage) || 0;
  const grant_wage = parseFloat(row.grant_wage) || 0;
  const bonus = parseFloat(formData.bonus_overtime) || 0;
  const deductions = parseFloat(formData.deductions) || 0;
  const hourly = parseFloat(row['计时工资'])||0;
  const piece = parseFloat(row['计件工资'])||0;
  return (hourly + piece + bonus+grant_wage+base_wage - deductions).toFixed(2);
};
// 格式化金额
const formatMoney = (amount) => {
  return parseFloat(amount || 0).toFixed(2);
};

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '';
  return new Date(dateTime).toLocaleString('zh-CN');
};

// 获取工资列表
const fetchWageList = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      search: searchForm.search,
      paymentStatus: searchForm.paymentStatus
    };
    
    // 根据查询类型添加时间参数
    if (searchForm.queryType === 'month' && searchForm.month) {
      params.month = searchForm.month;
    } else if (searchForm.queryType === 'range' && searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0];
      params.endDate = searchForm.dateRange[1];
    }
    
    const response = await productionApi.getWageList(params);
    const data = response.data;
    wageList.value = data.items || [];
    total.value = data.total || 0;
  } catch (error) {
    console.error('获取工资列表失败:', error);
    ElMessage.error('获取工资列表失败');
  } finally {
    loading.value = false;
  }
};

// 获取统计信息
const fetchWageStats = async () => {
  /*try {
    const params = {};
    
    // 根据查询类型添加时间参数
    if (searchForm.queryType === 'month' && searchForm.month) {
      params.month = searchForm.month;
    } else if (searchForm.queryType === 'range' && searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0];
      params.endDate = searchForm.dateRange[1];
    }
    
    const response = await productionApi.getWageStatistics(params);
    const data = response.data;
    wageStats.value = data;
  } catch (error) {
    console.error('获取统计信息失败:', error);
  }*/
};

// 获取员工列表
const fetchStaffList = async () => {
  try {
    const response = await staffApi.getList({ page: 1, pageSize: 1000 });
    staffList.value = response.data.items || [];
  } catch (error) {
    console.error('获取员工列表失败:', error);
  }
};

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  fetchWageList();
  fetchWageStats();
};

// 查询类型切换
const handleQueryTypeChange = () => {
  // 清空时间相关字段
  searchForm.month = dayjs().format('YYYY-MM');
  searchForm.dateRange = [];
};

// 重置搜索
const resetSearch = () => {
  searchForm.search = '';
  searchForm.queryType = 'month';
  searchForm.month = dayjs().format('YYYY-MM');
  searchForm.dateRange = [];
  searchForm.paymentStatus = null;
  currentPage.value = 1;
  fetchWageList();
  fetchWageStats();
};

// 显示创建对话框
const showCreateModal = () => {
  dialogTitle.value = '新建工资记录';
  resetForm();
  dialogVisible.value = true;
};

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    id: null,
    staff_id: null,
    month: '',
    base_wage: 0,
    piece_wage: 0,
    bonus_overtime: 0,
    deductions: 0,
    remarks: ''
  });
  if (formRef.value) {
    formRef.value.resetFields();
  }
};

// 查看工资明细
const handleViewWageDetails = async (row) => {
  currentStaffId.value = row.staff_id;
  
  detailsPage.value = 1;
  await fetchWageDetails();
  wageDetails.value.info = row;
  console.log(wageDetails.value)
  wageDetailsDialogVisible.value = true;
};

// 获取工资明细
const fetchWageDetails = async () => {
  if (!currentStaffId.value) return;
  
  detailsLoading.value = true;
  try {
    const params = {
      staffId: currentStaffId.value,
      page: detailsPage.value,
      pageSize: detailsPageSize.value
    };
    
    // 根据查询类型添加时间参数
    if (searchForm.queryType === 'month' ) {
      if(searchForm.month) 
        params.month = searchForm.month;
      else params.month = dayjs().format('YYYY-MM');
    } else if (searchForm.queryType === 'range' && searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0];
      params.endDate = searchForm.dateRange[1];
    }
    
    const response = await productionApi.getWageDetails(params);
    wageDetails.value = response.data.data||response.data;
  } catch (error) {
    console.error('获取工资明细失败:', error);
    ElMessage.error('获取工资明细失败');
  } finally {
    detailsLoading.value = false;
  }
};

// 明细分页处理
const handleDetailsPageChange = (page) => {
  detailsPage.value = page;
  fetchWageDetails();
};

const handleDetailsSizeChange = (size) => {
  detailsPageSize.value = size;
  detailsPage.value = 1;
  fetchWageDetails();
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      saveLoading.value = true;
      try {
        const url = formData.id 
          ? '/api/production/wages/update'
          : '/api/production/wages/create';
        
        const response = await fetch(url, {
          method: formData.id ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
          ElMessage.success(data.message);
          dialogVisible.value = false;
          fetchWageList();
          fetchWageStats();
        } else {
          ElMessage.error(data.error || '操作失败');
        }
      } catch (error) {
        console.error('提交失败:', error);
        ElMessage.error('操作失败');
      } finally {
        saveLoading.value = false;
      }
    }
  });
};

// 查看详情
const handleViewDetail = async (row) => {
  try {
    const response = await fetch(`/api/production/wages/${row.staff_id}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    const data = await response.json();
    wageDetail.value = data;
    detailDialogVisible.value = true;
  } catch (error) {
    console.error('获取详情失败:', error);
    ElMessage.error('获取详情失败');
  }
};

// 修改补贴扣减
const handleUpdateAllowances = (row) => {
  currentRow.value = row;
  Object.assign(allowancesForm, {
    bonus_overtime: row['bonus_overtime'],
    deductions: row['deductions'],
    base_wage: row['base_wage'],
    grant_wage: row['grant_wage'],
    remarks: row['备注'] || ''
  });
  allowancesDialogVisible.value = true;
};

// 提交补贴扣减修改
const handleUpdateAllowancesSubmit = async () => {
  if (!allowancesFormRef.value) return;
  
  await allowancesFormRef.value.validate(async (valid) => {
    if (valid) {
      saveLoading.value = true;
      try {
        const params = {
          month: currentRow.value.月份,
          ...allowancesForm
        };
        params.staff_id = currentRow.value.staff_id;
        const response = await productionApi.updateAllowances(params);
        // const response = await productionApi.updateAllowances({
            
        //     month: currentRow.value.月份,
        //     ...allowancesForm
        //   });
        
        const data = response.data;
        
        if (data.ok) {
          ElMessage.success(data.message);
          allowancesDialogVisible.value = false;
          fetchWageList();
          fetchWageStats();
        } else {
          ElMessage.error(data.error || '操作失败');
        }
      } catch (error) {
        console.error('修改失败:', error);
        ElMessage.error('操作失败');
      } finally {
        saveLoading.value = false;
      }
    }
  });
};

// 确认支付
const handleConfirmPayment = (row) => {
  ElMessageBox.confirm(
    `确认已支付 ${row.姓名} ${row.月份} 的工资吗？`,
    '确认支付',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const response = await productionApi.confirmPayment({ id: row.id,month:row.月份 });
      const data = response.data;
      
      if (data.ok) {
        ElMessage.success(data.message);
        fetchWageList();
        fetchWageStats();
      } else {
        ElMessage.error(data.error || '操作失败');
      }
    } catch (error) {
      console.error('确认支付失败:', error);
      ElMessage.error('操作失败');
    }
  });
};

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确认删除 ${row.姓名} ${row.月份} 的工资记录吗？`,
    '确认删除',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const response = await fetch('/api/production/wages/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ id: row.id })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        ElMessage.success(data.message);
        fetchWageList();
        fetchWageStats();
      } else {
        ElMessage.error(data.error || '操作失败');
      }
    } catch (error) {
      console.error('删除失败:', error);
      ElMessage.error('操作失败');
    }
  });
};

// 导出
const handleExport = async () => {
  try {
    const params = {
      search: searchForm.search,
      paymentStatus: searchForm.paymentStatus
    };
    
    // 根据查询类型添加时间参数
    if (searchForm.queryType === 'month' && searchForm.month) {
      params.month = searchForm.month;
    } else if (searchForm.queryType === 'range' && searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0];
      params.endDate = searchForm.dateRange[1];
    }
    
    // 获取所有数据用于导出
    const exportParams = { ...params, pageSize: 10000 };
    const response = await productionApi.getWageList(exportParams);
    const data = response.data.items || [];
    
    if (data.length === 0) {
      ElMessage.warning('没有数据可导出');
      return;
    }
    
    // 创建Excel数据
    const exportData = data.map(item => ({
      '姓名': item.姓名,
      '手机号': item.手机号,
      '月份': item.月份,
      '基本工资': item.base_wage,
      '计时工资': item['计时工资'],
      '计件工资': item['计件工资'],
      '本月补贴': item.grant_wage,
      '奖金/加班费': item.bonus_overtime,
      '扣减': item.deductions,
      '实发工资': calculateActualTotalWage(item),
      '支付状态': item.payment_status === 1 ? '已支付' : '未支付',
      '支付时间': item.payment_date ? formatDateTime(item.payment_date) : '',
      '备注': item.备注 || ''
    }));
    
    // 导出为CSV
    exportToCSV(exportData, `工资表_${searchForm.month || dayjs().format('YYYY-MM')}.csv`);
    
  } catch (error) {
    console.error('导出失败:', error);
    ElMessage.error('导出失败');
  }
};

// 导出为CSV
const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) return;
  
  // 获取表头
  const headers = Object.keys(data[0]);
  
  // 创建CSV内容
  let csvContent = '\ufeff'; // BOM for UTF-8
  csvContent += headers.join(',') + '\n';
  
  data.forEach(row => {
    const values = headers.map(header => {
      const value = row[header] || '';
      // 如果包含逗号或引号，需要用引号包围并转义
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    });
    csvContent += values.join(',') + '\n';
  });
  
  // 创建下载链接
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  ElMessage.success('导出成功');
};

// 打印工资单
const handlePrintPayslip = () => {
  if (wageList.value.length === 0) {
    ElMessage.warning('没有数据可打印');
    return;
  }
  
  // 创建打印内容
  const printContent = createPrintContent(wageList.value);
  
  // 创建新窗口进行打印
  const printWindow = window.open('', '_blank');
  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.focus();
  
  // 等待内容加载完成后打印
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
};

// 打印单个工资单
const handlePrintSinglePayslip = (row) => {
  const printContent = createSinglePayslipContent(row);
  
  const printWindow = window.open('', '_blank');
  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.focus();
  
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
};

// 创建批量打印内容
const createPrintContent = (data) => {
  const currentDate = dayjs().format('YYYY年MM月DD日');
  const month = searchForm.month || dayjs().format('YYYY-MM');
  
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>工资表 - ${month}</title>
      <style>
        @page { margin: 20mm; }
        body { 
          font-family: 'Microsoft YaHei', Arial, sans-serif; 
          font-size: 12px; 
          line-height: 1.5;
          margin: 0;
          padding: 20px;
        }
        .header { 
          text-align: center; 
          margin-bottom: 30px;
          border-bottom: 2px solid #333;
          padding-bottom: 10px;
        }
        .header h1 { 
          margin: 0; 
          font-size: 24px;
          font-weight: bold;
        }
        .header p { 
          margin: 5px 0 0 0; 
          font-size: 14px;
          color: #666;
        }
        .summary { 
          margin-bottom: 20px;
          padding: 15px;
          background: #f5f5f5;
          border-radius: 5px;
        }
        .summary-item {
          display: inline-block;
          margin-right: 30px;
          font-weight: bold;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-bottom: 20px;
        }
        th, td { 
          border: 1px solid #ddd; 
          padding: 8px; 
          text-align: left;
          vertical-align: middle;
        }
        th { 
          background-color: #f2f2f2; 
          font-weight: bold;
          text-align: center;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .money { font-weight: bold; color: #333; }
        .total { 
          font-weight: bold; 
          color: #409EFF;
          font-size: 14px;
        }
        .negative { color: #F56C6C; }
        .footer { 
          margin-top: 30px;
          text-align: right;
          font-size: 12px;
          color: #666;
        }
        .page-break { page-break-before: always; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>工资表</h1>
        <p>月份：${month} &nbsp;&nbsp;&nbsp;&nbsp; 打印日期：${currentDate}</p>
      </div>
      
      <div class="summary">
        <span class="summary-item">总人数：${data.length}人</span>
        <span class="summary-item">应发总额：¥${calculateTotalWage(data)}</span>
        <span class="summary-item">实发总额：¥${calculateActualTotalWageForAll(data)}</span>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>序号</th>
            <th>姓名</th>
            <th>手机号</th>
            <th>月份</th>
            <th>基本工资</th>
            <th>计时工资</th>
            <th>计件工资</th>
            <th>本月补贴</th>
            <th>奖金/加班费</th>
            <th>扣减</th>
            <th>实发工资</th>
            <th>支付状态</th>
          </tr>
        </thead>
        <tbody>
  `;
  
  data.forEach((item, index) => {
    const actualWage = calculateActualTotalWage(item);
    html += `
      <tr>
        <td class="text-center">${index + 1}</td>
        <td>${item.姓名}</td>
        <td>${item.手机号}</td>
        <td class="text-center">${item.月份}</td>
        <td class="text-right money">¥${formatMoney(item.base_wage)}</td>
        <td class="text-right money">¥${formatMoney(item['计时工资'])}</td>
        <td class="text-right money">¥${formatMoney(item['计件工资'])}</td>
        <td class="text-right money">¥${formatMoney(item.grant_wage)}</td>
        <td class="text-right money">¥${formatMoney(item.bonus_overtime)}</td>
        <td class="text-right negative">-¥${formatMoney(item.deductions)}</td>
        <td class="text-right total">¥${actualWage}</td>
        <td class="text-center">${item.payment_status === 1 ? '已支付' : '未支付'}</td>
      </tr>
    `;
  });
  
  html += `
        </tbody>
      </table>
      
      <div class="footer">
        <p>制表人：系统管理员 &nbsp;&nbsp;&nbsp;&nbsp; 审核人：___________________</p>
        <p>签字确认：___________________ &nbsp;&nbsp;&nbsp;&nbsp; 日期：___________________</p>
      </div>
    </body>
    </html>
  `;
  
  return html;
};

// 创建单个工资单内容
const createSinglePayslipContent = (row) => {
  const currentDate = dayjs().format('YYYY年MM月DD日');
  const actualWage = calculateActualTotalWage(row);
  
  // 将数字转换为中文大写
  const toChineseNumber = (num) => {
    const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
    const units = ['', '拾', '佰', '仟', '万', '拾', '佰', '仟', '亿'];
    const decimalUnits = ['角', '分'];
    
    if (num === 0) return '零元整';
    
    const integerPart = Math.floor(num);
    const decimalPart = Math.round((num - integerPart) * 100);
    
    let result = '';
    
    // 处理整数部分
    if (integerPart > 0) {
      let integerStr = integerPart.toString();
      let zeroCount = 0;
      
      for (let i = 0; i < integerStr.length; i++) {
        const digit = parseInt(integerStr[i]);
        const unit = units[integerStr.length - 1 - i];
        
        if (digit === 0) {
          zeroCount++;
          if (i === integerStr.length - 1 || integerStr[i + 1] !== '0') {
            if (zeroCount === 1) result += digits[digit];
          }
        } else {
          zeroCount = 0;
          result += digits[digit] + unit;
        }
      }
      result += '元';
    }
    
    // 处理小数部分
    if (decimalPart > 0) {
      const jiao = Math.floor(decimalPart / 10);
      const fen = decimalPart % 10;
      
      if (jiao > 0) result += digits[jiao] + '角';
      if (fen > 0) result += digits[fen] + '分';
    } else {
      result += '整';
    }
    
    return result;
  };
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>工资单 - ${row.姓名} (${row.月份})</title>
      <style>
        @page { margin: 20mm; }
        body { 
          font-family: 'Microsoft YaHei', Arial, sans-serif; 
          font-size: 14px; 
          line-height: 1.8;
          margin: 0;
          padding: 30px;
        }
        .header { 
          text-align: center; 
          margin-bottom: 40px;
          border-bottom: 3px double #333;
          padding-bottom: 20px;
        }
        .header h1 { 
          margin: 0; 
          font-size: 28px;
          font-weight: bold;
          letter-spacing: 2px;
        }
        .employee-info {
          margin-bottom: 30px;
          padding: 15px;
          background: #f9f9f9;
          border-left: 4px solid #409EFF;
        }
        .info-row {
          display: flex;
          margin-bottom: 10px;
        }
        .info-label {
          width: 100px;
          font-weight: bold;
          color: #333;
        }
        .info-value {
          flex: 1;
          color: #666;
        }
        .salary-details {
          margin-bottom: 30px;
        }
        .details-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 15px;
          color: #333;
          border-bottom: 1px solid #ddd;
          padding-bottom: 5px;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-bottom: 20px;
        }
        th, td { 
          border: 1px solid #ddd; 
          padding: 12px; 
          text-align: left;
          vertical-align: middle;
        }
        th { 
          background-color: #f5f5f5; 
          font-weight: bold;
          text-align: center;
          font-size: 14px;
        }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .money { 
          font-weight: bold; 
          color: #333;
          font-size: 16px;
        }
        .total-row {
          background-color: #f0f8ff;
          font-weight: bold;
        }
        .total { 
          font-weight: bold; 
          color: #e74c3c;
          font-size: 18px;
        }
        .negative { color: #e74c3c; }
        .chinese-amount {
          font-size: 16px;
          font-weight: bold;
          color: #2c3e50;
          padding: 10px;
          background: #ecf0f1;
          border-radius: 5px;
          margin-bottom: 20px;
        }
        .footer { 
          margin-top: 50px;
          text-align: center;
          font-size: 12px;
          color: #666;
        }
        .signature-area {
          margin-top: 40px;
          display: flex;
          justify-content: space-between;
        }
        .signature-box {
          width: 200px;
          text-align: center;
        }
        .signature-line {
          border-bottom: 1px solid #333;
          height: 30px;
          margin-bottom: 5px;
        }
        .seal {
          position: absolute;
          right: 100px;
          top: 100px;
          width: 120px;
          height: 120px;
          border: 2px solid red;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: red;
          font-size: 20px;
          font-weight: bold;
          transform: rotate(-15deg);
          opacity: 0.7;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>工资单</h1>
      </div>
      
      <div class="employee-info">
        <div class="info-row">
          <span class="info-label">员工姓名：</span>
          <span class="info-value">${row.姓名}</span>
        </div>
        <div class="info-row">
          <span class="info-label">手机号码：</span>
          <span class="info-value">${row.手机号}</span>
        </div>
        <div class="info-row">
          <span class="info-label">工资月份：</span>
          <span class="info-value">${row.月份}</span>
        </div>
        <div class="info-row">
          <span class="info-label">支付状态：</span>
          <span class="info-value">${row.payment_status === 1 ? '已支付' : '未支付'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">支付时间：</span>
          <span class="info-value">${row.payment_date ? formatDateTime(row.payment_date) : '未支付'}</span>
        </div>
      </div>
      
      <div class="salary-details">
        <div class="details-title">工资明细</div>
        <table>
          <thead>
            <tr>
              <th>项目</th>
              <th>金额（元）</th>
              <th>备注</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>基本工资</td>
              <td class="text-right money">¥${formatMoney(row.base_wage)}</td>
              <td>固定工资</td>
            </tr>
            <tr>
              <td>计时工资</td>
              <td class="text-right money">¥${formatMoney(row['计时工资'])}</td>
              <td>按工时计算</td>
            </tr>
            <tr>
              <td>计件工资</td>
              <td class="text-right money">¥${formatMoney(row['计件工资'])}</td>
              <td>按产量计算</td>
            </tr>
            <tr>
              <td>本月补贴</td>
              <td class="text-right money">¥${formatMoney(row.grant_wage)}</td>
              <td>各类补贴</td>
            </tr>
            <tr>
              <td>奖金/加班费</td>
              <td class="text-right money">¥${formatMoney(row.bonus_overtime)}</td>
              <td>奖金和加班费</td>
            </tr>
            <tr>
              <td>扣减项</td>
              <td class="text-right negative">-¥${formatMoney(row.deductions)}</td>
              <td>各类扣减</td>
            </tr>
            <tr class="total-row">
              <td><strong>实发工资</strong></td>
              <td class="text-right total">¥${actualWage}</td>
              <td><strong>最终到手工资</strong></td>
            </tr>
          </tbody>
        </table>
        
        <div class="chinese-amount">
          人民币（大写）：${toChineseNumber(parseFloat(actualWage))}
        </div>
      </div>
      
      ${row.备注 ? `
      <div class="remarks">
        <div class="details-title">备注</div>
        <p>${row.备注}</p>
      </div>
      ` : ''}
      
      <div class="signature-area">
        <div class="signature-box">
          <div class="signature-line"></div>
          <div>员工签字</div>
        </div>
        <div class="signature-box">
          <div class="signature-line"></div>
          <div>财务审核</div>
        </div>
        <div class="signature-box">
          <div class="signature-line"></div>
          <div>发放日期</div>
        </div>
      </div>
      
      <div class="footer">
        <p>打印日期：${currentDate} &nbsp;&nbsp;&nbsp;&nbsp; 此单一式两份，员工与财务各执一份</p>
      </div>
      
      ${row.payment_status === 1 ? '<div class="seal">已支付</div>' : ''}
    </body>
    </html>
  `;
  
  return html;
};

// 计算总工资
const calculateTotalWage = (data) => {
  return data.reduce((sum, item) => {
    const base = parseFloat(item.base_wage) || 0;
    const hourly = parseFloat(item['计时工资']) || 0;
    const piece = parseFloat(item['计件工资']) || 0;
    const grant = parseFloat(item.grant_wage) || 0;
    const bonus = parseFloat(item.bonus_overtime) || 0;
    return sum + base + hourly + piece + grant + bonus;
  }, 0).toFixed(2);
};

// 计算实发总工资
const calculateActualTotalWageForAll = (data) => {
  return data.reduce((sum, item) => {
    return sum + parseFloat(calculateActualTotalWage(item));
  }, 0).toFixed(2);
};

// 分页相关
const handleSizeChange = (size) => {
  pageSize.value = size;
  fetchWageList();
};

const handleCurrentChange = (page) => {
  currentPage.value = page;
  fetchWageList();
};

// 排序
const handleSortChange = ({ prop, order }) => {
  // TODO: 实现排序功能
  console.log('排序:', prop, order);
};

// 页面加载时执行
onMounted(() => {
  fetchWageList();
  fetchWageStats();
  fetchStaffList();
});
</script>

<style scoped>
.worker-wage-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.search-bar {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.search-form {
  margin: 0;
}

.stats-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.stat-box {
  flex: 1;
  background: white;
  padding: 20px;
  border-radius: 4px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.table-container {
  background: white;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.money-text {
  font-weight: 500;
  color: #67C23A;
}

.money-text.negative {
  color: #F56C6C;
}

.money-text.total {
  font-weight: bold;
  color: #409EFF;
}

.total-wage {
  font-weight: bold;
  color: #409EFF;
  font-size: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>