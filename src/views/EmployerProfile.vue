<template>
  <div class="employer-profile-container">
    <div class="header">
      <van-nav-bar title="个人中心" left-arrow @click="goBack">
      </van-nav-bar>
    </div>
    
    <div class="profile-content">
      <!-- 个人信息卡片 -->
      <div class="profile-card">
        <div class="avatar-section">
          <div class="avatar">
            <img :src="userInfo.avatar" alt="头像" v-if="userInfo.avatar" />
            <div class="default-avatar" v-else>{{ userInfo.realName?.charAt(0)?.toUpperCase() || '用' }}</div>
          </div>
          <div class="user-info">
            <div class="username">{{ userInfo.realName || userInfo.username }}</div>
            <div class="role">招聘者</div>
          </div>
        </div>
        <div class="info-row">
          <div class="info-item">
            <div class="info-value">{{ jobCount }}</div>
            <div class="info-label">发布职位</div>
          </div>
          <div class="info-item">
            <div class="info-value">{{ applicantCount }}</div>
            <div class="info-label">收到简历</div>
          </div>
          <div class="info-item">
            <div class="info-value">{{ interviewCount }}</div>
            <div class="info-label">安排面试</div>
          </div>
        </div>
      </div>
      
      <!-- 功能菜单 -->
      <div class="menu-card">
        <van-cell-group inset>
          <van-cell title="编辑资料" icon="edit" @click="goToEdit" is-link />
          <van-cell title="修改密码" icon="lock" @click="goToChangePassword" is-link />
          <van-cell title="绑定手机" icon="phone" is-link />
          <van-cell title="绑定邮箱" icon="mail" is-link />
          <van-cell title="退出登录" icon="log-out" @click="logout" is-link />
        </van-cell-group>
      </div>
      
      <!-- 我发布的职位 -->
      <div class="jobs-section">
        <div class="section-header">
          <h2>我发布的职位</h2>
          <van-button type="text" @click="goToPostJob">发布新职位</van-button>
        </div>
        
        <div v-if="jobs.length === 0" class="empty-state">
          <div class="empty-icon">📋</div>
          <div class="empty-text">还没有发布职位</div>
          <van-button type="primary" size="small" @click="goToPostJob">立即发布</van-button>
        </div>
        
        <div v-else class="job-list">
          <div v-for="job in jobs" :key="job.id" class="job-card" @click="goToJobDetail(job.id)">
            <div class="job-info">
              <h3 class="job-title">{{ job.title }}</h3>
              <p class="job-company">{{ job.company }}</p>
              <div class="job-tags">
                <span class="tag salary">{{ job.salary }}</span>
                <span class="tag">{{ job.city }}</span>
                <span class="tag">{{ job.experience }}</span>
              </div>
            </div>
            <div class="job-status" :class="job.status">
              {{ getStatusText(job.status) }}
            </div>
          </div>
        </div>
        
        <!-- 分页 -->
        <van-pagination 
          v-if="totalPages > 1"
          v-model="currentPage" 
          :total-items="totalItems" 
          :items-per-page="pageSize"
          @change="loadJobs"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'EmployerProfile',
  data() {
    return {
      userInfo: {},
      jobs: [],
      jobCount: 0,
      applicantCount: 0,
      interviewCount: 0,
      currentPage: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 0
    }
  },
  mounted() {
    this.loadUserInfo();
    this.loadJobs();
  },
  methods: {
    goBack() {
      this.$router.back();
    },
    goToEdit() {
      this.$router.push('/employer/profile/edit');
    },
    goToChangePassword() {
      this.$router.push('/employer/profile/change-password');
    },
    goToPostJob() {
      this.$router.push('/employer/post-job');
    },
    goToJobDetail(id) {
      this.$router.push(`/job/${id}`);
    },
    logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('role');
      showToast('退出成功');
      setTimeout(() => {
        this.$router.push('/login');
      }, 1500);
    },
    getStatusText(status) {
      const statusMap = {
        active: '招聘中',
        paused: '暂停',
        closed: '已关闭'
      };
      return statusMap[status] || status;
    },
    loadUserInfo() {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      import('../api/request').then(({ default: request }) => {
        request.get('/auth/user/info', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        .then(response => {
          this.userInfo = response.data;
        })
        .catch(error => {
          console.error('获取用户信息失败:', error);
        });
      });
    },
    loadJobs() {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      import('../api/request').then(({ default: request }) => {
        request.get(`/api/jobs/employer?page=${this.currentPage}&size=${this.pageSize}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        .then(response => {
          this.jobs = response.data.content;
          this.totalItems = response.data.totalElements;
          this.totalPages = response.data.totalPages;
          this.jobCount = response.data.totalElements;
        })
        .catch(error => {
          console.error('获取职位列表失败:', error);
        });
      });
    }
  }
}
</script>

<style scoped>
.employer-profile-container {
  min-height: 100vh;
  background-color: #f0f2f5;
  padding-bottom: 30px;
}

.header {
  position: sticky;
  top: 0;
  z-index: 100;
}

.profile-content {
  padding: 20px;
  padding-top: 80px;
}

/* 个人信息卡片 */
.profile-card {
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  color: #ffffff;
}

.avatar-section {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 20px;
  border: 3px solid rgba(255, 255, 255, 0.5);
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.default-avatar {
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 600;
}

.user-info {
  flex: 1;
}

.username {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 5px;
}

.role {
  font-size: 14px;
  opacity: 0.8;
}

.info-row {
  display: flex;
  justify-content: space-around;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.info-item {
  text-align: center;
}

.info-value {
  font-size: 28px;
  font-weight: 600;
}

.info-label {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 5px;
}

/* 功能菜单 */
.menu-card {
  background-color: #ffffff;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 职位列表 */
.jobs-section {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.empty-text {
  font-size: 14px;
  color: #999999;
  margin-bottom: 20px;
}

/* 职位卡片 */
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

.tag.salary {
  background-color: #e8f5e9;
  color: #388e3c;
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

/* 分页 */
.van-pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>