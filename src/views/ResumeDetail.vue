<template>
  <div class="resume-detail-container">
    <div class="header">
      <van-nav-bar title="简历详情" left-arrow @click="goBack">
      </van-nav-bar>
    </div>
    
    <div v-if="loading" class="loading-container">
      <van-loading type="spinner" color="#1976d2" size="48px" />
      <p>加载中...</p>
    </div>
    
    <div v-else-if="!resume" class="error-container">
      <van-icon name="warning-circle" size="48px" color="#ff9800" />
      <p>简历信息不存在</p>
      <van-button type="primary" @click="goBack">返回</van-button>
    </div>
    
    <div v-else class="content">
      <!-- 求职者基本信息 -->
      <div class="info-card">
        <div class="avatar-section">
          <div class="avatar">
            {{ resume.name?.charAt(0)?.toUpperCase() || '求' }}
          </div>
          <div class="basic-info">
            <h2 class="name">{{ resume.name }}</h2>
            <div class="meta">
              <span>{{ resume.education || '学历不限' }}</span>
              <span class="divider">|</span>
              <span>{{ resume.experience || '经验不限' }}</span>
            </div>
          </div>
          <div class="status-badge" :class="resume.status">
            {{ getStatusText(resume.status) }}
          </div>
        </div>
      </div>
      
      <!-- 联系方式 -->
      <div class="contact-card">
        <h3 class="card-title">联系方式</h3>
        <div class="contact-list">
          <div class="contact-item">
            <van-icon name="phone" />
            <span>{{ resume.phone }}</span>
          </div>
          <div class="contact-item" v-if="resume.email">
            <van-icon name="email" />
            <span>{{ resume.email }}</span>
          </div>
        </div>
      </div>
      
      <!-- 投递职位 -->
      <div class="job-card">
        <h3 class="card-title">投递职位</h3>
        <div class="job-info">
          <div class="job-title">{{ resume.jobTitle }}</div>
          <div class="company-name">{{ resume.companyName }}</div>
          <div class="apply-time">投递时间：{{ formatTime(resume.createTime) }}</div>
        </div>
      </div>
      
      <!-- 专业技能 -->
      <div class="skills-card">
        <h3 class="card-title">专业技能</h3>
        <div class="skills-list">
          <span v-for="skill in getSkills(resume.skills)" :key="skill" class="skill-tag">{{ skill }}</span>
        </div>
      </div>
      
      <!-- 自我介绍 -->
      <div class="intro-card">
        <h3 class="card-title">自我介绍</h3>
        <div class="introduction">
          {{ resume.introduction || '暂无自我介绍' }}
        </div>
      </div>
      
      <!-- 备注 -->
      <div class="comment-card" v-if="resume.employerComment">
        <h3 class="card-title">招聘者备注</h3>
        <div class="comment-content">
          {{ resume.employerComment }}
        </div>
      </div>
      
      <!-- 操作栏 -->
      <div class="action-bar">
        <van-button type="default" @click="updateStatus('viewed')">标记已查看</van-button>
        <van-button type="primary" @click="updateStatus('contacted')">联系求职者</van-button>
        <van-button type="warning" @click="updateStatus('interviewed')">安排面试</van-button>
        <van-button type="danger" @click="updateStatus('rejected')">拒绝</van-button>
      </div>
      
      <!-- 添加备注弹窗 -->
      <van-popup v-model="showCommentModal" position="bottom" :style="{ height: '40%' }">
        <div class="comment-modal">
          <div class="modal-header">
            <h3>添加备注</h3>
            <van-icon name="cross" @click="showCommentModal = false" class="close-icon" />
          </div>
          <div class="modal-body">
            <van-field
              v-model="commentText"
              name="comment"
              label="备注内容"
              placeholder="请输入备注"
              type="textarea"
              rows="4"
            />
          </div>
          <div class="modal-footer">
            <van-button type="default" @click="showCommentModal = false">取消</van-button>
            <van-button type="primary" @click="submitComment">保存</van-button>
          </div>
        </div>
      </van-popup>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'ResumeDetail',
  data() {
    return {
      resumeId: this.$route.params.id,
      resume: null,
      loading: true,
      showCommentModal: false,
      commentText: ''
    }
  },
  mounted() {
    this.fetchResume();
  },
  methods: {
    goBack() {
      this.$router.back();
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
      return skills.split(',');
    },
    formatTime(time) {
      if (!time) return '未知';
      const date = new Date(time);
      return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
    },
    fetchResume() {
      this.loading = true;
      
      import('../api/request').then(({ default: request }) => {
        request.get(`/api/resumes/${this.resumeId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        })
        .then(response => {
          this.resume = response.data;
        })
        .catch(error => {
          console.error('获取简历详情失败:', error);
          if (error.response && error.response.data) {
            showToast(error.response.data.message);
          }
        })
        .finally(() => {
          this.loading = false;
        });
      });
    },
    updateStatus(status) {
      import('../api/request').then(({ default: request }) => {
        request.patch(`/api/resumes/${this.resumeId}/status`, { status }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        })
        .then(response => {
          showToast('操作成功');
          this.resume.status = status;
        })
        .catch(error => {
          showToast('操作失败');
        });
      });
    },
    submitComment() {
      if (!this.commentText.trim()) {
        showToast('请输入备注内容');
        return;
      }
      
      import('../api/request').then(({ default: request }) => {
        request.patch(`/api/resumes/${this.resumeId}/comment`, { comment: this.commentText }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        })
        .then(response => {
          showToast('备注添加成功');
          this.resume.employerComment = this.commentText;
          this.showCommentModal = false;
          this.commentText = '';
        })
        .catch(error => {
          showToast('添加失败');
        });
      });
    }
  }
}
</script>

<style scoped>
.resume-detail-container {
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
  padding-bottom: 120px;
}

/* 加载和错误状态 */
.loading-container, .error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 20px;
}

.loading-container p, .error-container p {
  margin-top: 20px;
  color: #999999;
}

/* 信息卡片 */
.info-card {
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  color: #ffffff;
}

.avatar-section {
  display: flex;
  align-items: center;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 600;
  margin-right: 20px;
}

.basic-info {
  flex: 1;
}

.name {
  font-size: 28px;
  font-weight: 600;
  margin: 0 0 10px 0;
}

.meta {
  font-size: 14px;
  opacity: 0.9;
}

.divider {
  margin: 0 10px;
  opacity: 0.5;
}

.status-badge {
  font-size: 12px;
  padding: 6px 14px;
  border-radius: 20px;
  font-weight: 500;
}

.status-badge.pending {
  background-color: rgba(255, 255, 255, 0.3);
}

.status-badge.viewed {
  background-color: rgba(255, 255, 255, 0.2);
}

.status-badge.contacted {
  background-color: #4caf50;
}

.status-badge.interviewed {
  background-color: #ff9800;
}

.status-badge.rejected {
  background-color: #f44336;
}

/* 通用卡片样式 */
.contact-card, .job-card, .skills-card, .intro-card, .comment-card {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 15px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

/* 联系方式 */
.contact-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.contact-item {
  display: flex;
  align-items: center;
  font-size: 16px;
  color: #333333;
}

.contact-item van-icon {
  margin-right: 10px;
  color: #1976d2;
}

/* 投递职位 */
.job-info {
  font-size: 14px;
}

.job-title {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 5px;
}

.company-name {
  color: #666666;
  margin-bottom: 10px;
}

.apply-time {
  color: #999999;
  font-size: 12px;
}

/* 专业技能 */
.skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.skill-tag {
  font-size: 13px;
  padding: 6px 14px;
  background-color: #e3f2fd;
  color: #1976d2;
  border-radius: 20px;
}

/* 自我介绍 */
.introduction {
  font-size: 14px;
  color: #666666;
  line-height: 1.8;
}

/* 备注 */
.comment-content {
  font-size: 14px;
  color: #666666;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

/* 操作栏 */
.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 10px;
  padding: 15px 20px;
  background-color: #ffffff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

.action-bar van-button {
  flex: 1;
}

/* 备注弹窗 */
.comment-modal {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.close-icon {
  font-size: 24px;
  color: #999999;
}

.modal-body {
  flex: 1;
  padding: 20px;
}

.modal-footer {
  display: flex;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid #f0f0f0;
}

.modal-footer van-button {
  flex: 1;
}
</style>