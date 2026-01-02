<template>
  <div class="assets-container">
    <!-- 专业页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <div class="header-title">
          <el-icon class="title-icon"><Collection /></el-icon>
          <h2>固定资产管理</h2>
        </div>
        <div class="header-subtitle">企业资产全生命周期管理平台</div>
      </div>
      <div class="header-actions">
        <el-button v-permission="'finance:assets:list:add'" type="primary" @click="showAddDialog" class="action-btn">
          <el-icon><Plus /></el-icon>
          新增资产
        </el-button>
        <el-button type="success" :loading="exporting" @click="handleExport" class="action-btn">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
        <el-button v-permission="'finance:assets:list:add'" type="primary" :loading="importing" @click="handleImport" class="action-btn">
          <el-icon><Upload /></el-icon>
          导入数据
        </el-button>
        <el-button type="warning" @click="handlePrintList" class="action-btn">
          <el-icon><Printer /></el-icon>
          打印列表
        </el-button>
      </div>
    </div>
    
    <!-- 智能搜索区域 -->
    <el-card class="search-card" shadow="never">
      <template #header>
        <div class="search-header">
          <el-icon class="search-icon"><Search /></el-icon>
          <span class="search-title">资产筛选查询</span>
        </div>
      </template>
      <el-form  :model="searchForm" class="search-form">
        <el-row >
          <el-col :span="6" >
            <el-form-item label="资产编号">
              <el-input v-model="searchForm.assetCode" placeholder="请输入资产编号" clearable prefix-icon="Collection" class="search-input">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="资产名称">
              <el-input v-model="searchForm.assetName" placeholder="请输入资产名称" clearable prefix-icon="Document" class="search-input">
              </el-input>
            </el-form-item>
          </el-col>
          
          <el-col :span="6">
            <el-form-item label="状态">
              <el-select style="width: 120px" v-model="searchForm.status" placeholder="选择状态" clearable class="search-select">
                <el-option label="在用" value="in_use">
                  <el-icon><CircleCheck /></el-icon>
                  在用
                </el-option>
                <el-option label="闲置" value="idle">
                  <el-icon><Clock /></el-icon>
                  闲置
                </el-option>
                <el-option label="维修" value="under_repair">
                  <el-icon><Tools /></el-icon>
                  维修
                </el-option>
                <el-option label="报废" value="disposed">
                  <el-icon><Delete /></el-icon>
                  报废
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item class="search-actions-item">
              <el-button type="primary" @click="searchAssets" class="search-btn">
                <el-icon><Search /></el-icon>
                查询
              </el-button>
              <el-button @click="resetSearch" class="reset-btn">
                <el-icon><RefreshRight /></el-icon>
                重置
              </el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>
    
    <!-- 专业统计卡片区域 - 一行显示 -->
    <div class="statistics-section">
      <el-row :gutter="16">
        <el-col :xs="24" :sm="24" :md="24" :lg="24" :xl="24">
          <div class="stat-cards-row">
            <div class="stat-card total">
              <div class="stat-icon">
                <el-icon><Box /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ assetStats.total || 0 }}</div>
                <div class="stat-label">资产总数</div>
                <div class="stat-trend">
                  <el-icon><TrendCharts /></el-icon>
                  <span>总资产量</span>
                </div>
              </div>
            </div>
            <div class="stat-card value">
              <div class="stat-icon">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ formatCurrency(assetStats.totalValue || 0) }}</div>
                <div class="stat-label">资产总值</div>
                <div class="stat-trend">
                  <el-icon><TrendCharts /></el-icon>
                  <span>价值总计</span>
                </div>
              </div>
            </div>
            <div class="stat-card in-use">
              <div class="stat-icon">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ assetStats.inUseCount || 0 }}</div>
                <div class="stat-label">在用资产</div>
                <div class="stat-percentage">{{ calculatePercentage(assetStats.inUseCount) }}%</div>
              </div>
            </div>
            <div class="stat-card idle">
              <div class="stat-icon">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ assetStats.idleCount || 0 }}</div>
                <div class="stat-label">闲置资产</div>
                <div class="stat-percentage">{{ calculatePercentage(assetStats.idleCount) }}%</div>
              </div>
            </div>
            <div class="stat-card repair">
              <div class="stat-icon">
                <el-icon><Tools /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ assetStats.underRepairCount || 0 }}</div>
                <div class="stat-label">维修中</div>
                <div class="stat-percentage">{{ calculatePercentage(assetStats.underRepairCount) }}%</div>
              </div>
            </div>
            <div class="stat-card depreciation">
              <div class="stat-icon">
                <el-icon><Operation /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ depreciationRate }}%</div>
                <div class="stat-label">折旧率</div>
                <div class="stat-percentage">累计折旧占比</div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
    
    <!-- 数据表格区域 -->
    <el-card class="data-card" shadow="never">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <el-icon class="table-icon"><Grid /></el-icon>
            <span class="table-title">资产明细列表</span>
            <el-tag type="info" class="record-count">{{ total }} 条记录</el-tag>
          </div>
          <div class="header-actions">
            <el-tooltip content="刷新数据" placement="top">
              <el-button circle @click="loadAssets" :loading="loading">
                <el-icon><RefreshRight /></el-icon>
              </el-button>
            </el-tooltip>
          </div>
        </div>
      </template>
      
      <el-table
        :data="assetList"
        style="width: 100%"
        v-loading="loading"
        element-loading-text="正在加载资产数据..."
        stripe
        :header-cell-style="{ background: '#f8f9fa', color: '#333', fontWeight: '600' }"
        border
        class="assets-table"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="assetCode" label="资产编号" width="120" align="center" sortable>
          <template #default="scope">
            <el-link type="primary" @click="viewDetail(scope.row)" class="asset-link">
              {{ scope.row.assetCode }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="assetName" label="资产名称" width="150" align="center" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="分类名称" width="120" align="center">
          <template #default="scope">
            <el-tag type="info" effect="light">
              <el-icon><Folder /></el-icon>
              {{ scope.row.categoryName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="originalValue" label="原值" width="120" align="center" sortable>
          <template #default="scope">
            <span class="money-value">{{ formatCurrency(scope.row.originalValue) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="purchaseDate" label="购入日期" width="120" align="center" sortable>
          <template #default="scope">
            <el-icon><Calendar /></el-icon>
            {{ formatDate(scope.row.purchaseDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="useful_life" label="可使用时间(月)" width="80" align="center" />
        <el-table-column prop="due_date" label="截止日期" width="120" align="center">
          <template #default="scope">
            {{ formatDate(scope.row.due_date) }}
          </template>
        </el-table-column>
        <el-table-column prop="months_diff" label="折旧时间(月)" width="120" align="center">
          <template #default="scope">
            <div class="depreciation-text">{{ scope.row.months_diff || 0 }}月</div>
          </template>
        </el-table-column>
        <el-table-column prop="month_depreciationAmount" label="月折旧额(元)" width="120" align="center">
          <template #default="scope">
            <span class="depreciation-amount">{{ formatCurrency(scope.row.month_depreciationAmount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="total_depreciationAmount" label="累计折旧额(元)" width="120" align="center">
          <template #default="scope">
            <span class="total-depreciation">{{ formatCurrency(scope.row.total_depreciationAmount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="netValue" label="净值" width="120" align="center" sortable>
          <template #default="scope">
            <span class="money-value net-value">{{ formatCurrency(scope.row.netValue) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="存放地点" width="150" align="center" show-overflow-tooltip />
        <el-table-column prop="department_name" label="使用部门" width="120" align="center" />
        <el-table-column prop="responsible" label="责任人" width="120" align="center">
          <template #default="scope">
            <div class="responsible-info">
              <el-icon><User /></el-icon>
              {{ scope.row.responsible }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" effect="dark" class="status-tag">
              <el-icon><component :is="getStatusIcon(scope.row.status)" /></el-icon>
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right" align="center">
          <template #default="scope">
            <div class="action-buttons">
              <el-tooltip content="编辑资产" placement="top">
                <el-button v-permission="'finance:assets:list:edit'" type="primary" size="small" @click="handleEdit(scope.row)">
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
              </el-tooltip>
              <el-tooltip content="查看详情" placement="top">
                <el-button type="info" size="small" @click="viewDetail(scope.row)">
                  <el-icon><View /></el-icon>
                  详情
                </el-button>
              </el-tooltip>
              <el-dropdown trigger="click" placement="bottom">
                  <el-button size="small" type="success">
                    更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <!-- 草稿状态可以提交订单 -->
                      <el-dropdown-item v-if="hasPermission('finance:assets:list:edit')" 
                        @click="handleTransfer(scope.row)"
                      >资产调拨</el-dropdown-item>

                      <el-dropdown-item v-if="hasPermission('finance:assets:list:delete')" 
                        @click="handleDelete(scope.row)"
                      >删除资产</el-dropdown-item>
                      
                      <!-- 多种状态下可以取消订单 -->
                      <el-dropdown-item 
                        @click="handlePrintAsset(scope.row)"
                        :disabled="loading"
                      >打印</el-dropdown-item>
                      
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          :page-size="pageSize"
          :current-page="currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        >
        </el-pagination>
      </div>
    </el-card>
    
    <!-- 添加/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="650px"
      :close-on-click-modal="false"
    >
      <el-form :model="assetForm" :rules="assetRules" ref="assetFormRef" label-width="100px">
        <el-form-item label="资产编号" prop="assetCode">
          <el-input v-model="assetForm.assetCode" placeholder="请输入资产编号"></el-input>
        </el-form-item>
        <el-form-item label="资产名称" prop="assetName">
          <el-input v-model="assetForm.assetName" placeholder="请输入资产名称"></el-input>
        </el-form-item>
        <el-form-item label="资产类别" prop="categoryId">
          <el-select v-model="assetForm.categoryId" placeholder="请选择资产类别" style="width: 100%">
            <el-option
              v-for="item in categoryOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="购入日期" prop="purchaseDate">
              <el-date-picker
                v-model="assetForm.purchaseDate"
                type="date"
                placeholder="选择购入日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              ></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="原值" prop="originalValue">
              <el-input-number v-model="assetForm.originalValue" :precision="2" :min="0" style="width: 100%"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="预计使用年限" prop="usefulLife">
              <el-input-number v-model="assetForm.usefulLife" :min="1" :max="50" style="width: 100%"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="残值率" prop="salvageRate">
              <el-input-number 
                v-model="assetForm.salvageRate" 
                :precision="2" 
                :min="0" 
                :max="30"
                :step="0.5"
                style="width: 100%"
              ></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="折旧方法" prop="depreciationMethod">
          <el-radio-group v-model="assetForm.depreciationMethod">
            <el-radio value="straight_line">直线法</el-radio>
            <el-radio value="double_declining">双倍余额递减法</el-radio>
            <el-radio value="sum_of_years">年数总和法</el-radio>
            <el-radio value="no_depreciation">不计提折旧</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            
            <el-form-item label="责任人" prop="responsible">
              <el-input readonly placeholder="责任人" v-model="assetForm.responsible" @click="openChoiceStaffDlg(choiceStaffCallback)" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg(choiceStaffCallback)">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="使用部门" prop="department_id">
              
              <el-tree-select
                    v-model="assetForm.department_id"
                    :data="departmentOptions"
                    :props="defaultProps"
                    check-strictly
                    node-key="id"
                    placeholder="请选择部门"
                  />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="存放地点" prop="location">
              <el-input v-model="assetForm.location" placeholder="请输入存放地点"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="assetForm.status" placeholder="请选择状态" style="width: 100%">
                <el-option label="在用" value="in_use"></el-option>
                <el-option label="闲置" value="idle"></el-option>
                <el-option label="维修" value="under_repair"></el-option>
                <el-option label="报废" value="disposed"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="assetForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveAsset" :loading="saveLoading">确认</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 资产调拨对话框 -->
    <el-dialog
      :title="transferDialogTitle"
      v-model="transferDialogVisible"
      width="650px"
      :close-on-click-modal="false"
    >
      <el-form :model="transferForm" :rules="transferRules" ref="transferFormRef" label-width="100px">
        <el-form-item label="资产编号" prop="assetCode">
          <el-input v-model="transferForm.assetCode" placeholder="请输入资产编号" readonly></el-input>
        </el-form-item>
        <el-form-item label="资产名称" prop="assetName">
          <el-input v-model="transferForm.assetName" placeholder="请输入资产名称" readonly></el-input>
        </el-form-item>
        <el-form-item label="原部门" prop="originalDepartment">
          <el-input v-model="transferForm.originalDepartment" placeholder="请输入原部门" readonly></el-input>
        </el-form-item>
        <el-form-item label="原责任人" prop="originalResponsible">
          <el-input v-model="transferForm.originalResponsible" placeholder="请输入原责任人" readonly></el-input>
        </el-form-item>
        <el-form-item label="原存放地点" prop="originalLocation">
          <el-input v-model="transferForm.originalLocation" placeholder="请输入原存放地点" readonly></el-input>
        </el-form-item>
        
        <el-form-item label="新责任人" prop="newResponsible">
          
          <el-input readonly placeholder="选择新责任人" v-model="transferForm.newResponsible" @click="openChoiceStaffDlg(choiceStaffCallbackTran)" clearable>
                <template #suffix>
                  <el-button circle @click="openChoiceStaffDlg(choiceStaffCallbackTran)">
                    <el-icon>
                      <MoreFilled />
                    </el-icon>
                  </el-button>
                </template>
              </el-input>
        </el-form-item>
        <el-form-item label="新部门" prop="newDepartment">
         
         <el-tree-select
                   v-model="transferForm.newDepartment"
                   :data="departmentOptions"
                   :props="defaultProps"
                   check-strictly
                   node-key="id"
                   placeholder="请选择部门"
                 />
       </el-form-item>
        <el-form-item label="新存放地点" prop="newLocation">
          <el-input v-model="transferForm.newLocation" placeholder="请输入新存放地点"></el-input>
        </el-form-item>
        <el-form-item label="调拨日期" prop="transferDate">
          <el-date-picker
            v-model="transferForm.transferDate"
            type="date"
            placeholder="选择调拨日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="调拨原因" prop="transferReason">
          <el-input v-model="transferForm.transferReason" placeholder="请输入调拨原因"></el-input>
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="transferForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="transferDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitTransfer" :loading="transferLoading">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 资产详情对话框 -->
    <el-dialog 
      v-model="detailDialogVisible" 
      title="固定资产详情" 
      width="80%" 
      :before-close="handleDetailClose"
      class="asset-detail-dialog"
    >
      <div class="detail-content" v-loading="detailLoading">
        <!-- 基本信息 -->
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <h3>基本信息</h3>
            </div>
          </template>
          
          <el-descriptions :column="3" border>
            <el-descriptions-item label="资产编号">{{ currentAsset.assetCode }}</el-descriptions-item>
            <el-descriptions-item label="资产名称">{{ currentAsset.assetName }}</el-descriptions-item>
            <el-descriptions-item label="类别名称">{{ currentAsset.categoryName }}</el-descriptions-item>
            <el-descriptions-item label="原值">{{ formatCurrency(currentAsset.originalValue) }}</el-descriptions-item>
            <el-descriptions-item label="净值">{{ formatCurrency(currentAsset.netValue) }}</el-descriptions-item>
            <el-descriptions-item label="累计折旧">{{ formatCurrency((currentAsset.originalValue || 0) - (currentAsset.netValue || 0)) }}</el-descriptions-item>
            <el-descriptions-item label="购入日期">{{ formatDate(currentAsset.purchaseDate) }}</el-descriptions-item>
            <el-descriptions-item label="可使用时间">{{ currentAsset.usefulLife }}个月</el-descriptions-item>
            <el-descriptions-item label="折旧时间">{{ currentAsset.months_diff }}个月</el-descriptions-item>
            <el-descriptions-item label="月折旧额">{{ formatCurrency(currentAsset.month_depreciationAmount) }}</el-descriptions-item>
            <el-descriptions-item label="存放地点">{{ currentAsset.location }}</el-descriptions-item>
            <el-descriptions-item label="使用部门">{{ currentAsset.department_name }}</el-descriptions-item>
            <el-descriptions-item label="责任人">{{ currentAsset.responsible }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(currentAsset.status)">
                {{ getStatusText(currentAsset.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">{{ currentAsset.notes || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 调拨记录 -->
        <el-card class="transfer-card">
          <template #header>
            <div class="card-header">
              <h3>调拨记录</h3>
              <div class="transfer-stats">
                <span class="stat-item">调拨次数: {{ currentAsset.transferRecords?.length || 0 }}</span>
              </div>
            </div>
          </template>
          
          <el-table :data="currentAsset.transferRecords" stripe>
            <el-table-column prop="transferDate" label="调拨日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.transfer_date) }}
              </template>
            </el-table-column>
            <el-table-column prop="source_department_name" label="原部门" width="120" />
            <el-table-column prop="source_custodian" label="原责任人" width="120" />
            <el-table-column prop="source_location" label="原存放地点" width="120" />
            <el-table-column prop="target_department_name" label="新部门" width="120" />
            <el-table-column prop="target_custodian" label="新责任人" width="120" />
            <el-table-column prop="target_location" label="新存放地点" width="120" />
            <el-table-column prop="reason" label="调拨原因" min-width="150" show-overflow-tooltip />
            <el-table-column prop="notes" label="备注" min-width="120" show-overflow-tooltip />
            <el-table-column prop="created_at" label="操作时间" width="160">
              <template #default="{ row }">
                {{ formatDateTime(row.created_at) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDetailClose">关闭</el-button>
          <el-button type="primary" @click="exportDetail">
            <el-icon><Download /></el-icon>
            导出详情
          </el-button>
        </span>
      </template>
    </el-dialog>

    <StaffChoiceDlg ref="refStaffChoiceDlg" />

    <!-- Excel导入对话框 -->
    <el-dialog
      v-model="importDialogVisible"
      title="Excel导入固定资产"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="import-content">
        <el-alert
          title="导入说明"
          type="info"
          :closable="false"
          show-icon
          class="import-alert"
        >
          <p>1. 请先下载模板文件，按照模板格式填写数据</p>
          <p>2. 必填字段：资产编号、资产名称、购入日期、原值</p>
          <p>3. 资产编号不能重复</p>
          <p>4. 购入日期格式：YYYY-MM-DD</p>
          <p>5. 原值必须为数字</p>
        </el-alert>
        
        <div class="template-download">
          <el-button type="primary" @click="downloadTemplate" class="template-btn">
            <el-icon><Download /></el-icon>
            下载导入模板
          </el-button>
        </div>
        
        <el-upload
          ref="uploadRef"
          :auto-upload="false"
          :show-file-list="true"
          :limit="1"
          accept=".xlsx,.xls"
          :on-change="handleFileChange"
          :before-upload="beforeUpload"
          class="upload-area"
          drag
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            将Excel文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              只能上传 .xlsx/.xls 文件，且不超过 10MB
            </div>
          </template>
        </el-upload>
        
        <div v-if="importPreview.length > 0" class="preview-section">
          <h4>数据预览（前5条）</h4>
          <el-table :data="importPreview.slice(0, 5)" border size="small" max-height="200">
            <el-table-column prop="assetCode" label="资产编号" width="120" />
            <el-table-column prop="assetName" label="资产名称" width="150" />
            <el-table-column prop="originalValue" label="原值" width="100" />
            <el-table-column prop="purchaseDate" label="购入日期" width="120" />
            <el-table-column prop="categoryName" label="类别" width="100" />
            <el-table-column prop="status" label="状态" width="80" />
          </el-table>
          <p class="preview-info">共解析到 {{ importPreview.length }} 条数据</p>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelImport">取消</el-button>
          <el-button 
            type="primary" 
            @click="confirmImport" 
            :loading="importing"
            :disabled="importPreview.length === 0"
          >
            确认导入 ({{ importPreview.length }} 条)
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 导入结果对话框 -->
    <el-dialog
      v-model="importResultDialogVisible"
      title="导入结果"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="result-content">
        <el-result
          :icon="importResult.success > 0 ? 'success' : 'error'"
          :title="`导入完成`"
          :sub-title="`成功导入 ${importResult.success} 条，失败 ${importResult.failed} 条`"
        >
          <template #extra>
            <div v-if="importResult.errors.length > 0" class="error-list">
              <h4>失败详情：</h4>
              <el-scrollbar max-height="200">
                <div v-for="(error, index) in importResult.errors" :key="index" class="error-item">
                  <el-tag type="danger" size="small">第{{ error.row }}行</el-tag>
                  <span class="error-text">{{ error.assetCode }}: {{ error.error }}</span>
                </div>
              </el-scrollbar>
            </div>
          </template>
        </el-result>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="importResultDialogVisible = false">关闭</el-button>
          <el-button v-if="importResult.success > 0" type="primary" @click="loadAssets">
            刷新列表
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 打印隐藏内容 -->
    <div id="printContent" style="display: none;">
      <!-- 列表打印内容 -->
      <div id="printListContent">
        <div class="print-header">
          <h2>固定资产列表</h2>
          <div class="print-info">
            <span>打印时间：{{ formatDateTime(new Date()) }}</span>
            <span>打印人：系统管理员</span>
          </div>
        </div>
        <table class="print-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>资产编号</th>
              <th>资产名称</th>
              <th>类别</th>
              <th>原值</th>
              <th>净值</th>
              <th>购入日期</th>
              <th>使用月数</th>
              <th>状态</th>
              <th>责任人</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(asset, index) in printList" :key="asset.id">
              <td>{{ index + 1 }}</td>
              <td>{{ asset.assetCode }}</td>
              <td>{{ asset.assetName }}</td>
              <td>{{ asset.categoryName }}</td>
              <td>{{ formatCurrency(asset.originalValue) }}</td>
              <td>{{ formatCurrency(asset.netValue) }}</td>
              <td>{{ formatDate(asset.purchaseDate) }}</td>
              <td>{{ asset.months_diff || 0 }}</td>
              <td>{{ getStatusText(asset.status) }}</td>
              <td>{{ asset.responsible }}</td>
            </tr>
          </tbody>
        </table>
        <div class="print-summary">
          <p>资产总数：{{ printList.length }} 项</p>
          <p>资产总值：{{ formatCurrency(printList.reduce((sum, asset) => sum + (asset.originalValue || 0), 0)) }}</p>
          <p>净值总计：{{ formatCurrency(printList.reduce((sum, asset) => sum + (asset.netValue || 0), 0)) }}</p>
        </div>
      </div>
      
      <!-- 单个资产打印内容 -->
      <div id="printAssetContent">
        <div class="print-header">
          <h2>固定资产详情</h2>
          <div class="print-info">
            <span>打印时间：{{ formatDateTime(new Date()) }}</span>
            <span>打印人：系统管理员</span>
          </div>
        </div>
        <div class="asset-info">
          <div class="info-group">
            <h3>基本信息</h3>
            <div class="info-row">
              <span class="label">资产编号：</span>
              <span class="value">{{ printAsset.assetCode }}</span>
            </div>
            <div class="info-row">
              <span class="label">资产名称：</span>
              <span class="value">{{ printAsset.assetName }}</span>
            </div>
            <div class="info-row">
              <span class="label">类别名称：</span>
              <span class="value">{{ printAsset.categoryName }}</span>
            </div>
            <div class="info-row">
              <span class="label">原值：</span>
              <span class="value">{{ formatCurrency(printAsset.originalValue) }}</span>
            </div>
            <div class="info-row">
              <span class="label">净值：</span>
              <span class="value">{{ formatCurrency(printAsset.netValue) }}</span>
            </div>
            <div class="info-row">
              <span class="label">累计折旧：</span>
              <span class="value">{{ formatCurrency((printAsset.originalValue || 0) - (printAsset.netValue || 0)) }}</span>
            </div>
            <div class="info-row">
              <span class="label">购入日期：</span>
              <span class="value">{{ formatDate(printAsset.purchaseDate) }}</span>
            </div>
            <div class="info-row">
              <span class="label">可使用时间：</span>
              <span class="value">{{ printAsset.usefulLife }}个月</span>
            </div>
            <div class="info-row">
              <span class="label">折旧时间：</span>
              <span class="value">{{ printAsset.months_diff }}个月</span>
            </div>
            <div class="info-row">
              <span class="label">月折旧额：</span>
              <span class="value">{{ formatCurrency(printAsset.month_depreciationAmount) }}</span>
            </div>
            <div class="info-row">
              <span class="label">存放地点：</span>
              <span class="value">{{ printAsset.location }}</span>
            </div>
            <div class="info-row">
              <span class="label">使用部门：</span>
              <span class="value">{{ printAsset.department_name }}</span>
            </div>
            <div class="info-row">
              <span class="label">责任人：</span>
              <span class="value">{{ printAsset.responsible }}</span>
            </div>
            <div class="info-row">
              <span class="label">状态：</span>
              <span class="value">{{ getStatusText(printAsset.status) }}</span>
            </div>
            <div class="info-row">
              <span class="label">备注：</span>
              <span class="value">{{ printAsset.notes || '-' }}</span>
            </div>
          </div>
          
          <div class="info-group" v-if="printAsset.transferRecords && printAsset.transferRecords.length > 0">
            <h3>调拨记录</h3>
            <table class="print-transfer-table">
              <thead>
                <tr>
                  <th>调拨日期</th>
                  <th>原部门</th>
                  <th>原责任人</th>
                  <th>新部门</th>
                  <th>新责任人</th>
                  <th>调拨原因</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="record in printAsset.transferRecords" :key="record.id">
                  <td>{{ formatDate(record.transfer_date) }}</td>
                  <td>{{ record.original_department }}</td>
                  <td>{{ record.original_responsible }}</td>
                  <td>{{ record.newDepartment }}</td>
                  <td>{{ record.new_responsible }}</td>
                  <td>{{ record.transfer_reason }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';

import { formatDate, formatCurrency as formatCurrencyUtil } from '@/utils/formatters';
import { staffApi,api,systemPostApi,stageApi } from '../../../services/api';
import { handleTree } from '../../../utils/tree';
import { 
  Search, Download, Plus, MoreFilled, Printer, Collection, Document, Folder, 
  CircleCheck, Clock, Tools, Delete, RefreshRight, Box, Money, TrendCharts, 
  Grid, Calendar, User, Edit, View, Switch, Operation, Upload, UploadFilled
} from '@element-plus/icons-vue'
import StaffChoiceDlg from '@/views/dialog/StaffChoiceDlg.vue';
import { usePermission } from '@/composables/usePermission';
// 使用权限管理
const { hasPermission } = usePermission();
const refStaffChoiceDlg = ref();

const choiceStaffCallback = (data) => {
  console.log(data);
  
  assetForm.staff_id = data.id;
  assetForm.staff_name = data.user_name;
  assetForm.responsible = data.user_name;
  assetForm.department_id = data.dept_id;
}
const choiceStaffCallbackTran = (data) => {
  console.log(data);
  
  transferForm.staff_id = data.id;
  transferForm.staff_name = data.user_name;
  transferForm.newResponsible = data.user_name;
  transferForm.newDepartment = data.dept_id;
}
const openChoiceStaffDlg = async (callback) => {
  await refStaffChoiceDlg.value.openDlg(callback,false);
}

// 数据加载状态
const loading = ref(false);
const saveLoading = ref(false);
const transferLoading = ref(false);
const exporting = ref(false);
const importing = ref(false);

// 详情相关
const detailDialogVisible = ref(false);
const detailLoading = ref(false);
const currentAssetId = ref(null);
const currentAsset = ref({});

// 打印相关
const printList = ref([]);
const printAsset = ref({});

// 导入相关
const importDialogVisible = ref(false);
const importResultDialogVisible = ref(false);
const importPreview = ref([]);
const uploadRef = ref();
const importResult = reactive({
  success: 0,
  failed: 0,
  errors: []
});

// 分页相关
const total = ref(0);
const pageSize = ref(20);
const currentPage = ref(1);

// 表单相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增固定资产');
const assetFormRef = ref(null);

// 调拨对话框
const transferDialogVisible = ref(false);
const transferDialogTitle = ref('资产调拨');
const transferFormRef = ref(null);
const transferForm = reactive({
  assetId: null,
  assetCode: '',
  assetName: '',
  staff_id: null,
  staff_name: '',
  originalDepartmentId: null,
  originalDepartment: '',
  originalResponsible: '',
  originalLocation: '',
  newDepartment: '',
  newResponsible: '',
  newLocation: '',
  transferDate: formatDate(new Date()),
  transferReason: '',
  notes: ''
});

// 调拨表单验证规则
const transferRules = {
  newDepartment: [{ required: true, message: '请选择调拨部门', trigger: 'change' }],
  newResponsible: [{ required: true, message: '请输入新责任人', trigger: 'blur' }],
  newLocation: [{ required: true, message: '请输入新存放地点', trigger: 'blur' }],
  transferDate: [{ required: true, message: '请选择调拨日期', trigger: 'change' }]
};

// 数据列表
const assetList = ref([]);
const categoryOptions = ref([]);
const departmentOptions = ref([]);

// 资产统计信息
const assetStats = reactive({
  total: 0,
  totalValue: 0,
  inUseCount: 0,
  idleCount: 0,
  underRepairCount: 0
});

// 搜索表单
const searchForm = reactive({
  assetCode: '',
  assetName: '',
  categoryId: '',
  status: ''
});

// 资产表单
const assetForm = reactive({
  id: null,
  assetCode: '',
  assetName: '',
  categoryId: null,
  purchaseDate: formatDate(new Date()),
  originalValue: 0,
  netValue: 0,
  usefulLife: 5,
  salvageRate: 5.0,
  depreciationMethod: 'straight_line',
  location: '',
  department_name: '',
  department_id: null,
  responsible: '',
  staff_id: null,
  staff_name: '',
  status: 'in_use',
  notes: ''
});

// 表单验证规则
const assetRules = {
  assetCode: [
    { required: true, message: '请输入资产编号', trigger: 'blur' }
  ],
  assetName: [
    { required: true, message: '请输入资产名称', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择资产类别', trigger: 'change' }
  ],
  purchaseDate: [
    { required: true, message: '请选择购入日期', trigger: 'change' }
  ],
  originalValue: [
    { required: true, message: '请输入资产原值', trigger: 'blur' }
  ],
  usefulLife: [
    { required: true, message: '请输入预计使用年限', trigger: 'blur' }
  ],
  depreciationMethod: [
    { required: true, message: '请选择折旧方法', trigger: 'change' }
  ],
  location: [
    { required: true, message: '请输入存放地点', trigger: 'blur' }
  ],
  department_id: [
    { required: true, message: '请选择使用部门', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择资产状态', trigger: 'change' }
  ]
};

// 格式化货币
const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return '¥0.00';
  return formatCurrencyUtil(amount);
};

// 格式化日期时间
const formatDateTime = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    in_use: 'success',
    idle: 'info',
    under_repair: 'warning',
    disposed: 'danger'
  };
  return statusMap[status] || 'info';
};

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    in_use: '在用',
    idle: '闲置',
    under_repair: '维修',
    disposed: '报废'
  };
  return statusMap[status] || status;
};

// 加载资产列表
const loadAssets = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value,
      limit: pageSize.value,
      assetCode: searchForm.assetCode,
      assetName: searchForm.assetName,
      categoryId: searchForm.categoryId,
      status: searchForm.status
    };
    
    console.log('发送请求参数:', params);
    
    const response = await api.get(`/finance/assets`, { params });
    console.log('获取到资产列表:', response.data);
    
    // 处理返回的日期格式
    if (response.data && response.data.data) {
      response.data.data.forEach(asset => {
        if (asset.purchaseDate) {
          asset.purchaseDate = formatDate(asset.purchaseDate);
        }
      });
    }
    
    assetList.value = response.data.data;
    total.value = response.data.total;
    
    // 加载资产统计信息
    loadAssetStats();
  } catch (error) {
    console.error('加载资产列表失败:', error);
    ElMessage.error('加载资产列表失败');
  } finally {
    loading.value = false;
  }
};

// 加载资产类别选项
const loadCategoryOptions = async () => {
  try {
    console.log('正在获取资产类别数据...');
    const response = await api.get(`/finance/assets/categories`);
    console.log('资产类别响应:', response.data);
    
    // 处理不同的响应格式
    if (response.data && response.data.data && Array.isArray(response.data.data)) {
      categoryOptions.value = response.data.data;
    } else if (Array.isArray(response.data)) {
      categoryOptions.value = response.data;
    } else {
      console.error('资产类别数据格式不正确:', response.data);
      categoryOptions.value = [];
    }
  } catch (error) {
    console.error('加载资产类别列表失败:', error);
    ElMessage.error('加载资产类别列表失败，将使用空列表');
    categoryOptions.value = [];
    
    // 提供备用选项以允许应用继续运行
    categoryOptions.value = [
      { id: 1, name: '电子设备', code: 'ELE' },
      { id: 2, name: '办公家具', code: 'FUR' },
      { id: 3, name: '机器设备', code: 'MAC' },
      { id: 4, name: '运输设备', code: 'VEH' },
      { id: 5, name: '房屋建筑', code: 'BLD' }
    ];
  }
};

// 加载部门选项
const loadDepartmentOptions = async () => {
  try {
    // 从localStorage获取token
    const token = localStorage.getItem('token');
    
    // const response = await api.get(`/system/departments/list`, {
    //   headers: {
    //     'Authorization': `Bearer ${token}`
    //   }
    // });
    const response = await api.get('/system/departments/list');
    
    // 确保我们处理的是数组数据
    let responseData = handleTree(response.data);
    departmentOptions.value = responseData;
  } catch (error) {
    console.error('加载部门列表失败:', error);
    ElMessage.error('加载部门列表失败');
  }
};

// 加载资产统计信息
const loadAssetStats = async () => {
  try {
    const response = await api.get(`/finance/assets/stats`);
    Object.assign(assetStats, response.data);
  } catch (error) {
    console.error('加载资产统计信息失败:', error);
  }
};

// 搜索资产
const searchAssets = () => {
  currentPage.value = 1;
  loadAssets();
};

// 重置搜索条件
const resetSearch = () => {
  searchForm.assetCode = '';
  searchForm.assetName = '';
  searchForm.categoryId = '';
  searchForm.status = '';
  searchAssets();
};

// 新增资产
const showAddDialog = () => {
  dialogTitle.value = '新增固定资产';
  resetAssetForm();
  dialogVisible.value = true;
};

// 编辑资产
const handleEdit = async (row) => {
  dialogTitle.value = '编辑固定资产';
  
  try {
    const response = await api.get(`/finance/assets/${row.id}`);
    const asset = response.data;
    
    console.log('获取到的资产详情:', asset);
    console.log('编辑前的表单数据:', { ...assetForm });
    
    resetAssetForm();
    
    // 处理日期格式
    if (asset.purchaseDate) {
      asset.purchaseDate = formatDate(asset.purchaseDate);
    }
    
    // 确保数值字段为数字类型
    if (asset.originalValue) asset.originalValue = parseFloat(asset.originalValue);
    if (asset.netValue) asset.netValue = parseFloat(asset.netValue);
    if (asset.usefulLife) asset.usefulLife = parseInt(asset.usefulLife);
    if (asset.salvageRate) asset.salvageRate = parseFloat(asset.salvageRate);
    
    // 填充表单数据
    Object.assign(assetForm, asset);
    
    console.log('编辑后的表单数据:', { ...assetForm });
    
    dialogVisible.value = true;
  } catch (error) {
    console.error('获取资产详情失败:', error);
    ElMessage.error('获取资产详情失败');
  }
};

// 处理计提折旧
const handleDepreciation = (row) => {
  ElMessageBox.confirm('确认要为该资产计提当月折旧吗？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await api.post(`/finance/assets/${row.id}/depreciation`);
      ElMessage.success('折旧计提成功');
      loadAssets();
    } catch (error) {
      console.error('计提折旧失败:', error);
      ElMessage.error('计提折旧失败');
    }
  }).catch(() => {});
};

// 处理资产调拨
const handleTransfer = (row) => {
  // 填充调拨表单数据
  transferForm.assetId = row.id;
  transferForm.assetCode = row.assetCode;
  transferForm.assetName = row.assetName;
  transferForm.originalDepartmentId = row.department_id;
  transferForm.originalDepartment = row.department_name;
  transferForm.originalResponsible = row.responsible;
  transferForm.originalLocation = row.location;
  transferForm.newDepartment = '';
  transferForm.newResponsible = '';
  transferForm.newLocation = '';
  transferForm.transferDate = formatDate(new Date());
  transferForm.transferReason = '';
  transferForm.notes = '';
  
  // 显示调拨对话框
  transferDialogVisible.value = true;
};

// 提交资产调拨
const submitTransfer = async () => {
  if (!transferFormRef.value) return;
  
  await transferFormRef.value.validate(async (valid) => {
    if (valid) {
      transferLoading.value = true;
      try {
        await api.post(`/finance/assets/${transferForm.assetId}/transfer`, transferForm);
        ElMessage.success('资产调拨成功');
        transferDialogVisible.value = false;
        loadAssets(); // 重新加载资产列表
      } catch (error) {
        console.error('资产调拨失败:', error);
        ElMessage.error('资产调拨失败');
      } finally {
        transferLoading.value = false;
      }
    }
  });
};

// 保存资产
const saveAsset = async () => {
  if (!assetFormRef.value) return;
  if(parseFloat(assetForm.originalValue) <= 0){
    ElMessage.error('资产原价值必须大于0');
    return;
  }
  await assetFormRef.value.validate(async (valid) => {
    if (valid) {
      saveLoading.value = true;
      try {
        // 如果是新增，设置初始净值等于原值
        if (!assetForm.id) {
          assetForm.netValue = assetForm.originalValue;
        }
        
        // 准备提交的数据
        const data = { ...assetForm };
        
        if (assetForm.id) {
          // 更新
          await api.put(`/finance/assets/${assetForm.id}`, data);
          ElMessage.success('更新成功');
        } else {
          // 新增
          await api.post(`/finance/assets`, data);
          ElMessage.success('添加成功');
        }
        dialogVisible.value = false;
        loadAssets();
      } catch (error) {
        console.error('保存资产失败:', error);
        ElMessage.error('保存资产失败');
      } finally {
        saveLoading.value = false;
      }
    }
  });
};

// 重置资产表单
const resetAssetForm = () => {
  assetForm.id = null;
  assetForm.assetCode = '';
  assetForm.assetName = '';
  assetForm.categoryId = null;
  assetForm.purchaseDate = formatDate(new Date());
  assetForm.originalValue = 0;
  assetForm.netValue = 0;
  assetForm.usefulLife = 5;
  assetForm.salvageRate = 5.0;
  assetForm.depreciationMethod = 'straight_line';
  assetForm.location = '';
  assetForm.department_id = null;
  assetForm.department_name = '';
  assetForm.responsible = '';
  assetForm.status = 'in_use';
  assetForm.notes = '';
  
  // 清除校验
  if (assetFormRef.value) {
    assetFormRef.value.resetFields();
  }
};

// 删除资产
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确认要删除资产"${row.assetName}"吗？删除后将无法恢复。`,
    '删除确认',
    {
      confirmButtonText: '确认删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await api.delete(`/finance/assets/${row.id}`);
      ElMessage.success('删除成功');
      loadAssets();
    } catch (error) {
      console.error('删除资产失败:', error);
      ElMessage.error('删除资产失败');
    }
  }).catch(() => {});
};

// 查看资产详情
const viewDetail = async (row) => {
  currentAssetId.value = row.id;
  loadAssetDetail();
};

// 加载资产详情
const loadAssetDetail = async () => {
  const id = currentAssetId.value;
  if (!id) {
    ElMessage.error('缺少资产ID');
    return;
  }

  detailLoading.value = true;
  try {
    const response = await api.get(`/finance/assets/${id}/detail`);
    if (response.data && response.data.success) {
      currentAsset.value = response.data.data;
      detailDialogVisible.value = true;
    } else {
      ElMessage.error(response.data?.message || '加载详情失败');
    }
  } catch (error) {
    console.error('加载详情失败:', error);
    ElMessage.error('加载详情失败');
  } finally {
    detailLoading.value = false;
  }
};

// 关闭详情弹窗
const handleDetailClose = () => {
  detailDialogVisible.value = false;
  currentAsset.value = {};
};

// 导出资产详情
const exportDetail = async () => {
  try {
    const response = await api.get(`/finance/assets/${currentAsset.value.id}/export`, {
      responseType: 'blob'
    });
    
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `固定资产详情_${currentAsset.value.assetCode}_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xlsx`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('导出详情成功');
  } catch (error) {
    console.error('导出详情失败:', error);
    ElMessage.error('导出详情失败');
  }
};

// 导出资产列表
const handleExport = async () => {
  try {
    exporting.value = true;
    
    const params = {
      page: currentPage.value,
      limit: pageSize.value,
      assetCode: searchForm.assetCode,
      assetName: searchForm.assetName,
      categoryId: searchForm.categoryId,
      status: searchForm.status,
      export: true
    };
    
    const response = await api.get('/finance/assets_export', { 
      params,
      responseType: 'blob',
      timeout: 30000
    });
    
    if (!response.data || response.data.size === 0) {
      ElMessage.warning('导出数据为空');
      return;
    }
    
    let fileName = `固定资产导出_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}_${new Date().toLocaleTimeString('zh-CN').replace(/:/g, '-')}.xlsx`;
    
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('导出成功');
  } catch (error) {
    console.error('导出失败:', error);
    let errorMessage = '导出失败';
    
    if (error.response?.status === 404) {
      errorMessage = '导出接口不存在，请联系管理员';
    } else if (error.response?.status === 500) {
      errorMessage = '服务器内部错误，请稍后重试';
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = '导出超时，请缩小查询范围后重试';
    }
    
    ElMessage.error(errorMessage);
  } finally {
    exporting.value = false;
  }
};

// 分页相关方法
const handleSizeChange = (size) => {
  pageSize.value = size;
  loadAssets();
};

const handleCurrentChange = (page) => {
  currentPage.value = page;
  loadAssets();
};

// 打印资产列表
const handlePrintList = () => {
  // 设置打印数据
  printList.value = assetList.value;
  
  // 等待DOM更新后打印
  setTimeout(() => {
    const printContent = document.getElementById('printListContent');
    if (printContent) {
      // 创建打印窗口
      const printWindow = window.open('', '_blank');
      
      // 获取打印内容的HTML
      const printHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>固定资产列表</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 20px;
              font-size: 12px;
            }
            .print-header {
              text-align: center;
              margin-bottom: 20px;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
            }
            .print-header h2 {
              margin: 0;
              font-size: 18px;
            }
            .print-info {
              display: flex;
              justify-content: space-between;
              margin-top: 10px;
              font-size: 11px;
              color: #666;
            }
            .print-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            .print-table th,
            .print-table td {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: left;
            }
            .print-table th {
              background-color: #f5f5f5;
              font-weight: bold;
              text-align: center;
            }
            .print-table td {
              text-align: center;
            }
            .print-summary {
              border-top: 1px solid #ddd;
              padding-top: 10px;
            }
            .print-summary p {
              margin: 5px 0;
              font-weight: bold;
            }
            @media print {
              body {
                margin: 10px;
              }
              .print-table {
                page-break-inside: auto;
              }
              .print-table tr {
                page-break-inside: avoid;
                page-break-after: auto;
              }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
        </html>
      `;
      
      printWindow.document.write(printHTML);
      printWindow.document.close();
      
      // 等待内容加载完成后打印
      printWindow.onload = function() {
        printWindow.print();
        printWindow.close();
      };
    } else {
      ElMessage.error('打印内容未找到');
    }
  }, 100);
};

// 打印单个资产
const handlePrintAsset = async (row) => {
  try {
    const response = await api.get(`/finance/assets/${row.id}/detail`);
    if (response.data && response.data.success) {
      printAsset.value = response.data.data;
      
      // 等待DOM更新后打印
      setTimeout(() => {
        const printContent = document.getElementById('printAssetContent');
        if (printContent) {
          // 创建打印窗口
          const printWindow = window.open('', '_blank');
          
          // 获取打印内容的HTML
          const printHTML = `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <title>固定资产详情</title>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  margin: 20px;
                  font-size: 12px;
                }
                .print-header {
                  text-align: center;
                  margin-bottom: 20px;
                  border-bottom: 2px solid #333;
                  padding-bottom: 10px;
                }
                .print-header h2 {
                  margin: 0;
                  font-size: 18px;
                }
                .print-info {
                  display: flex;
                  justify-content: space-between;
                  margin-top: 10px;
                  font-size: 11px;
                  color: #666;
                }
                .asset-info {
                  margin-bottom: 20px;
                }
                .info-group {
                  margin-bottom: 20px;
                }
                .info-group h3 {
                  font-size: 14px;
                  border-bottom: 1px solid #ddd;
                  padding-bottom: 5px;
                  margin-bottom: 10px;
                }
                .info-row {
                  display: flex;
                  margin-bottom: 5px;
                }
                .info-row .label {
                  width: 120px;
                  font-weight: bold;
                  flex-shrink: 0;
                }
                .info-row .value {
                  flex: 1;
                }
                .print-transfer-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-top: 10px;
                }
                .print-transfer-table th,
                .print-transfer-table td {
                  border: 1px solid #ddd;
                  padding: 8px;
                  text-align: left;
                  font-size: 11px;
                }
                .print-transfer-table th {
                  background-color: #f5f5f5;
                  font-weight: bold;
                  text-align: center;
                }
                @media print {
                  body {
                    margin: 10px;
                  }
                  .info-group {
                    page-break-inside: avoid;
                  }
                }
              </style>
            </head>
            <body>
              ${printContent.innerHTML}
            </body>
            </html>
          `;
          
          printWindow.document.write(printHTML);
          printWindow.document.close();
          
          // 等待内容加载完成后打印
          printWindow.onload = function() {
            printWindow.print();
            printWindow.close();
          };
        } else {
          ElMessage.error('打印内容未找到');
        }
      }, 100);
    } else {
      ElMessage.error(response.data?.message || '获取资产详情失败');
    }
  } catch (error) {
    console.error('打印资产详情失败:', error);
    ElMessage.error('打印资产详情失败');
  }
};

// 计算百分比
const calculatePercentage = (count) => {
  if (!assetStats.total || assetStats.total === 0) return 0;
  return ((count / assetStats.total) * 100).toFixed(1);
}

// 计算折旧率
const depreciationRate = computed(() => {
  if (!assetStats.totalValue || assetStats.totalValue === 0) return 0;
  const totalDepreciation = (assetStats.totalValue - (assetStats.totalNetValue || 0)) || 0;
  const rate = (totalDepreciation / assetStats.totalValue) * 100;
  return rate.toFixed(1);
})

// 获取状态图标
const getStatusIcon = (status) => {
  const iconMap = {
    in_use: CircleCheck,
    idle: Clock,
    under_repair: Tools,
    disposed: Delete
  };
  return iconMap[status] || CircleCheck;
}

// 获取折旧进度条颜色
const getDepreciationColor = (row) => {
  if (!row.useful_life || row.useful_life === 0) return '#909399';
  const percentage = (row.months_diff / row.useful_life) * 100;
  if (percentage >= 90) return '#f56c6c';
  if (percentage >= 70) return '#e6a23c';
  if (percentage >= 50) return '#409eff';
  return '#67c23a';
}

// 打开导入对话框
const handleImport = () => {
  importDialogVisible.value = true;
  importPreview.value = [];
  if (uploadRef.value) {
    uploadRef.value.clearFiles();
  }
};

// 处理文件选择
const handleFileChange = async (file) => {
  const fileName = file.name;
  const fileExt = fileName.split('.').pop().toLowerCase();
  
  if (!['xlsx', 'xls'].includes(fileExt)) {
    ElMessage.error('只支持 Excel 文件格式（.xlsx, .xls）');
    return false;
  }
  
  try {
    importing.value = true;
    
    // 获取原始文件对象
    const rawFile = file.raw || file;
    
    // 检查文件是否有 arrayBuffer 方法，如果没有则使用 FileReader
    let arrayBuffer;
    if (typeof rawFile.arrayBuffer === 'function') {
      arrayBuffer = await rawFile.arrayBuffer();
    } else {
      // 使用 FileReader 作为后备方案
      arrayBuffer = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('文件读取失败'));
        reader.readAsArrayBuffer(rawFile);
      });
    }
    
    // 使用 XLSX 库读取文件
    const XLSX = await import('xlsx');
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    
    // 获取第一个工作表
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // 转换为 JSON 数据
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (jsonData.length < 2) {
      ElMessage.error('Excel 文件内容为空或格式不正确');
      return false;
    }
    
    // 解析表头和数据
    const headers = jsonData[0];
    const rows = jsonData.slice(1);
    
    // 验证必填的表头
    const requiredHeaders = ['资产编号', '资产名称', '购入日期', '原值'];
    const missingHeaders = requiredHeaders.filter(header => !headers.includes(header));
    
    if (missingHeaders.length > 0) {
      ElMessage.error(`Excel 文件缺少必填列：${missingHeaders.join(', ')}`);
      return false;
    }
    
    // 转换数据格式
    const parsedData = rows.map((row, index) => {
      const rowData = {};
      headers.forEach((header, cellIndex) => {
        rowData[header] = row[cellIndex];
      });
      
      // 转换为后端需要的字段格式
      return {
        assetCode: rowData['资产编号'] || '',
        assetName: rowData['资产名称'] || '',
        categoryName: rowData['类别名称'] || '',
        originalValue: parseFloat(rowData['原值']) || 0,
        purchaseDate: formatDateValue(rowData['购入日期']),
        usefulLife: parseInt(rowData['预计使用年限']) || 5,
        salvageRate: parseFloat(rowData['残值率']) || 5,
        depreciationMethod: mapDepreciationMethod(rowData['折旧方法']) || 'straight_line',
        location: rowData['存放地点'] || '',
        responsible: rowData['责任人'] || '',
        status: mapStatus(rowData['状态']) || 'in_use',
        notes: rowData['备注'] || '',
        // 用于显示原始数据
        _row: index + 2, // Excel 行号（从2开始，因为第1行是表头）
        _original: rowData
      };
    }).filter(item => item.assetCode && item.assetName); // 过滤掉空行
    
    if (parsedData.length === 0) {
      ElMessage.error('Excel 文件中没有有效的数据行');
      return false;
    }
    
    importPreview.value = parsedData;
    ElMessage.success(`成功解析 ${parsedData.length} 条固定资产数据`);
    
    return false; // 阻止默认上传行为
  } catch (error) {
    console.error('解析 Excel 文件失败:', error);
    ElMessage.error('解析 Excel 文件失败：' + error.message);
    return false;
  } finally {
    importing.value = false;
  }
};

// 格式化日期值
const formatDateValue = (dateValue) => {
  if (!dateValue) return '';
  
  // 如果是数字（Excel 日期序列号）
  if (typeof dateValue === 'number') {
    const date = new Date((dateValue - 25569) * 86400 * 1000);
    return date.toISOString().slice(0, 10);
  }
  
  // 如果是字符串，尝试解析
  if (typeof dateValue === 'string') {
    // 尝试多种日期格式
    const date = new Date(dateValue);
    if (!isNaN(date.getTime())) {
      return date.toISOString().slice(0, 10);
    }
    
    // 尝试中文格式
    const chineseDateRegex = /(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})/;
    const match = dateValue.match(chineseDateRegex);
    if (match) {
      const [_, year, month, day] = match;
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
  }
  
  return dateValue.toString();
};

// 映射折旧方法
const mapDepreciationMethod = (method) => {
  if (!method) return 'straight_line';
  
  const methodMap = {
    '直线法': 'straight_line',
    '双倍余额递减法': 'double_declining',
    '年数总和法': 'sum_of_years',
    '工作量法': 'units_of_production',
    '不计提': 'no_depreciation'
  };
  
  return methodMap[method] || 'straight_line';
};

// 映射状态
const mapStatus = (status) => {
  if (!status) return 'in_use';
  
  const statusMap = {
    '在用': 'in_use',
    '闲置': 'idle',
    '维修': 'under_repair',
    '报废': 'disposed',
    '已处置': 'sold'
  };
  
  return statusMap[status] || 'in_use';
};

// 上传前验证
const beforeUpload = (file) => {
  const fileName = file.name;
  const fileExt = fileName.split('.').pop().toLowerCase();
  const isExcel = ['xlsx', 'xls'].includes(fileExt);
  const isLt10M = file.size / 1024 / 1024 < 10;
  
  if (!isExcel) {
    ElMessage.error('只能上传 Excel 文件！');
    return false;
  }
  
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB！');
    return false;
  }
  
  return false; // 阻止自动上传，由 handleFileChange 处理
};

// 下载导入模板
const downloadTemplate = async () => {
  try {
    ElMessage.info('正在生成导入模板...');
    
    // 获取资产类别数据，用于提供下拉选项
    let categoryOptionsList = [];
    try {
      const response = await api.get(`/finance/assets/categories`);
      if (response.data && Array.isArray(response.data.data)) {
        categoryOptionsList = response.data.data.map(item => item.name);
      } else if (Array.isArray(response.data)) {
        categoryOptionsList = response.data.map(item => item.name);
      }
    } catch (error) {
      console.warn('获取资产类别失败，使用默认类别');
      categoryOptionsList = ['电子设备', '办公家具', '机器设备', '运输设备', '房屋建筑'];
    }
    
    // 创建模板数据
    const templateData = [
      {
        '资产编号': 'A001',
        '资产名称': '笔记本电脑示例',
        '类别名称': categoryOptionsList[0] || '电子设备',
        '原值': 5000,
        '购入日期': '2023-01-15',
        '预计使用年限': 5,
        '残值率': 5,
        '折旧方法': '直线法',
        '存放地点': '办公室A区',
        '责任人': '张三',
        '状态': '在用',
        '备注': '示例数据，请根据实际情况修改'
      },
      {
        '资产编号': 'A002',
        '资产名称': '办公桌示例',
        '类别名称': categoryOptionsList[1] || '办公家具',
        '原值': 1200,
        '购入日期': '2023-02-20',
        '预计使用年限': 10,
        '残值率': 5,
        '折旧方法': '直线法',
        '存放地点': '办公室B区',
        '责任人': '李四',
        '状态': '在用',
        '备注': '示例数据，请根据实际情况修改'
      }
    ];
    
    // 动态导入 XLSX 库
    const XLSX = await import('xlsx');
    
    // 创建工作簿和工作表
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '固定资产导入模板');
    
    // 添加说明工作表
    const instructionData = [
      { '字段说明': '固定资产导入模板使用说明', '要求': '', '示例': '' },
      { '字段说明': '', '要求': '', '示例': '' },
      { '字段说明': '必填字段', '要求': '不能为空', '示例': '' },
      { '字段说明': '资产编号', '要求': '唯一，不能重复', '示例': 'A001' },
      { '字段说明': '资产名称', '要求': '描述性名称', '示例': '笔记本电脑' },
      { '字段说明': '购入日期', '要求': 'YYYY-MM-DD格式', '示例': '2023-01-15' },
      { '字段说明': '原值', '要求': '数字类型', '示例': '5000' },
      { '字段说明': '', '要求': '', '示例': '' },
      { '字段说明': '可选字段', '要求': '可以为空', '示例': '' },
      { '字段说明': '类别名称', '要求': `可选：${categoryOptionsList.join('、')}`, '示例': '电子设备' },
      { '字段说明': '预计使用年限', '要求': '数字，单位年', '示例': '5' },
      { '字段说明': '残值率', '要求': '数字，百分比', '示例': '5' },
      { '字段说明': '折旧方法', '要求': '可选：直线法、双倍余额递减法、年数总和法、工作量法', '示例': '直线法' },
      { '字段说明': '存放地点', '要求': '具体位置', '示例': '办公室A区' },
      { '字段说明': '责任人', '要求': '姓名', '示例': '张三' },
      { '字段说明': '状态', '要求': '可选：在用、闲置、维修、报废', '示例': '在用' },
      { '字段说明': '备注', '要求': '说明信息', '示例': '办公用' }
    ];
    
    const instructionSheet = XLSX.utils.json_to_sheet(instructionData);
    XLSX.utils.book_append_sheet(workbook, instructionSheet, '导入说明');
    
    // 设置列宽（让表格更美观）
    const wscols = [
      { wch: 20 }, // 资产编号
      { wch: 25 }, // 资产名称
      { wch: 15 }, // 类别名称
      { wch: 12 }, // 原值
      { wch: 15 }, // 购入日期
      { wch: 15 }, // 预计使用年限
      { wch: 10 }, // 残值率
      { wch: 20 }, // 折旧方法
      { wch: 15 }, // 存放地点
      { wch: 12 }, // 责任人
      { wch: 10 }, // 状态
      { wch: 30 }  // 备注
    ];
    worksheet['!cols'] = wscols;
    
    // 设置说明工作表的列宽
    const instructionCols = [
      { wch: 15 }, // 字段说明
      { wch: 40 }, // 要求
      { wch: 20 }  // 示例
    ];
    instructionSheet['!cols'] = instructionCols;
    
    // 生成带时间戳的文件名
    const timestamp = new Date().toISOString().slice(0, 10);
    const fileName = `固定资产导入模板_${timestamp}.xlsx`;
    
    // 下载文件
    XLSX.writeFile(workbook, fileName);
    
    ElMessage.success('模板下载成功！');
    
    // 显示使用提示
    ElMessage({
      message: '模板已下载，请查看"固定资产导入模板"和"导入说明"工作表',
      type: 'info',
      duration: 5000
    });
    
  } catch (error) {
    console.error('下载模板失败:', error);
    ElMessage.error('下载模板失败：' + error.message);
  }
};

// 取消导入
const cancelImport = () => {
  importDialogVisible.value = false;
  importPreview.value = [];
  importResult.success = 0;
  importResult.failed = 0;
  importResult.errors = [];
};

// 确认导入
const confirmImport = async () => {
  if (importPreview.value.length === 0) {
    ElMessage.warning('没有可导入的数据');
    return;
  }
  
  importing.value = true;
  
  try {
    // 准备导入数据，移除辅助字段
    const importData = importPreview.value.map(item => {
      const { _row, _original, ...assetData } = item;
      return assetData;
    });
    
    const response = await api.post('/finance/assets/import', {
      assets: importData
    });
    
    if (response.data.success) {
      importResult.success = response.data.data.success;
      importResult.failed = response.data.data.failed;
      importResult.errors = response.data.data.errors;
      
      importResultDialogVisible.value = true;
      importDialogVisible.value = false;
      
      if (importResult.success > 0) {
        ElMessage.success(`成功导入 ${importResult.success} 条资产数据`);
        // 刷新资产列表
        loadAssets();
      }
      
      if (importResult.failed > 0) {
        ElMessage.warning(`${importResult.failed} 条数据导入失败，请查看详细信息`);
      }
    } else {
      ElMessage.error(response.data.message || '导入失败');
    }
  } catch (error) {
    console.error('导入失败:', error);
    ElMessage.error('导入失败：' + (error.response?.data?.message || error.message));
  } finally {
    importing.value = false;
  }
};

// 页面加载时执行
onMounted(() => {
  loadAssets();
  loadCategoryOptions();
  loadDepartmentOptions();
});
</script>

<style scoped>
/* 主容器样式 */
.assets-container {
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

/* 页面头部样式 */
.page-header {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px 32px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.header-left {
  flex: 1;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.title-icon {
  font-size: 28px;
  color: #667eea;
}

.header-title h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
  background: linear-gradient(45deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header-subtitle {
  font-size: 14px;
  color: #7f8c8d;
  margin-left: 40px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  border-radius: 8px;
  padding: 10px 20px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 搜索卡片样式 */
.search-card {
  margin-bottom: 24px;
  border-radius: 12px;
  border: none;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.search-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-icon {
  color: #667eea;
  font-size: 18px;
}

.search-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.search-form {
  padding: 8px 0;
}

.search-input .el-input__wrapper {
  border-radius: 8px;
}

.search-select {
  width: 100%;
}

.search-select .el-select__wrapper {
  border-radius: 8px;
}

.search-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-start;
}

.search-actions-item {
  margin-bottom: 0 !important;
  margin-left: 0 !important;
}

.search-btn {
  background: linear-gradient(45deg, #667eea, #764ba2);
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  margin-right: 12px;
}

.reset-btn {
  border-color: #667eea;
  color: #667eea;
  padding: 10px 24px;
  border-radius: 8px;
}

/* 统计概览样式 - 一行显示 */
.statistics-section {
  margin-bottom: 24px;
}

.stat-cards-row {
  display: flex;
  gap: 16px;
  width: 100%;
  overflow-x: auto; /* 横向滚动支持 */
  padding: 8px 0;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  flex: 1;
  min-width: 0; /* 确保flex项目可以收缩 */
  height: 120px; /* 固定高度确保完整显示 */
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(45deg, #667eea, #764ba2);
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.stat-card.total::before { background: #667eea; }
.stat-card.value::before { background: #52c41a; }
.stat-card.in-use::before { background: #1890ff; }
.stat-card.idle::before { background: #faad14; }
.stat-card.repair::before { background: #fa8c16; }
.stat-card.depreciation::before { background: #722ed1; }

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
  flex-shrink: 0;
}

.total .stat-icon { background: linear-gradient(45deg, #667eea, #764ba2); }
.value .stat-icon { background: linear-gradient(45deg, #52c41a, #95de64); }
.in-use .stat-icon { background: linear-gradient(45deg, #1890ff, #69c0ff); }
.idle .stat-icon { background: linear-gradient(45deg, #faad14, #ffd666); }
.repair .stat-icon { background: linear-gradient(45deg, #fa8c16, #ffa940); }
.depreciation .stat-icon { background: linear-gradient(45deg, #722ed1, #b37feb); }

.stat-content {
  flex: 1;
  min-width: 0; /* 防止内容溢出 */
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-label {
  font-size: 13px;
  color: #7f8c8d;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #52c41a;
  font-weight: 500;
}

.stat-percentage {
  font-size: 12px;
  color: #95a5a6;
  font-weight: 500;
}

/* 数据表格样式 */
.data-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.table-icon {
  color: #667eea;
  font-size: 18px;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.record-count {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  border: none;
}

.assets-table {
  border-radius: 8px;
  overflow: hidden;
}

.asset-link {
  font-weight: 500;
}

.money-value {
  font-weight: 600;
  color: #52c41a;
  font-size: 13px;
}

.money-value.net-value {
  color: #1890ff;
}

.depreciation-amount {
  font-weight: 500;
  color: #e6a23c;
  font-size: 12px;
}

.total-depreciation {
  font-weight: 500;
  color: #f56c6c;
  font-size: 12px;
}

.depreciation-text {
  font-size: 12px;
  color: #7f8c8d;
  margin-top: 4px;
  text-align: center;
}

.responsible-info {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
}

.status-tag {
  display: flex;
  align-items: center;
  gap: 4px;
}

.action-buttons {
  display: flex;
  gap: 6px;
  justify-content: center;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  border-radius: 6px;
  transition: all 0.3s ease;
  min-width: 60px;
}

.action-buttons .el-button:hover {
  transform: scale(1.05);
}

/* 分页样式 */
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  padding: 20px;
}

/* 对话框样式 */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.asset-detail-dialog .detail-content {
  max-height: 70vh;
  overflow-y: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.transfer-stats .stat-item {
  font-size: 14px;
  color: #606266;
}

.info-card, .transfer-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

/* 响应式设计 - 一行显示适配 */
@media (max-width: 1920px) {
  .stat-card {
    padding: 18px;
  }
  
  .stat-value {
    font-size: 18px;
  }
  
  .stat-label {
    font-size: 12px;
  }
}

@media (max-width: 1600px) {
  .stat-card {
    padding: 16px;
  }
  
  .stat-value {
    font-size: 16px;
  }
  
  .stat-icon {
    width: 45px;
    height: 45px;
    font-size: 22px;
  }
}

@media (max-width: 1200px) {
  .stat-cards-row {
    gap: 12px;
  }
  
  .stat-card {
    padding: 14px;
    height: 100px;
  }
  
  .stat-icon {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }
  
  .stat-value {
    font-size: 16px;
  }
}

@media (max-width: 768px) {
  .assets-container {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 20px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .stat-cards-row {
    flex-direction: column;
    gap: 12px;
  }
  
  .stat-card {
    height: 90px;
    padding: 16px;
  }
  
  .stat-icon {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }
  
  .stat-value {
    font-size: 16px;
  }
  
  .action-buttons .el-button {
    min-width: 50px;
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .stat-card {
    height: 80px;
    padding: 12px;
  }
  
  .stat-icon {
    width: 35px;
    height: 35px;
    font-size: 18px;
  }
  
  .stat-value {
    font-size: 14px;
  }
  
  .stat-label {
    font-size: 11px;
  }
  
  .search-form .el-col {
    margin-bottom: 12px;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }
  
  .action-buttons .el-button {
    width: 100%;
  }
}

/* 防止卡片内容溢出 */
.stat-card,
.stat-content,
.stat-value,
.stat-label {
  box-sizing: border-box;
}

/* 确保表格不会破坏布局 */
.assets-table .el-table__body-wrapper {
  overflow-x: auto;
}

/* 滚动条样式优化 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 打印相关样式 */
@media print {
  .no-print {
    display: none !important;
  }
  
  .print-header {
    text-align: center;
    margin-bottom: 20px;
    border-bottom: 2px solid #333;
    padding-bottom: 10px;
  }
  
  .print-header h2 {
    margin: 0;
    font-size: 18px;
    color: #000;
  }
  
  .print-info {
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
    font-size: 11px;
    color: #666;
  }
  
  .print-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 20px;
    page-break-inside: auto;
  }
  
  .print-table th,
  .print-table td {
    border: 1px solid #ddd;
    padding: 8px;
    text-align: left;
    font-size: 11px;
  }
  
  .print-table th {
    background-color: #f5f5f5 !important;
    font-weight: bold;
    text-align: center;
  }
  
  .print-table td {
    text-align: center;
  }
  
  .print-table tr {
    page-break-inside: avoid;
    page-break-after: auto;
  }
  
  .print-summary {
    border-top: 1px solid #ddd;
    padding-top: 10px;
    margin-top: 20px;
  }
  
  .print-summary p {
    margin: 5px 0;
    font-weight: bold;
  }
  
  .asset-info {
    margin-bottom: 20px;
  }
  
  .info-group {
    margin-bottom: 20px;
    page-break-inside: avoid;
  }
  
  .info-group h3 {
    font-size: 14px;
    border-bottom: 1px solid #ddd;
    padding-bottom: 5px;
    margin-bottom: 10px;
  }
  
  .info-row {
    display: flex;
    margin-bottom: 5px;
  }
  
  .info-row .label {
    width: 120px;
    font-weight: bold;
    flex-shrink: 0;
  }
  
  .info-row .value {
    flex: 1;
  }
  
  .print-transfer-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 10px;
    page-break-inside: auto;
  }
  
  .print-transfer-table th,
  .print-transfer-table td {
    border: 1px solid #ddd;
    padding: 8px;
    text-align: left;
    font-size: 11px;
  }
  
  .print-transfer-table th {
    background-color: #f5f5f5 !important;
    font-weight: bold;
    text-align: center;
  }
}

/* 隐藏的打印内容 */
#printContent {
  display: none;
}
</style> 