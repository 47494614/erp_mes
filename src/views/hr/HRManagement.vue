<template>
  <div class="hr-management">
    <div class="page-header">
      <h2>人事管理</h2>
      <div class="header-actions">
        <el-button v-if="hasPermission('hr:recruitment:view')" type="primary" @click="handleRecruitment">
          <el-icon><UserFilled /></el-icon>招聘管理
        </el-button>
        <el-button v-if="hasPermission('hr:training:view')" type="success" @click="handleTraining">
          <el-icon><Reading /></el-icon>培训管理
        </el-button>
        <el-button v-if="hasPermission('hr:performance:view')" type="warning" @click="handlePerformance">
          <el-icon><Trophy /></el-icon>绩效管理
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-row">
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalEmployees }}</div>
            <div class="stat-label">员工总数</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <el-icon><OfficeBuilding /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.totalDepartments }}</div>
            <div class="stat-label">部门数量</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.todayAttendance }}</div>
            <div class="stat-label">今日出勤</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
            <el-icon><Position /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.recruitingCount }}</div>
            <div class="stat-label">招聘中</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
            <el-icon><Reading /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.trainingCount }}</div>
            <div class="stat-label">培训计划</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 快速操作 -->
    <div class="quick-actions">
      <el-card>
        <template #header>
          <span>快速操作</span>
        </template>
        <div class="action-grid">
          <div class="action-item" @click="navigateTo('/hr/staff')">
            <el-icon class="action-icon"><User /></el-icon>
            <span>员工档案</span>
          </div>
          <div class="action-item" @click="navigateTo('/hr/departments')">
            <el-icon class="action-icon"><OfficeBuilding /></el-icon>
            <span>部门管理</span>
          </div>
          <div class="action-item" @click="navigateTo('/hr/attendance')">
            <el-icon class="action-icon"><Clock /></el-icon>
            <span>考勤管理</span>
          </div>
          <div class="action-item" @click="navigateTo('/hr/salary')">
            <el-icon class="action-icon"><Money /></el-icon>
            <span>薪酬管理</span>
          </div>
          <div class="action-item" @click="navigateTo('/hr/recruitment')">
            <el-icon class="action-icon"><UserFilled /></el-icon>
            <span>招聘管理</span>
          </div>
          <div class="action-item" @click="navigateTo('/hr/training')">
            <el-icon class="action-icon"><Reading /></el-icon>
            <span>培训管理</span>
          </div>
          <div class="action-item" @click="navigateTo('/hr/performance')">
            <el-icon class="action-icon"><Trophy /></el-icon>
            <span>绩效管理</span>
          </div>
          <div class="action-item" @click="navigateTo('/hr/reports')">
            <el-icon class="action-icon"><DataAnalysis /></el-icon>
            <span>人事报表</span>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 待办事项 -->
    <div class="todo-section">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>待办事项</span>
            </template>
            <div class="todo-list">
              <div v-for="task in upcomingTasks" :key="task.id" class="todo-item">
                <div class="todo-content">
                  <span class="todo-title">{{ task.title }}</span>
                  <span class="todo-deadline">{{ task.deadline }}</span>
                </div>
                <el-tag :type="task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'info'">
                  {{ task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低' }}
                </el-tag>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>最新动态</span>
            </template>
            <div class="activity-list">
              <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
                <div class="activity-icon">
                  <el-icon v-if="activity.type === 'hire'" style="color: #67c23a;"><UserFilled /></el-icon>
                  <el-icon v-else-if="activity.type === 'leave'" style="color: #f56c6c;"><Remove /></el-icon>
                  <el-icon v-else style="color: #409eff;"><Bell /></el-icon>
                </div>
                <div class="activity-content">
                  <span class="activity-text">{{ activity.content }}</span>
                  <span class="activity-time">{{ activity.time }}</span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>


  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePermission } from '@/composables/usePermission'
import { 
  User, 
  OfficeBuilding, 
  Clock, 
  Position, 
  Reading, 
  Money, 
  UserFilled, 
  Trophy, 
  DataAnalysis,
  Remove,
  Bell
} from '@element-plus/icons-vue'

const router = useRouter()

// 使用权限管理
const { hasPermission } = usePermission()

const stats = ref({
  totalEmployees: 0,
  totalDepartments: 0,
  todayAttendance: 0,
  recruitingCount: 0,
  trainingCount: 0
})

const upcomingTasks = ref([])
const recentActivities = ref([])

const navigateTo = (path) => {
  router.push(path)
}

const handleRecruitment = () => {
  router.push('/hr/recruitment')
}

const handleTraining = () => {
  router.push('/hr/training')
}

const handlePerformance = () => {
  router.push('/hr/performance')
}

const loadStats = async () => {
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    stats.value = {
      totalEmployees: 156,
      totalDepartments: 8,
      todayAttendance: 142,
      recruitingCount: 12,
      trainingCount: 6
    }
    
    upcomingTasks.value = [
      { id: 1, title: '月度考勤统计', deadline: '2024-01-31', priority: 'high' },
      { id: 2, title: '绩效考核准备', deadline: '2024-02-15', priority: 'medium' },
      { id: 3, title: '新员工培训安排', deadline: '2024-02-01', priority: 'high' },
      { id: 4, title: '薪酬核算', deadline: '2024-01-25', priority: 'high' }
    ]
    
    recentActivities.value = [
      { id: 1, type: 'hire', content: '新员工张三入职技术部', time: '2小时前' },
      { id: 2, type: 'leave', content: '李四办理离职手续', time: '4小时前' },
      { id: 3, type: 'training', content: '管理培训课程开始', time: '1天前' },
      { id: 4, type: 'performance', content: 'Q4绩效考核完成', time: '2天前' }
    ]
  } catch (error) {
    console.error('加载人事统计数据失败:', error)
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.hr-management {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  color: white;
  font-size: 24px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #2c3e50;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #7f8c8d;
}

.quick-actions {
  margin-bottom: 24px;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #f8f9fa;
}

.action-item:hover {
  background: #e9ecef;
  transform: translateY(-2px);
}

.action-icon {
  font-size: 24px;
  color: #409eff;
  margin-bottom: 8px;
}

.action-item span {
  font-size: 14px;
  color: #2c3e50;
  font-weight: 500;
}

.todo-section {
  margin-bottom: 24px;
}

.todo-list {
  max-height: 300px;
  overflow-y: auto;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.todo-item:last-child {
  border-bottom: none;
}

.todo-content {
  flex: 1;
}

.todo-title {
  display: block;
  font-size: 14px;
  color: #2c3e50;
  margin-bottom: 4px;
}

.todo-deadline {
  font-size: 12px;
  color: #909399;
}

.activity-list {
  max-height: 300px;
  overflow-y: auto;
}

.activity-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  margin-right: 12px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.activity-content {
  flex: 1;
}

.activity-text {
  display: block;
  font-size: 14px;
  color: #2c3e50;
  margin-bottom: 4px;
}

.activity-time {
  font-size: 12px;
  color: #909399;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>