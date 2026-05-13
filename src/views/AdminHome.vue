<template>
  <div class="admin-home-container">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <div class="welcome-content">
        <h1>欢迎回来，管理员</h1>
        <p>管理系统运行正常</p>
      </div>
      <div class="stats-card">
        <div class="stat-item">
          <div class="stat-value">{{ userCount }}</div>
          <div class="stat-label">用户总数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ jobCount }}</div>
          <div class="stat-label">职位总数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ companyCount }}</div>
          <div class="stat-label">企业总数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ applyCount }}</div>
          <div class="stat-label">今日申请</div>
        </div>
      </div>
    </div>
    
    <!-- 快捷操作 -->
    <div class="quick-actions">
      <h2 class="section-title">快捷操作</h2>
      <div class="action-grid">
        <div class="action-card" @click="goToUserManagement">
          <div class="action-icon">👥</div>
          <div class="action-text">用户管理</div>
        </div>
        <div class="action-card" @click="goToJobManagement">
          <div class="action-icon">📋</div>
          <div class="action-text">职位管理</div>
        </div>
        <div class="action-card" @click="goToCompanyManagement">
          <div class="action-icon">🏢</div>
          <div class="action-text">企业管理</div>
        </div>
        <div class="action-card" @click="goToSystemSettings">
          <div class="action-icon">⚙️</div>
          <div class="action-text">系统设置</div>
        </div>
        <div class="action-card" @click="goToDataAnalysis">
          <div class="action-icon">📊</div>
          <div class="action-text">数据分析</div>
        </div>
        <div class="action-card" @click="goToAuditLog">
          <div class="action-icon">📝</div>
          <div class="action-text">审核日志</div>
        </div>
      </div>
    </div>
    
    <!-- 待审核列表 -->
    <div class="pending-section">
      <div class="section-header">
        <h2 class="section-title">待审核</h2>
        <van-button type="text" @click="goToAudit">查看全部</van-button>
      </div>
      <div class="pending-list">
        <div v-for="item in pendingList" :key="item.id" class="pending-card">
          <div class="pending-icon" :class="item.type">
            {{ getTypeIcon(item.type) }}
          </div>
          <div class="pending-info">
            <div class="pending-title">{{ item.title }}</div>
            <div class="pending-meta">{{ item.user }} | {{ item.time }}</div>
          </div>
          <div class="pending-actions">
            <van-button size="mini" type="success" @click="approve(item.id)">通过</van-button>
            <van-button size="mini" type="danger" @click="reject(item.id)">拒绝</van-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 系统状态 -->
    <div class="system-section">
      <h2 class="section-title">系统状态</h2>
      <div class="system-grid">
        <div class="system-card">
          <div class="system-icon online">✓</div>
          <div class="system-info">
            <div class="system-label">服务器状态</div>
            <div class="system-value">正常运行</div>
          </div>
        </div>
        <div class="system-card">
          <div class="system-icon online">✓</div>
          <div class="system-info">
            <div class="system-label">数据库连接</div>
            <div class="system-value">已连接</div>
          </div>
        </div>
        <div class="system-card">
          <div class="system-icon online">✓</div>
          <div class="system-info">
            <div class="system-label">WebSocket服务</div>
            <div class="system-value">正常</div>
          </div>
        </div>
        <div class="system-card">
          <div class="system-icon warning">!</div>
          <div class="system-info">
            <div class="system-label">存储使用率</div>
            <div class="system-value">78%</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 最近操作日志 -->
    <div class="log-section">
      <div class="section-header">
        <h2 class="section-title">最近操作</h2>
        <van-button type="text" @click="goToAuditLog">查看全部</van-button>
      </div>
      <div class="log-list">
        <div v-for="log in recentLogs" :key="log.id" class="log-item">
          <div class="log-time">{{ log.time }}</div>
          <div class="log-content">{{ log.content }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminHome',
  data() {
    return {
      userCount: 1258,
      jobCount: 856,
      companyCount: 156,
      applyCount: 32,
      pendingList: [
        { id: 1, type: 'company', title: '申请企业认证：腾讯科技', user: 'admin', time: '10分钟前' },
        { id: 2, type: 'job', title: '发布职位：高级前端工程师', user: '字节跳动', time: '25分钟前' },
        { id: 3, type: 'company', title: '申请企业认证：阿里巴巴', user: 'admin', time: '1小时前' },
        { id: 4, type: 'job', title: '发布职位：产品经理', user: '美团', time: '2小时前' }
      ],
      recentLogs: [
        { id: 1, time: '10:30', content: '审核通过企业认证申请：腾讯科技' },
        { id: 2, time: '10:25', content: '删除违规职位：刷单专员' },
        { id: 3, time: '10:15', content: '封禁用户：spammer_001' },
        { id: 4, time: '09:50', content: '发布系统公告：平台维护通知' },
        { id: 5, time: '09:30', content: '审核通过职位发布：高级后端工程师' }
      ]
    }
  },
  methods: {
    getTypeIcon(type) {
      const iconMap = {
        company: '🏢',
        job: '📋',
        user: '👤'
      };
      return iconMap[type] || '📄';
    },
    goToUserManagement() {
      this.$router.push('/admin/users');
    },
    goToJobManagement() {
      this.$router.push('/admin/jobs');
    },
    goToCompanyManagement() {
      this.$router.push('/admin/companies');
    },
    goToSystemSettings() {
      this.$router.push('/admin/settings');
    },
    goToDataAnalysis() {
      this.$router.push('/admin/analysis');
    },
    goToAuditLog() {
      this.$router.push('/admin/logs');
    },
    goToAudit() {
      this.$router.push('/admin/audit');
    },
    approve(id) {
      alert(`已通过审核 ID: ${id}`);
    },
    reject(id) {
      alert(`已拒绝审核 ID: ${id}`);
    }
  }
}
</script>

<style scoped>
.admin-home-container {
  padding: 20px;
  padding-top: 80px;
  max-width: 1200px;
  margin: 0 auto;
}

/* 欢迎区域 */
.welcome-section {
  background: linear-gradient(135deg, #d32f2f 0%, #f44336 100%);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  color: #ffffff;
}

.welcome-content h1 {
  margin: 0 0 10px 0;
  font-size: 28px;
}

.welcome-content p {
  margin: 0;
  opacity: 0.8;
}

.stats-card {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
}

.stat-label {
  font-size: 14px;
  opacity: 0.8;
  margin-top: 5px;
}

/* 快捷操作 */
.quick-actions {
  margin-bottom: 20px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 15px 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 15px;
}

.action-card {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.action-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.action-icon {
  font-size: 36px;
  margin-bottom: 10px;
}

.action-text {
  font-size: 14px;
  color: #666666;
}

/* 待审核列表 */
.pending-section {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.pending-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.pending-card {
  display: flex;
  align-items: center;
  padding: 15px;
  background-color: #fff8e1;
  border-radius: 8px;
  border-left: 4px solid #ff9800;
}

.pending-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-right: 15px;
}

.pending-icon.company {
  background-color: #e3f2fd;
}

.pending-icon.job {
  background-color: #e8f5e9;
}

.pending-icon.user {
  background-color: #f3e5f5;
}

.pending-info {
  flex: 1;
}

.pending-title {
  font-size: 14px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 5px;
}

.pending-meta {
  font-size: 12px;
  color: #999999;
}

.pending-actions {
  display: flex;
  gap: 10px;
}

/* 系统状态 */
.system-section {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.system-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.system-card {
  display: flex;
  align-items: center;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.system-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  margin-right: 15px;
}

.system-icon.online {
  background-color: #e8f5e9;
  color: #388e3c;
}

.system-icon.warning {
  background-color: #fff3e0;
  color: #f57c00;
}

.system-info {
  flex: 1;
}

.system-label {
  font-size: 12px;
  color: #999999;
  margin-bottom: 4px;
}

.system-value {
  font-size: 14px;
  font-weight: 600;
  color: #333333;
}

/* 日志列表 */
.log-section {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.log-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.log-item {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.log-item:last-child {
  border-bottom: none;
}

.log-time {
  width: 60px;
  font-size: 12px;
  color: #999999;
  flex-shrink: 0;
}

.log-content {
  font-size: 14px;
  color: #666666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .action-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stats-card {
    flex-direction: column;
    gap: 15px;
  }
  
  .stat-item {
    text-align: left;
    display: flex;
    justify-content: space-between;
  }
  
  .system-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .pending-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .pending-actions {
    align-self: flex-end;
  }
}
</style>