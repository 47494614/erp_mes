<template>
  <div class="recruitment-management">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>招聘管理</span>
          <div>
            <el-button v-if="hasPermission('hr:recruitment:add')" type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>发布职位
            </el-button>
            <!-- <el-button type="success" @click="handleAddResume">
              <el-icon><Plus /></el-icon>添加简历
            </el-button>
            <el-button type="success" @click="handleBatchImport">
              <el-icon><Upload /></el-icon>批量导入简历
            </el-button>
            <el-button type="info" @click="handleDownloadTemplate">
              <el-icon><Download /></el-icon>下载模板
            </el-button> -->
            <el-button  type="warning" @click="handleExport">
              <el-icon><Download /></el-icon>导出报表
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选 -->
      <div class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="职位名称">
            <el-input v-model="searchForm.position" placeholder="请输入职位名称" clearable />
          </el-form-item>
          <el-form-item label="部门">
            
            <el-tree-select style="width: 120px;"
                    v-model="searchForm.departmentId"
                    :data="departmentTree"
                    :props="defaultProps"
                    check-strictly
                    node-key="id"
                    placeholder="请选择部门"
                  />
          </el-form-item>
          <el-form-item label="招聘状态">
            <el-select style="width: 120px;" v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="招聘中" value="recruiting" />
              <el-option label="已暂停" value="paused" />
              <el-option label="已结束" value="ended" />
            </el-select>
          </el-form-item>
          <el-form-item label="发布日期">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-row">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalPositions }}</div>
              <div class="stat-label">招聘职位</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalResumes }}</div>
              <div class="stat-label">收到简历</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.interviewingCount }}</div>
              <div class="stat-label">面试中</div>
            </div>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.hiredCount }}</div>
              <div class="stat-label">已录用</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 数据表格 -->
      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="position" label="职位名称" width="150" />
        <el-table-column prop="departmentName" label="部门" width="120" />
        <el-table-column prop="headcount" label="招聘人数" width="100" />
        <el-table-column prop="resumesCount" label="收到简历" width="100" />
        <el-table-column prop="interviewingCount" label="面试中" width="100" />
        <el-table-column prop="hiredCount" label="已录用" width="100" />
        <el-table-column prop="salaryRange" label="薪资范围" width="150" />
        <el-table-column prop="created_at" label="发布日期" width="160" >
          <template #default="{ row }">
            {{ formatDateTime(row.created_at)  }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="hasPermission('hr:recruitment:edit')" type="warning" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" size="small" @click="handleResumes(row)">简历</el-button>
            <el-dropdown @command="(command) => handleMoreAction(command, row)">
              <el-button type="info" size="small">
                更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="pause" v-if="hasPermission('hr:recruitment:edit')&& row.status === 'recruiting'">暂停招聘</el-dropdown-item>
                  <el-dropdown-item command="resume" v-if="hasPermission('hr:recruitment:edit')&&row.status === 'paused'">恢复招聘</el-dropdown-item>
                  <el-dropdown-item command="end" v-if="hasPermission('hr:recruitment:edit')&&row.status !== 'ended'">结束招聘</el-dropdown-item>
                  <el-dropdown-item command="copy" v-if="hasPermission('hr:recruitment:edit')" >复制职位</el-dropdown-item>
                  <el-dropdown-item command="delete" v-if="hasPermission('hr:recruitment:delete')" divided>删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="职位名称" prop="position">
              <el-input v-model="form.position" placeholder="请输入职位名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门" prop="departmentId">
              
              <el-tree-select style="width: 120px;"
                    v-model="form.departmentId"
                    :data="departmentTree"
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
            <el-form-item label="招聘人数" prop="headcount">
              <el-input-number v-model="form.headcount" :min="1" placeholder="请输入招聘人数" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="工作地点" prop="location">
              <el-input v-model="form.location" placeholder="请输入工作地点" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最低薪资" prop="minSalary">
              <el-input-number v-model="form.minSalary" :min="0" placeholder="最低薪资" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最高薪资" prop="maxSalary">
              <el-input-number v-model="form.maxSalary" :min="0" placeholder="最高薪资" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工作经验" prop="experience">
              <el-select v-model="form.experience" placeholder="请选择工作经验">
                <el-option label="不限" value="0" />
                <el-option label="1-3年" value="1-3" />
                <el-option label="3-5年" value="3-5" />
                <el-option label="5-10年" value="5-10" />
                <el-option label="10年以上" value="10+" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学历要求" prop="education">
              <el-select v-model="form.education" placeholder="请选择学历要求">
                <el-option label="不限" value="" />
                <el-option label="大专" value="college" />
                <el-option label="本科" value="bachelor" />
                <el-option label="硕士" value="master" />
                <el-option label="博士" value="doctor" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="职位描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入职位描述" />
        </el-form-item>
        <el-form-item label="任职要求" prop="requirements">
          <el-input v-model="form.requirements" type="textarea" :rows="4" placeholder="请输入任职要求" />
        </el-form-item>
        <el-form-item label="福利待遇" prop="benefits">
          <el-input v-model="form.benefits" type="textarea" :rows="3" placeholder="请输入福利待遇" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 简历管理对话框 -->
    <el-dialog
      v-model="resumesDialogVisible"
      title="简历管理"
      width="1200px"
    >
      <div v-if="currentPosition" class="resumes-content">
        <div class="position-info">
          <h3>{{ currentPosition.position }} - {{ currentPosition.departmentName }}</h3>
          <p>招聘人数：{{ currentPosition.headcount }}人 | 已收到：{{ currentPosition.resumesCount }}份简历</p>
          <div style="margin-top: 10px;">
            <el-button type="primary" size="small" @click="handleAddResumeForPosition(currentPosition)">
              <el-icon><Plus /></el-icon>添加简历
            </el-button>
          </div>
        </div>
        
        <el-table :data="resumesData" border stripe>
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="phone" label="手机号" width="120" />
          <el-table-column prop="email" label="邮箱" width="180" />
          <el-table-column prop="education" label="学历" width="100" />
          <el-table-column prop="experience" label="工作经验" width="120" />
          <el-table-column prop="applyDate" label="申请日期" width="160" >
            <template #default="{ row }">
              {{ formatDateTime(row.applyDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getResumeStatusType(row.status)">
                {{ getResumeStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="280">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="handleViewResume(row)">查看</el-button>
              <el-button type="warning" size="small" @click="handleEditResume(row)">编辑</el-button>
              <el-button type="success" size="small" @click="handleInterview(row)">面试</el-button>
              <el-button type="danger" size="small" @click="handleReject(row)">拒绝</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="resumesDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加/编辑简历对话框 -->
    <el-dialog
      v-model="resumeDialogVisible"
      :title="resumeDialogTitle"
      width="800px"
      @close="handleResumeDialogClose"
    >
      <el-form
        ref="resumeFormRef"
        :model="resumeForm"
        :rules="resumeRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="resumeForm.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="resumeForm.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="resumeForm.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学历" prop="education">
              <el-select v-model="resumeForm.education" placeholder="请选择学历">
                <el-option label="不限" value="" />
                <el-option label="大专" value="college" />
                <el-option label="本科" value="bachelor" />
                <el-option label="硕士" value="master" />
                <el-option label="博士" value="doctor" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工作经验" prop="experience">
              <el-input v-model="resumeForm.experience" placeholder="请输入工作经验年限" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="申请职位" prop="recruitment_id">
              <el-select v-model="resumeForm.recruitment_id" placeholder="请选择申请职位">
                <el-option
                  v-for="position in tableData"
                  :key="position.id"
                  :label="`${position.position} - ${position.departmentName}`"
                  :value="position.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="教育背景描述" prop="education_background">
          <el-input v-model="resumeForm.education_background" type="textarea" :rows="3" placeholder="请详细描述教育背景，包括毕业院校、专业、主修课程、学术成绩等" />
        </el-form-item>
        <el-form-item label="工作经验详细描述" prop="work_experience_detail">
          <el-input v-model="resumeForm.work_experience_detail" type="textarea" :rows="4" placeholder="请详细描述工作经历，包括公司名称、职位、工作内容、主要成就等" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="申请日期" prop="apply_date">
              <el-date-picker
                v-model="resumeForm.apply_date"
                type="date"
                placeholder="选择申请日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="resumeForm.status" placeholder="请选择状态">
                <el-option label="已申请" value="applied" />
                <el-option label="筛选中" value="reviewing" />
                <el-option label="面试中" value="interviewing" />
                <el-option label="已录用" value="hired" />
                <el-option label="已拒绝" value="rejected" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="面试时间" prop="interview_date">
              <el-date-picker
                v-model="resumeForm.interview_date"
                type="datetime"
                placeholder="选择面试时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="面试地点" prop="interview_location">
              <el-input v-model="resumeForm.interview_location" placeholder="请输入面试地点" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="面试官" prop="interviewer">
              <el-input v-model="resumeForm.interviewer" placeholder="请输入面试官姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="自我评价" prop="self_evaluation">
          <el-input v-model="resumeForm.self_evaluation" type="textarea" :rows="3" placeholder="请输入自我评价，包括个人性格、工作态度、职业规划等" />
        </el-form-item>
        <el-form-item label="技能特长" prop="skills_specialties">
          <el-input v-model="resumeForm.skills_specialties" type="textarea" :rows="3" placeholder="请输入技能特长，包括专业技能、语言能力、证书资质等" />
        </el-form-item>
        <el-form-item label="荣誉证书" prop="honors_certificates">
          <el-input v-model="resumeForm.honors_certificates" type="textarea" :rows="3" placeholder="请输入所获荣誉和证书，包括获奖情况、专业证书等" />
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input v-model="resumeForm.remarks" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="resumeDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleResumeSubmit" :loading="resumeSubmitting">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 简历详情对话框 -->
    <el-dialog
      v-model="resumeDetailVisible"
      title="简历详情"
      width="900px"
      class="resume-detail-dialog"
    >
      <div v-if="currentResume" class="resume-detail-content">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h3 class="section-title">
            <el-icon><UserFilled /></el-icon>
            基本信息
          </h3>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">姓名：</span>
                <span class="value">{{ currentResume.name }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">手机号：</span>
                <span class="value">{{ currentResume.phone }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">邮箱：</span>
                <span class="value">{{ currentResume.email }}</span>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">学历：</span>
                <span class="value">{{ currentResume.education || '未填写' }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">工作经验：</span>
                <span class="value">{{ currentResume.experience || '未填写' }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">申请职位：</span>
                <span class="value">{{ currentResume.position }}</span>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">申请日期：</span>
                <span class="value">{{ currentResume.apply_date }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">当前状态：</span>
                <el-tag :type="getResumeStatusType(currentResume.status)" size="small">
                  {{ getResumeStatusText(currentResume.status) }}
                </el-tag>
              </div>
            </el-col>
          </el-row>
        </div>

        <!-- 教育背景 -->
        <div class="detail-section" v-if="currentResume.education_background">
          <h3 class="section-title">
            <el-icon><Document /></el-icon>
            教育背景
          </h3>
          <div class="content-text">{{ currentResume.education_background }}</div>
        </div>

        <!-- 工作经验 -->
        <div class="detail-section" v-if="currentResume.work_experience_detail">
          <h3 class="section-title">
            <el-icon><Briefcase /></el-icon>
            工作经验详情
          </h3>
          <div class="content-text">{{ currentResume.work_experience_detail }}</div>
        </div>

        <!-- 自我评价 -->
        <div class="detail-section" v-if="currentResume.self_evaluation">
          <h3 class="section-title">
            <el-icon><ChatDotRound /></el-icon>
            自我评价
          </h3>
          <div class="content-text">{{ currentResume.self_evaluation }}</div>
        </div>

        <!-- 技能特长 -->
        <div class="detail-section" v-if="currentResume.skills_specialties">
          <h3 class="section-title">
            <el-icon><Star /></el-icon>
            技能特长
          </h3>
          <div class="content-text">{{ currentResume.skills_specialties }}</div>
        </div>

        <!-- 荣誉证书 -->
        <div class="detail-section" v-if="currentResume.honors_certificates">
          <h3 class="section-title">
            <el-icon><Trophy /></el-icon>
            荣誉证书
          </h3>
          <div class="content-text">{{ currentResume.honors_certificates }}</div>
        </div>

        <!-- 面试信息 -->
        <div class="detail-section" v-if="currentResume.interview_date || currentResume.interview_location || currentResume.interviewer">
          <h3 class="section-title">
            <el-icon><Clock /></el-icon>
            面试信息
          </h3>
          <el-row :gutter="20">
            <el-col :span="8" v-if="currentResume.interview_date">
              <div class="info-item">
                <span class="label">面试时间：</span>
                <span class="value">{{ formatDateTime(currentResume.interview_date) }}</span>
              </div>
            </el-col>
            <el-col :span="8" v-if="currentResume.interview_location">
              <div class="info-item">
                <span class="label">面试地点：</span>
                <span class="value">{{ currentResume.interview_location }}</span>
              </div>
            </el-col>
            <el-col :span="8" v-if="currentResume.interviewer">
              <div class="info-item">
                <span class="label">面试官：</span>
                <span class="value">{{ currentResume.interviewer }}</span>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="10" v-if="currentResume.interview_type">
              <div class="info-item">
                <span class="label">面试类型：</span>
                <span class="value">{{ currentResume.interview_type }}</span>
              </div>
            </el-col>
            <el-col :span="14" v-if="currentResume.interview_notes">
              <div class="info-item">
                <span class="label">面试备注：</span>
                <span class="value">{{ currentResume.interview_notes }}</span>
              </div>
            </el-col>
            
          </el-row>
        </div>

        <!-- 备注 -->
        <div class="detail-section" v-if="currentResume.remarks">
          <h3 class="section-title">
            <el-icon><Edit /></el-icon>
            备注
          </h3>
          <div class="content-text">{{ currentResume.remarks }}</div>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="resumeDetailVisible = false">关闭</el-button>
          <el-button type="warning" @click="handleEditResume(currentResume)">编辑简历</el-button>
          <el-button type="success" @click="handleInterview(currentResume)">安排面试</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 面试安排对话框 -->
    <el-dialog
      v-model="interviewDialogVisible"
      title="安排面试"
      width="600px"
    >
      <div v-if="currentResume" class="interview-form">
        <div class="resume-summary">
          <h4>应聘者信息</h4>
          <p><strong>姓名：</strong>{{ currentResume.name }}</p>
          <p><strong>应聘职位：</strong>{{ currentResume.position }}</p>
        </div>

        <el-form :model="interviewForm" label-width="100px" style="margin-top: 20px;">
          <el-form-item label="面试类型" required>
            <el-select v-model="interviewForm.interview_type" placeholder="请选择面试类型">
              <el-option label="初试" value="初试" />
              <el-option label="复试" value="复试" />
              <el-option label="终试" value="终试" />
              <el-option label="电话面试" value="电话面试" />
              <el-option label="视频面试" value="视频面试" />
            </el-select>
          </el-form-item>

          <el-form-item label="面试时间" required>
            <el-date-picker
              v-model="interviewForm.interview_date"
              type="datetime"
              placeholder="选择面试时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="面试地点" required>
            <el-input v-model="interviewForm.interview_location" placeholder="请输入面试地点" />
          </el-form-item>

          <el-form-item label="面试官" required>
            <el-input v-model="interviewForm.interviewer" placeholder="请输入面试官姓名" />
          </el-form-item>

          <el-form-item label="面试备注">
            <el-input
              v-model="interviewForm.interview_notes"
              type="textarea"
              :rows="3"
              placeholder="请输入面试相关备注，如面试形式、注意事项等"
            />
          </el-form-item>

          <el-form-item label="其他备注">
            <el-input
              v-model="interviewForm.remarks"
              type="textarea"
              :rows="2"
              placeholder="其他需要备注的信息"
            />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="interviewDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitInterview" :loading="resumeSubmitting">
            确定安排
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 招聘职位详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="职位详情"
      width="900px"
      class="position-detail-dialog"
    >
      <div v-if="currentViewPosition" class="position-detail-content">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h3 class="section-title">
            <el-icon><UserFilled /></el-icon>
            基本信息
          </h3>
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="info-item">
                <span class="label">职位名称：</span>
                <span class="value">{{ currentViewPosition.position }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">所属部门：</span>
                <span class="value">{{ currentViewPosition.departmentName }}</span>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">招聘人数：</span>
                <span class="value">{{ currentViewPosition.headcount }}人</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">工作地点：</span>
                <span class="value">{{ currentViewPosition.location }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">薪资范围：</span>
                <span class="value">{{ currentViewPosition.salaryRange }}</span>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">工作经验：</span>
                <span class="value">{{ getExperienceText(currentViewPosition.experience) }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">学历要求：</span>
                <span class="value">{{ getEducationText(currentViewPosition.education) }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">招聘状态：</span>
                <el-tag :type="getStatusType(currentViewPosition.status)" size="small">
                  {{ getStatusText(currentViewPosition.status) }}
                </el-tag>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="info-item">
                <span class="label">发布日期：</span>
                <span class="value">{{ formatDateTime(currentViewPosition.created_at) }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">更新日期：</span>
                <span class="value">{{ formatDateTime(currentViewPosition.updated_at) }}</span>
              </div>
            </el-col>
          </el-row>
        </div>

        <!-- 职位描述 -->
        <div class="detail-section" v-if="currentViewPosition.description">
          <h3 class="section-title">
            <el-icon><Document /></el-icon>
            职位描述
          </h3>
          <div class="content-text">{{ currentViewPosition.description }}</div>
        </div>

        <!-- 任职要求 -->
        <div class="detail-section" v-if="currentViewPosition.requirements">
          <h3 class="section-title">
            <el-icon><CircleCheck /></el-icon>
            任职要求
          </h3>
          <div class="content-text">{{ currentViewPosition.requirements }}</div>
        </div>

        <!-- 福利待遇 -->
        <div class="detail-section" v-if="currentViewPosition.benefits">
          <h3 class="section-title">
            <el-icon><Star /></el-icon>
            福利待遇
          </h3>
          <div class="content-text">{{ currentViewPosition.benefits }}</div>
        </div>

        <!-- 招聘统计 -->
        <div class="detail-section">
          <h3 class="section-title">
            <el-icon><Clock /></el-icon>
            招聘统计
          </h3>
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="stat-item-small">
                <div class="stat-number">{{ currentViewPosition.resumesCount || 0 }}</div>
                <div class="stat-text">收到简历</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="stat-item-small">
                <div class="stat-number">{{ currentViewPosition.interviewingCount || 0 }}</div>
                <div class="stat-text">面试中</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="stat-item-small">
                <div class="stat-number">{{ currentViewPosition.hiredCount || 0 }}</div>
                <div class="stat-text">已录用</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="stat-item-small">
                <div class="stat-number">{{ currentViewPosition.headcount - (currentViewPosition.hiredCount || 0) }}</div>
                <div class="stat-text">剩余名额</div>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewDialogVisible = false">关闭</el-button>
          <el-button type="warning" @click="handleEdit(currentViewPosition)">编辑职位</el-button>
          <el-button type="success" @click="handleResumes(currentViewPosition)">查看简历</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 拒绝申请对话框 -->
    <el-dialog
      v-model="rejectDialogVisible"
      title="拒绝申请"
      width="600px"
    >
      <div v-if="currentResume" class="reject-form">
        <div class="resume-summary">
          <h4>应聘者信息</h4>
          <p><strong>姓名：</strong>{{ currentResume.name }}</p>
          <p><strong>应聘职位：</strong>{{ currentResume.position }}</p>
          <p><strong>申请日期：</strong>{{ currentResume.apply_date }}</p>
        </div>

        <el-form :model="rejectForm" label-width="100px" style="margin-top: 20px;">
          <el-form-item label="拒绝原因" required>
            <el-select v-model="rejectForm.reject_category" placeholder="请选择拒绝原因类型">
              <el-option label="技能不匹配" value="技能不匹配" />
              <el-option label="经验不足" value="经验不足" />
              <el-option label="学历不符" value="学历不符" />
              <el-option label="薪资要求过高" value="薪资要求过高" />
              <el-option label="工作地点不接受" value="工作地点不接受" />
              <el-option label="沟通能力不足" value="沟通能力不足" />
              <el-option label="其他原因" value="其他原因" />
            </el-select>
          </el-form-item>

          <el-form-item label="详细说明" required>
            <el-input
              v-model="rejectForm.reject_reason"
              type="textarea"
              :rows="4"
              placeholder="请详细说明拒绝的具体原因，便于应聘者了解情况"
            />
          </el-form-item>

          <el-form-item label="最终备注">
            <el-input
              v-model="rejectForm.final_remarks"
              type="textarea"
              :rows="2"
              placeholder="其他需要补充的说明或建议"
            />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="rejectDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="submitReject" :loading="resumeSubmitting">
            确认拒绝
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Plus, 
  Upload, 
  Download, 
  Search, 
  Refresh, 
  UserFilled, 
  Document, 
  Clock, 
  CircleCheck, 
  ArrowDown,
  Briefcase,
  ChatDotRound,
  Star,
  Trophy,
  Edit
} from '@element-plus/icons-vue'
import { hrApi,api } from '@/services/api'
import { handleTree } from '../../utils/tree';
import { formatDate,formatDateTime,getDaysBetween } from '@/utils/date';
import { usePermission } from '@/composables/usePermission';
import dayjs from 'dayjs'

// 使用权限管理
const { hasPermission } = usePermission()

// 响应式数据
const departmentTree = ref([]);
const loading = ref(false)
const dialogVisible = ref(false)
const resumesDialogVisible = ref(false)
const resumeDialogVisible = ref(false)
const resumeDetailVisible = ref(false)
const interviewDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const submitting = ref(false)
const resumeSubmitting = ref(false)
const dialogTitle = ref('')
const resumeDialogTitle = ref('')
const isEdit = ref(false)
const isResumeEdit = ref(false)

// 表单引用
const formRef = ref(null)
const resumeFormRef = ref(null)

// 搜索表单
const searchForm = reactive({
  position: '',
  departmentId: '',
  status: '',
  dateRange: []
})

// 新增/编辑表单
const form = reactive({
  id: '',
  position: '',
  departmentId: '',
  headcount: 1,
  location: '',
  minSalary: 0,
  maxSalary: 0,
  experience: '',
  education: '',
  description: '',
  requirements: '',
  benefits: '',
  status: 'recruiting'
})

// 当前职位
const currentPosition = ref(null)
const currentResume = ref(null)
const currentViewPosition = ref(null)

// 面试表单
const interviewForm = ref({
  interview_date: '',
  interview_location: '',
  interviewer: '',
  interview_type: '初试',
  interview_notes: '',
  remarks: ''
})

// 拒绝表单
const rejectForm = ref({
  reject_reason: '',
  reject_category: '',
  final_remarks: ''
})

// 分页数据
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 表格数据
const tableData = ref([])
const resumesData = ref([])

// 简历表单
const resumeForm = reactive({
  id: '',
  name: '',
  phone: '',
  email: '',
  education: '',
  education_background: '',
  experience: '',
  work_experience_detail: '',
  recruitment_id: '',
  position: '',
  status: 'applied',
  apply_date: '',
  interview_date: '',
  interview_location: '',
  interviewer: '',
  remarks: '',
  self_evaluation: '',
  skills_specialties: '',
  honors_certificates: '',
  attachment_path: ''
})


// 统计数据
const stats = ref({
  totalPositions: 0,
  totalResumes: 0,
  interviewingCount: 0,
  hiredCount: 0
})

// 表单验证规则
const rules = {
  position: [
    { required: true, message: '请输入职位名称', trigger: 'blur' }
  ],
  departmentId: [
    { required: true, message: '请选择部门', trigger: 'change' }
  ],
  headcount: [
    { required: true, message: '请输入招聘人数', trigger: 'blur' }
  ],
  location: [
    { required: true, message: '请输入工作地点', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入职位描述', trigger: 'blur' }
  ]
}

// 简历表单验证规则
const resumeRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  recruitment_id: [
    { required: true, message: '请选择申请职位', trigger: 'change' }
  ]
}
const loadDepartments = async () => {
  loading.value = true;
  try {
    
    const response = await api.get('/system/departments', {  });
    
    // 确保我们处理的是数组数据
    let responseData = handleTree(response.data);
    console.log('Department response:', responseData);
    
    // 处理不同的响应数据格式
    if (Array.isArray(responseData)) {
      departmentTree.value = responseData;
    } else if (responseData && responseData.data && Array.isArray(responseData.data)) {
      // 如果数据在data字段中
      departmentTree.value = responseData.data;
    } else if (responseData && responseData.list && Array.isArray(responseData.list)) {
      // 如果数据在list字段中
      departmentTree.value = responseData.list;
    } else {
      console.error('Expected array but got:', typeof responseData, responseData);
      departmentTree.value = []; // 确保是空数组而不是null或undefined
    }
    
    console.log('Set departmentTree:', departmentTree.value);
  } catch (error) {
    console.error('加载部门列表失败:', error);
    departmentTree.value = [{ id: 0, name: '顶级部门', children: [] }];
    ElMessage.error(`加载部门列表失败: ${error.response?.data?.message || error.message}`);
  } finally {
    loading.value = false;
  }
};
// 方法
const getStatusType = (status) => {
  const types = {
    recruiting: 'success',
    paused: 'warning',
    ended: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    recruiting: '招聘中',
    paused: '已暂停',
    ended: '已结束'
  }
  return texts[status] || '未知'
}

const getResumeStatusType = (status) => {
  const types = {
    applied: 'info',
    reviewing: 'warning',
    interviewing: 'primary',
    hired: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getResumeStatusText = (status) => {
  const texts = {
    applied: '已申请',
    reviewing: '筛选中',
    interviewing: '面试中',
    hired: '已录用',
    rejected: '已拒绝'
  }
  return texts[status] || '未知'
}

const getExperienceText = (experience) => {
  const texts = {
    '0': '不限',
    '1-3': '1-3年',
    '3-5': '3-5年',
    '5-10': '5-10年',
    '10+': '10年以上'
  }
  return texts[experience] || experience || '不限'
}

const getEducationText = (education) => {
  const texts = {
    '': '不限',
    'college': '大专',
    'bachelor': '本科',
    'master': '硕士',
    'doctor': '博士'
  }
  return texts[education] || education || '不限'
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      position: searchForm.position || '',
      departmentId: searchForm.departmentId || '',
      status: searchForm.status || '',
      startDate: searchForm.dateRange ? searchForm.dateRange[0] : '',
      endDate: searchForm.dateRange ? searchForm.dateRange[1] : ''
    }
    
    const response = await hrApi.getRecruitmentList(params)
    
    if (response.data.success) {
      tableData.value = response.data.data.items || []
      total.value = response.data.data.total || 0
      
      // 获取统计数据
      const statsResponse = await hrApi.getRecruitmentStatistics()
      if (statsResponse.data.success) {
        stats.value = statsResponse.data.data
      }
    } else {
      ElMessage.error(response.data.message || '获取数据失败')
    }
  } catch (error) {
    ElMessage.error('获取数据失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    if (key === 'dateRange') {
      searchForm[key] = []
    } else {
      searchForm[key] = ''
    }
  })
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '发布新职位'
  Object.keys(form).forEach(key => {
    if (key === 'headcount') {
      form[key] = 1
    } else if (key === 'minSalary' || key === 'maxSalary') {
      form[key] = 0
    } else if (key === 'status') {
      form[key] = 'recruiting'
    } else {
      form[key] = ''
    }
  })
  dialogVisible.value = true
}

const handleEdit = async (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑职位'
  Object.keys(form).forEach(key => {
    form[key] = row[key] || ''
  })
  try{
    const response = await hrApi.getRecruitmentById(row.id); 
    //form = response.data.data;
    Object.keys(form).forEach(key => {
      form[key] = response.data.data[key] || ''
    })
    //console.log('Recruitment response:', form);
  }catch(error){
    console.error(error);
  }
  
  dialogVisible.value = true
}

const handleView = async (row) => {
  try {
    const response = await hrApi.getRecruitmentById(row.id)
    if (response.data.success) {
      currentViewPosition.value = response.data.data
      // 添加薪资范围显示
      if (currentViewPosition.value.minSalary && currentViewPosition.value.maxSalary) {
        currentViewPosition.value.salaryRange = `${currentViewPosition.value.minSalary}-${currentViewPosition.value.maxSalary}元`
      } else if (currentViewPosition.value.minSalary) {
        currentViewPosition.value.salaryRange = `${currentViewPosition.value.minSalary}元起`
      } else if (currentViewPosition.value.maxSalary) {
        currentViewPosition.value.salaryRange = `${currentViewPosition.value.maxSalary}元以内`
      } else {
        currentViewPosition.value.salaryRange = '面议'
      }
      viewDialogVisible.value = true
    } else {
      ElMessage.error(response.data.message || '获取职位详情失败')
    }
  } catch (error) {
    ElMessage.error('获取职位详情失败：' + (error.response?.data?.message || error.message))
  }
}

const handleResumes = async (row) => {
  currentPosition.value = row
  try {
    loading.value = true
    const response = await hrApi.getResumesList({
      recruitmentId: row.id,
      page: 1,
      size: 100
    })
    
    if (response.data.success) {
      resumesData.value = response.data.data.items.map(item => ({
        id: item.id,
        name: item.name,
        phone: item.phone,
        email: item.email,
        education: item.education,
        experience: item.experience,
        applyDate: item.apply_date,
        status: item.status,
        interviewDate: item.interview_date,
        interviewLocation: item.interview_location,
        interviewer: item.interviewer,
        remarks: item.remarks
      }))
    } else {
      ElMessage.error(response.data.message || '获取简历数据失败')
    }
  } catch (error) {
    ElMessage.error('获取简历数据失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
  resumesDialogVisible.value = true
}

const handleViewResume = async (row) => {
  try {
    const response = await hrApi.getResumeById(row.id)
    if (response.data.success) {
      currentResume.value = response.data.data
      resumeDetailVisible.value = true
    } else {
      ElMessage.error(response.data.message || '获取简历详情失败')
    }
  } catch (error) {
    ElMessage.error('获取简历详情失败：' + (error.response?.data?.message || error.message))
  }
}

const handleInterview = async (row) => {
  currentResume.value = row
  interviewForm.value = {
    interview_date: '',
    interview_location: '',
    interviewer: '',
    interview_type: '初试',
    interview_notes: '',
    remarks: ''
  }
  interviewDialogVisible.value = true
}

const handleReject = async (row) => {
  currentResume.value = row
  rejectForm.value = {
    reject_reason: '',
    reject_category: '',
    final_remarks: ''
  }
  rejectDialogVisible.value = true
}

const handleBatchImport = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.xlsx,.xls'
  input.onchange = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    try {
      loading.value = true
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await hrApi.importResumes(formData)
      
      if (response.data.success) {
        ElMessage.success(`导入成功，共处理 ${response.data.data.count} 条记录`)
        fetchData()
      } else {
        ElMessage.error(response.data.message || '导入失败')
      }
    } catch (error) {
      ElMessage.error('导入失败：' + (error.response?.data?.message || error.message))
      console.error(error)
    } finally {
      loading.value = false
    }
  }
  input.click()
}

const handleDownloadTemplate = async () => {
  try {
    loading.value = true
    
    const response = await hrApi.downloadResumeTemplate()
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '简历导入模板.xlsx'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('模板下载成功！')
  } catch (error) {
    ElMessage.error('模板下载失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleExport = async () => {
  try {
    loading.value = true
    
    const params = {
      position: searchForm.position || '',
      departmentId: searchForm.departmentId || '',
      status: searchForm.status || '',
      startDate: searchForm.dateRange ? searchForm.dateRange[0] : '',
      endDate: searchForm.dateRange ? searchForm.dateRange[1] : ''
    }
    
    const response = await hrApi.exportRecruitmentReport(params)
    
    // 从响应头获取文件名
    const contentDisposition = response.headers['content-disposition']
    const filename = contentDisposition 
      ? contentDisposition.split('filename=')[1].replace(/"/g, '')
      : `招聘报表_${new Date().toISOString().split('T')[0]}.xlsx`
    
    // 创建下载链接
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功！')
  } catch (error) {
    ElMessage.error('导出失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleMoreAction = async (command, row) => {
  switch (command) {
    case 'pause':
      try {
        await ElMessageBox.confirm(`确定要暂停"${row.position}"的招聘吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.pauseRecruitment(row.id)
        ElMessage.success('已暂停招聘')
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
    case 'resume':
      try {
        await ElMessageBox.confirm(`确定要恢复"${row.position}"的招聘吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.resumeRecruitment(row.id)
        ElMessage.success('已恢复招聘')
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
    case 'end':
      try {
        await ElMessageBox.confirm(`确定要结束"${row.position}"的招聘吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.endRecruitment(row.id)
        ElMessage.success('已结束招聘')
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
    case 'copy':
      try {
        await hrApi.copyRecruitment(row.id)
        ElMessage.success('复制职位成功')
        fetchData()
      } catch (error) {
        ElMessage.error('复制失败：' + (error.response?.data?.message || error.message))
      }
      break
    case 'delete':
      try {
        await ElMessageBox.confirm(`确定要删除职位"${row.position}"吗？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await hrApi.deleteRecruitment(row.id)
        ElMessage.success('删除成功')
        fetchData()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('删除失败：' + (error.response?.data?.message || error.message))
        }
      }
      break
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true
    
    const submitData = {
      position: form.position,
      departmentId: form.departmentId,
      headcount: form.headcount,
      location: form.location,
      minSalary: form.minSalary,
      maxSalary: form.maxSalary,
      experience: form.experience,
      education: form.education,
      description: form.description,
      requirements: form.requirements,
      benefits: form.benefits,
      status: form.status
    }
    
    if (isEdit.value) {
      await hrApi.updateRecruitment(form.id, submitData)
      ElMessage.success('编辑成功')
    } else {
      await hrApi.createRecruitment(submitData)
      ElMessage.success('创建成功')
    }
    
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    submitting.value = false
  }
}

const handleDialogClose = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// 简历管理相关方法
const handleAddResume = () => {
  isResumeEdit.value = false
  resumeDialogTitle.value = '添加简历'
  Object.keys(resumeForm).forEach(key => {
    if (key === 'status') {
      resumeForm[key] = 'applied'
    } else if (key === 'apply_date') {
      resumeForm[key] = new Date().toISOString().split('T')[0]
    } else {
      resumeForm[key] = ''
    }
  })
  resumeDialogVisible.value = true
}

const handleAddResumeForPosition = (position) => {
  isResumeEdit.value = false
  resumeDialogTitle.value = '添加简历'
  Object.keys(resumeForm).forEach(key => {
    if (key === 'status') {
      resumeForm[key] = 'applied'
    } else if (key === 'apply_date') {
      resumeForm[key] = new Date().toISOString().split('T')[0]
    } else if (key === 'recruitment_id') {
      resumeForm[key] = position.id
    } else {
      resumeForm[key] = ''
    }
  })
  resumeDialogVisible.value = true
}

const handleEditResume = async (row) => {
  isResumeEdit.value = true
  resumeDialogTitle.value = '编辑简历'
  try {
    const response = await hrApi.getResumeById(row.id)
    if (response.data.success) {
      const resume = response.data.data
      Object.keys(resumeForm).forEach(key => {
        resumeForm[key] = resume[key] || ''
      })
      resumeDialogVisible.value = true
    } else {
      ElMessage.error(response.data.message || '获取简历详情失败')
    }
  } catch (error) {
    ElMessage.error('获取简历详情失败：' + (error.response?.data?.message || error.message))
  }
}

const handleResumeSubmit = async () => {
  if (!resumeFormRef.value) return
  
  try {
    await resumeFormRef.value.validate()
    resumeSubmitting.value = true
    
    const submitData = {
      name: resumeForm.name,
      phone: resumeForm.phone,
      email: resumeForm.email,
      education: resumeForm.education,
      education_background: resumeForm.education_background,
      experience: resumeForm.experience,
      work_experience_detail: resumeForm.work_experience_detail,
      recruitment_id: resumeForm.recruitment_id,
      status: resumeForm.status,
      apply_date: resumeForm.apply_date,
      interview_date: formatDateTime(resumeForm.interview_date),
      interview_location: resumeForm.interview_location,
      interviewer: resumeForm.interviewer,
      remarks: resumeForm.remarks,
      self_evaluation: resumeForm.self_evaluation,
      skills_specialties: resumeForm.skills_specialties,
      honors_certificates: resumeForm.honors_certificates,
      attachment_path: resumeForm.attachment_path
    }
    
    if (isResumeEdit.value) {
      await hrApi.updateResume(resumeForm.id, submitData)
      ElMessage.success('简历更新成功')
    } else {
      await hrApi.createResume(submitData)
      ElMessage.success('简历创建成功')
    }
    
    resumeDialogVisible.value = false
    
    // 刷新相关数据
    if (currentPosition.value) {
      handleResumes(currentPosition.value)
    }
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
    console.error(error)
  } finally {
    resumeSubmitting.value = false
  }
}

const handleResumeDialogClose = () => {
  if (resumeFormRef.value) {
    resumeFormRef.value.resetFields()
  }
}

// 提交面试安排
const submitInterview = async () => {
  if (!interviewForm.value.interview_date || !interviewForm.value.interview_location || !interviewForm.value.interviewer) {
    ElMessage.error('请填写完整的面试信息')
    return
  }

  try {
    resumeSubmitting.value = true
    await hrApi.scheduleInterview(currentResume.value.id, {
      interview_notes: interviewForm.value.interview_notes,
      interview_date: interviewForm.value.interview_date,
      interview_location: interviewForm.value.interview_location,
      interviewer: interviewForm.value.interviewer,
      interview_type: interviewForm.value.interview_type,
      remarks: `${interviewForm.value.interview_notes}\n${interviewForm.value.remarks}`.trim()
    })
    
    ElMessage.success('面试安排成功')
    interviewDialogVisible.value = false
    
    // 刷新简历列表
    if (currentPosition.value) {
      handleResumes(currentPosition.value)
    }
  } catch (error) {
    ElMessage.error('安排面试失败：' + (error.response?.data?.message || error.message))
  } finally {
    resumeSubmitting.value = false
  }
}

// 提交拒绝申请
const submitReject = async () => {
  if (!rejectForm.value.reject_category || !rejectForm.value.reject_reason) {
    ElMessage.error('请填写完整的拒绝信息')
    return
  }

  try {
    resumeSubmitting.value = true
    await hrApi.updateResumeReject(currentResume.value.id,rejectForm.value)
    
    ElMessage.success('已拒绝申请')
    rejectDialogVisible.value = false
    
    // 刷新简历列表
    if (currentPosition.value) {
      handleResumes(currentPosition.value)
    }
  } catch (error) {
    ElMessage.error('操作失败：' + (error.response?.data?.message || error.message))
  } finally {
    resumeSubmitting.value = false
  }
}

const handleSizeChange = (val) => {
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchData()
}

// 生命周期
onMounted(() => {
  loadDepartments();
  fetchData()
})
</script>

<style scoped>
.recruitment-management {
  padding: 20px;
}

/* 职位详情对话框样式 */
.position-detail-dialog .detail-section {
  margin-bottom: 25px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.position-detail-dialog .detail-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.position-detail-dialog .section-title {
  color: #409eff;
  margin-bottom: 15px;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.position-detail-dialog .info-item {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
}

.position-detail-dialog .info-item .label {
  color: #606266;
  font-weight: 500;
  min-width: 80px;
  flex-shrink: 0;
}

.position-detail-dialog .info-item .value {
  color: #303133;
  flex: 1;
}

.position-detail-dialog .content-text {
  color: #303133;
  line-height: 1.8;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #409eff;
  white-space: pre-wrap;
}

/* 统计项小卡片样式 */
.stat-item-small {
  text-align: center;
  padding: 15px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-item-small:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-item-small .stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 5px;
}

.stat-item-small .stat-text {
  font-size: 14px;
  color: #606266;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 10px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: white;
  font-size: 20px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.resumes-content {
  padding: 20px;
}

.position-info {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.position-info h3 {
  margin: 0 0 10px 0;
  color: #303133;
}

.position-info p {
  margin: 0;
  color: #606266;
}

/* 简历详情样式 */
.resume-detail-dialog .el-dialog__body {
  padding: 20px;
}

.resume-detail-content {
  max-height: 600px;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 25px;
  padding: 20px;
  background: #fafafa;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.section-title {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title .el-icon {
  color: #409eff;
  font-size: 18px;
}

.info-item {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
}

.info-item .label {
  color: #606266;
  font-weight: 500;
  min-width: 80px;
  margin-right: 8px;
}

.info-item .value {
  color: #303133;
}

.content-text {
  color: #303133;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  background: white;
  padding: 15px;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

/* 面试和拒绝表单样式 */
.interview-form,
.reject-form {
  padding: 10px 0;
}

.resume-summary {
  background: #f0f9ff;
  padding: 15px;
  border-radius: 8px;
  border-left: 4px solid #409eff;
  margin-bottom: 20px;
}

.resume-summary h4 {
  margin: 0 0 10px 0;
  color: #409eff;
  font-size: 14px;
}

.resume-summary p {
  margin: 5px 0;
  color: #606266;
  font-size: 13px;
}

.resume-summary strong {
  color: #303133;
  min-width: 70px;
  display: inline-block;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .detail-section {
    padding: 15px;
  }
  
  .info-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .info-item .label {
    margin-bottom: 5px;
  }
}
</style>