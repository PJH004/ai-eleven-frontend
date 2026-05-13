<template>
  <div class="resume-list-container">
    <div class="header">
      <van-nav-bar title="简历管理" left-arrow @click="goBack">
      </van-nav-bar>
    </div>
    
    <div class="content">
      <!-- 筛选栏 -->
      <div class="filter-bar">
        <van-dropdown-menu>
          <van-dropdown-item v-model="filterJob" :options="jobOptions">职位</van-dropdown-item>
          <van-dropdown-item v-model="filterStatus" :options="statusOptions">状态</van-dropdown-item>
        </van-dropdown-menu>
      </div>
      
      <!-- 统计卡片 -->
      <div class="stats-card">
        <div class="stat-item">
          <div class="stat-value">{{ totalCount }}</div>
          <div class="stat-label">全部简历</div>
        </div>
        <div class="stat-item">
          <div class="stat-value pending">{{ pendingCount }}</div>
          <div class="stat-label">待查看</div>
        </div>
        <div class="stat-item">
          <div class="stat-value viewed">{{ viewedCount }}</div>
          <div class="stat-label">已查看</div>
        </div>
        <div class="stat-item">
          <div class="stat-value contacted">{{ contactedCount }}</div>
          <div class="stat-label">已联系</div>
        </div>
      </div>
      
      <!-- 简历列表 -->
      <div v-if="resumes.length === 0" class="empty-state">
        <div class="empty-icon">📄</div>
        <div class="empty-text">暂无简历</div>
      </div>
      
      <div v-else class="resume-list">
        <div v-for="resume in resumes" :key="resume.id" class="resume-card" @click="goToDetail(resume.id)">
          <div class="resume-header">
            <div class="resume-avatar">
              {{ resume.name?.charAt(0)?.toUpperCase() || '求' }}
            </div>
            <div class="resume-basic">
              <h3 class="resume-name">{{ resume.name }}</h3>
              <div class="resume-meta">
                <span>{{ resume.education || '学历不限' }}</span>
                <span class="divider">|</span>
                <span>{{ resume.experience || '经验不限' }}</span>
              </div>
            </div>
            <div class="resume-status" :class="resume.status">
              {{ getStatusText(resume.status) }}
            </div>
          </div>
          
          <div class="resume-info">
            <div class="job-info">
              <van-icon name="briefcase" size="14" />
              <span>{{ resume.jobTitle }}</span>
              <span class="company">{{ resume.companyName }}</span>
            </div>
            <div class="contact-info">
              <van-icon name="phone" size="14" />
              <span>{{ resume.phone }}</span>
            </div>
          </div>
          
          <div class="resume-skills">
            <span v-for="skill in getSkills(resume.skills)" :key="skill" class="skill-tag">{{ skill }}</span>
          </div>
          
          <div class="resume-footer">
            <span class="time">{{ formatTime(resume.createTime) }}</span>
            <van-button type="text" size="small" @click.stop="contactResume(resume.id)">联系TA</van-button>
          </div>
        </div>
      </div>
      
      <!-- 分页 -->
      <van-pagination 
        v-if="totalPages > 1"
        v-model="currentPage" 
        :total-items="totalItems" 
        :items-per-page="pageSize"
        @change="loadResumes"
      />
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'ResumeList',
  data() {
    return {
      resumes: [],
      currentPage: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 0,
      totalCount: 0,
      pendingCount: 0,
      viewedCount: 0,
      contactedCount: 0,
      filterJob: 0,
      filterStatus: 0,
      jobOptions: [{ text: '全部职位', value: 0 }],
      statusOptions: [
        { text: '全部状态', value: 0 },
        { text: '待查看', value: 'pending' },
        { text: '已查看', value: 'viewed' },
        { text: '已联系', value: 'contacted' },
        { text: '已面试', value: 'interviewed' },
        { text: '已拒绝', value: 'rejected' }
      ]
    }
  },
  mounted() {
    this.loadJobs();
    this.loadResumes();
  },
  watch: {
    filterJob() {
      this.currentPage = 1;
      this.loadResumes();
    },
    filterStatus() {
      this.currentPage = 1;
      this.loadResumes();
    }
  },
  methods: {
    goBack() {
      this.$router.back();
    },
    goToDetail(id) {
      this.$router.push(`/resume/${id}`);
    },
    getStatusText(status) {
      const statusMap = {
        pending: '待查看',
        viewed: '已查看',
        contacted: '已联系',
        interviewed: '已面试',
        rejected: '已拒绝'
      };
      return statusMap[status] || status;
    },
    getSkills(skills) {
      if (!skills) return [];
      return skills.split(',').slice(0, 3);
    },
    formatTime(time) {
      if (!time) return '未知';
      const date = new Date(time);
      return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
    },
    loadJobs() {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      import('../api/request').then(({ default: request }) => {
        request.get('/jobs/employer?page=0&size=100', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        .then(response => {
          const jobs = response.data.content;
          jobs.forEach(job => {
            this.jobOptions.push({ text: job.title, value: job.id });
          });
        })
        .catch(error => {
          console.error('获取职位列表失败:', error);
        });
      });
    },
    loadResumes() {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      let url = `/resumes/employer?page=${this.currentPage - 1}&size=${this.pageSize}`;
      
      if (this.filterJob > 0) {
        url += `&jobId=${this.filterJob}`;
      }
      if (this.filterStatus !== 0) {
        url += `&status=${this.filterStatus}`;
      }
      
      import('../api/request').then(({ default: request }) => {
        request.get(url)
        .then(response => {
          this.resumes = response.data.content;
          this.totalItems = response.data.totalElements;
          this.totalPages = response.data.totalPages;
          this.updateStats();
        })
        .catch(error => {
          console.error('获取简历列表失败:', error);
          showToast('获取简历列表失败');
        });
      });
    },
    updateStats() {
      this.totalCount = this.resumes.length;
      this.pendingCount = this.resumes.filter(r => r.status === 'pending').length;
      this.viewedCount = this.resumes.filter(r => r.status === 'viewed').length;
      this.contactedCount = this.resumes.filter(r => r.status === 'contacted').length;
    },
    contactResume(id) {
      import('../api/request').then(({ default: request }) => {
        request.patch(`/resumes/${id}/status`, { status: 'contacted' })
        .then(response => {
          showToast('已标记为联系');
          this.loadResumes();
        })
        .catch(error => {
          showToast('操作失败');
        });
      });
    }
  }
}
</script>

<style scoped>
.resume-list-container {
  min-height: 100vh;
  background-color: #f0f2f5;
}

.header {
  position: sticky;
  top: 0;
  z-index: 100;
}

.content {
  padding: 20px;
  padding-top: 80px;
}

/* 筛选栏 */
.filter-bar {
  margin-bottom: 20px;
}

/* 统计卡片 */
.stats-card {
  display: flex;
  justify-content: space-around;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #333333;
}

.stat-value.pending {
  color: #1976d2;
}

.stat-value.viewed {
  color: #666666;
}

.stat-value.contacted {
  color: #388e3c;
}

.stat-label {
  font-size: 12px;
  color: #999999;
  margin-top: 5px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty-text {
  font-size: 16px;
  color: #999999;
}

/* 简历列表 */
.resume-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.resume-card {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: box-shadow 0.3s ease;
}

.resume-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.resume-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.resume-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 20px;
  font-weight: 600;
  margin-right: 15px;
}

.resume-basic {
  flex: 1;
}

.resume-name {
  font-size: 18px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 5px 0;
}

.resume-meta {
  font-size: 14px;
  color: #666666;
}

.divider {
  margin: 0 8px;
  color: #dddddd;
}

.resume-status {
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 500;
}

.resume-status.pending {
  background-color: #e3f2fd;
  color: #1976d2;
}

.resume-status.viewed {
  background-color: #f5f5f5;
  color: #666666;
}

.resume-status.contacted {
  background-color: #e8f5e9;
  color: #388e3c;
}

.resume-status.interviewed {
  background-color: #fff3e0;
  color: #f57c00;
}

.resume-status.rejected {
  background-color: #ffebee;
  color: #d32f2f;
}

.resume-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-size: 14px;
  color: #666666;
}

.job-info {
  display: flex;
  align-items: center;
}

.job-info span {
  margin-right: 8px;
}

.job-info .company {
  color: #999999;
}

.contact-info {
  display: flex;
  align-items: center;
}

.resume-skills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 15px;
}

.skill-tag {
  font-size: 12px;
  padding: 4px 10px;
  background-color: #f0f4f8;
  color: #4a5568;
  border-radius: 4px;
}

.resume-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.time {
  font-size: 12px;
  color: #999999;
}

/* 分页 */
.van-pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>