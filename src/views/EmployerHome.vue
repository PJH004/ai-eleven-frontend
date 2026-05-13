<template>
  <div class="employer-home-container">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <div class="welcome-content">
        <h1>欢迎回来，{{ username }}</h1>
        <p>今天是招聘的好日子！</p>
      </div>
      <div class="stats-card">
        <div class="stat-item">
          <div class="stat-value">{{ jobCount }}</div>
          <div class="stat-label">发布职位</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ applicantCount }}</div>
          <div class="stat-label">收到简历</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ interviewCount }}</div>
          <div class="stat-label">安排面试</div>
        </div>
      </div>
    </div>
    
    <!-- 快捷操作 -->
    <div class="quick-actions">
      <h2 class="section-title">快捷操作</h2>
      <div class="action-grid">
        <div class="action-card" @click="goToPostJob">
          <div class="action-icon">📝</div>
          <div class="action-text">发布职位</div>
        </div>
        <div class="action-card" @click="goToResumeList">
          <div class="action-icon">📄</div>
          <div class="action-text">简历管理</div>
          <div class="badge" v-if="applicantCount > 0">{{ applicantCount }}</div>
        </div>
        <div class="action-card" @click="goToInterview">
          <div class="action-icon">💬</div>
          <div class="action-text">面试安排</div>
        </div>
        <div class="action-card" @click="goToCompanyInfo">
          <div class="action-icon">🏢</div>
          <div class="action-text">公司信息</div>
        </div>
      </div>
    </div>
    
    <!-- 职位列表 -->
    <div class="job-section">
      <div class="section-header">
        <h2 class="section-title">我的职位</h2>
        <van-button type="text" @click="goToPostJob">发布新职位</van-button>
      </div>
      <div class="job-list">
        <div v-for="job in jobs" :key="job.id" class="job-card" @click="goToJobDetail(job.id)">
          <div class="job-info">
            <h3 class="job-title">{{ job.title }}</h3>
            <p class="job-company">{{ job.company }}</p>
            <div class="job-tags">
              <span class="tag">{{ job.salary }}</span>
              <span class="tag">{{ job.city }}</span>
              <span class="tag">{{ job.experience }}</span>
            </div>
          </div>
          <div class="job-status" :class="job.status">
            {{ getStatusText(job.status) }}
          </div>
        </div>
      </div>
    </div>
    
    <!-- 简历列表 -->
    <div class="resume-section">
      <div class="section-header">
        <h2 class="section-title">最新简历</h2>
        <van-button type="text" @click="goToResumeList">查看全部</van-button>
      </div>
      <div class="resume-list">
        <div v-for="resume in resumes" :key="resume.id" class="resume-card" @click="goToResumeDetail(resume.id)">
          <div class="resume-avatar">
            <img :src="resume.avatar" alt="头像" v-if="resume.avatar" />
            <div class="default-avatar" v-else>{{ resume.name.charAt(0).toUpperCase() }}</div>
          </div>
          <div class="resume-info">
            <div class="resume-name">{{ resume.name }}</div>
            <div class="resume-position">{{ resume.position }}</div>
            <div class="resume-meta">{{ resume.education }} | {{ resume.experience }}</div>
          </div>
          <div class="resume-action">
            <van-button size="small" type="primary" @click.stop="inviteInterview(resume.id)">邀请面试</van-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'EmployerHome',
  data() {
    return {
      username: '',
      jobCount: 0,
      applicantCount: 0,
      interviewCount: 0,
      jobs: [],
      resumes: [],
      loading: false
    }
  },
  mounted() {
    this.username = localStorage.getItem('username') || '招聘者';
    this.fetchEmployerJobs();
  },
  methods: {
    getStatusText(status) {
      const statusMap = {
        '招聘中': 'active',
        '暂停': 'paused',
        '已关闭': 'closed',
        active: '招聘中',
        paused: '暂停',
        closed: '已关闭'
      };
      return statusMap[status] || status;
    },
    fetchEmployerJobs() {
      this.loading = true;
      
      import('../api/request').then(({ default: request }) => {
        request.get('/jobs/employer', {
          params: {
            page: 0,
            size: 10
          }
        })
        .then(response => {
          const pageData = response.data;
          this.jobs = pageData.content || pageData || [];
          this.jobCount = pageData.totalElements || this.jobs.length;
        })
        .catch(error => {
          console.error('获取职位列表失败:', error);
          showToast('获取职位列表失败');
        })
        .finally(() => {
          this.loading = false;
        });
      });
    },
    goToPostJob() {
      this.$router.push('/employer/post-job');
    },
    goToResumeList() {
      this.$router.push('/employer/resumes');
    },
    goToInterview() {
      this.$router.push('/employer/interviews');
    },
    goToCompanyInfo() {
      this.$router.push('/employer/company');
    },
    goToJobDetail(id) {
      this.$router.push(`/employer/job/${id}`);
    },
    goToResumeDetail(id) {
      this.$router.push(`/resume/${id}`);
    },
    inviteInterview(resumeId) {
      import('../api/request').then(({ default: request }) => {
        request.post('/interviews', {
          resumeId: resumeId,
          interviewTime: new Date().toISOString().slice(0, 16),
          location: '线上',
          notes: '系统自动发送面试邀请'
        })
        .then(response => {
          showToast('面试邀请已发送');
        })
        .catch(error => {
          console.error('发送面试邀请失败:', error);
          showToast(error.response?.data?.message || '发送失败');
        });
      });
    }
  }
}
</script>

<style scoped>
.employer-home-container {
  padding: 20px;
  padding-top: 80px;
  max-width: 1200px;
  margin: 0 auto;
}

/* 欢迎区域 */
.welcome-section {
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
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
  grid-template-columns: repeat(4, 1fr);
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

.badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background-color: #f44336;
  color: #ffffff;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
}

.action-card {
  position: relative;
}

/* 职位列表 */
.job-section {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.job-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.job-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.job-card:hover {
  background-color: #f0f0f0;
}

.job-info {
  flex: 1;
}

.job-title {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 5px 0;
}

.job-company {
  font-size: 14px;
  color: #666666;
  margin: 0 0 10px 0;
}

.job-tags {
  display: flex;
  gap: 8px;
}

.tag {
  font-size: 12px;
  padding: 4px 10px;
  background-color: #e3f2fd;
  color: #1976d2;
  border-radius: 4px;
}

.job-status {
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 20px;
  font-weight: 500;
}

.job-status.active {
  background-color: #e8f5e9;
  color: #388e3c;
}

.job-status.paused {
  background-color: #fff3e0;
  color: #f57c00;
}

.job-status.closed {
  background-color: #f5f5f5;
  color: #999999;
}

/* 简历列表 */
.resume-section {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.resume-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.resume-card {
  display: flex;
  align-items: center;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.resume-card:hover {
  background-color: #f0f0f0;
}

.resume-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 15px;
}

.resume-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.default-avatar {
  width: 100%;
  height: 100%;
  background-color: #1976d2;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 600;
}

.resume-info {
  flex: 1;
}

.resume-name {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 4px;
}

.resume-position {
  font-size: 14px;
  color: #1976d2;
  margin-bottom: 4px;
}

.resume-meta {
  font-size: 12px;
  color: #999999;
}

.resume-action {
  margin-left: 15px;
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
  
  .job-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .job-status {
    align-self: flex-end;
  }
}
</style>