<template>
  <div class="job-detail">
    <!-- 顶部导航栏 -->
    <div class="nav-bar">
      <div class="nav-left" @click="goBack">
        <van-icon name="arrow-left" class="back-icon" />
        <span class="nav-back-text">返回</span>
      </div>
      <h1 class="nav-title">职位详情</h1>
      <div class="nav-right">
        <van-icon 
          name="star" 
          :class="{ 'collected': isCollected }" 
          class="collect-icon"
          @click="toggleCollect"
        />
      </div>
    </div>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <van-loading type="spinner" color="#1976d2" size="48px" />
      <p>正在加载职位信息...</p>
    </div>
    
    <!-- 错误状态 -->
    <div v-else-if="!job" class="error-container">
      <div class="error-icon">
        <van-icon name="warning-circle" size="64px" color="#ff9800" />
      </div>
      <p class="error-title">职位信息不存在</p>
      <p class="error-desc">该职位可能已被删除或暂时下架</p>
      <van-button type="primary" @click="goBack" class="error-btn">返回首页</van-button>
    </div>
    
    <!-- 职位内容 -->
    <div v-else class="job-content-wrapper">
      <!-- 职位卡片 -->
      <div class="job-card">
        <div class="job-header-section">
          <div class="job-title-row">
            <h2 class="job-title">{{ job.title }}</h2>
            <span class="job-salary">{{ job.salary }}</span>
          </div>
          <div class="job-tags">
            <span class="tag tag-primary">{{ job.city || '不限城市' }}</span>
            <span class="tag tag-secondary">{{ job.experience || '不限经验' }}</span>
            <span class="tag tag-secondary">{{ job.education }}</span>
          </div>
        </div>
        
        <!-- 公司信息 -->
        <div class="company-card">
          <div class="company-logo-wrapper">
            <img :src="job.companyLogo" alt="公司logo" class="company-logo" v-if="job.companyLogo" />
            <div class="default-logo" v-else>{{ job.company.charAt(0) }}</div>
          </div>
          <div class="company-info">
            <h3 class="company-name">{{ job.company }}</h3>
            <div class="company-meta">
              <span class="meta-item">{{ job.industry }}</span>
              <span class="meta-divider">·</span>
              <span class="meta-item">{{ job.companySize || '规模未知' }}</span>
              <span class="meta-divider">·</span>
              <span class="meta-item">{{ job.companyType || '类型未知' }}</span>
            </div>
          </div>
          <van-icon name="arrow-right" class="company-arrow" />
        </div>
      </div>
      
      <!-- 职位详情 -->
      <div class="detail-card">
        <div class="detail-section">
          <div class="section-header">
            <van-icon name="file-text" class="section-icon" />
            <h3 class="section-title">职位描述</h3>
          </div>
          <div class="section-content">
            <p>{{ job.description || '暂无职位描述' }}</p>
          </div>
        </div>
        
        <div class="detail-section">
          <div class="section-header">
            <van-icon name="list-o" class="section-icon" />
            <h3 class="section-title">任职要求</h3>
          </div>
          <div class="section-content">
            <p>{{ job.requirements || '暂无任职要求' }}</p>
          </div>
        </div>
        
        <div class="detail-section">
          <div class="section-header">
            <van-icon name="map-marker" class="section-icon" />
            <h3 class="section-title">工作地点</h3>
          </div>
          <div class="location-content">
            <van-icon name="location" />
            <span>{{ job.location || job.city || '地点未知' }}</span>
          </div>
        </div>
        
        <div class="detail-section">
          <div class="section-header">
            <van-icon name="gift" class="section-icon" />
            <h3 class="section-title">福利待遇</h3>
          </div>
          <div class="welfare-list">
            <span 
              v-for="(welfare, index) in job.welfare" 
              :key="index" 
              class="welfare-item"
            >
              {{ welfare }}
            </span>
          </div>
        </div>
        
        <div class="detail-section">
          <div class="section-header">
            <van-icon name="info-o" class="section-icon" />
            <h3 class="section-title">基本信息</h3>
          </div>
          <div class="info-grid">
            <div class="info-row">
              <span class="info-label">工作类型</span>
              <span class="info-value">{{ job.workType }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">学历要求</span>
              <span class="info-value">{{ job.education }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">工作经验</span>
              <span class="info-value">{{ job.experience || '不限' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">职位类型</span>
              <span class="info-value">{{ job.jobType }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">发布时间</span>
              <span class="info-value">{{ job.publishTime || '未知' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">招聘状态</span>
              <span class="info-value status-tag" :class="getStatusClass(job.status)">
                {{ getStatusText(job.status) }}
              </span>
            </div>
          </div>
        </div>
        
        <!-- 公司简介 -->
        <div class="detail-section company-section">
          <div class="section-header">
            <van-icon name="building" class="section-icon" />
            <h3 class="section-title">公司简介</h3>
          </div>
          <div class="section-content">
            <p>{{ job.companyDesc || job.companyDescription || '暂无公司简介' }}</p>
          </div>
        </div>
        
        <!-- 联系方式 -->
        <div class="detail-section contact-section">
          <div class="section-header">
            <van-icon name="phone" class="section-icon" />
            <h3 class="section-title">联系方式</h3>
          </div>
          <div class="contact-list">
            <div class="contact-item">
              <van-icon name="user" class="contact-icon" />
              <div class="contact-info">
                <span class="contact-label">联系人</span>
                <span class="contact-value">{{ job.contactName }}</span>
              </div>
            </div>
            <div class="contact-item">
              <van-icon name="phone-o" class="contact-icon" />
              <div class="contact-info">
                <span class="contact-label">联系电话</span>
                <span class="contact-value">{{ job.contactPhone || job.phone }}</span>
              </div>
            </div>
            <div class="contact-item" v-if="job.contactEmail || job.email">
              <van-icon name="mail" class="contact-icon" />
              <div class="contact-info">
                <span class="contact-label">邮箱</span>
                <span class="contact-value">{{ job.contactEmail || job.email }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 底部操作栏 -->
      <div class="bottom-action-bar">
        <div class="action-left">
          <div class="action-item" @click="goBack">
            <van-icon name="arrow-left" />
            <span>返回</span>
          </div>
          <div class="action-item" @click="toggleCollect">
            <van-icon name="star" :class="{ 'collected': isCollected }" />
            <span>{{ isCollected ? '已收藏' : '收藏' }}</span>
          </div>
        </div>
        <!-- 使用原生按钮替代van-button -->
        <button class="apply-btn" @click="handleApplyClick">
          立即申请
        </button>
      </div>
    </div>
    
    <!-- 投递简历弹窗 -->
    <div class="modal-overlay" v-if="showApplyModal" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">投递简历</h3>
          <span class="close-icon" @click="closeModal">×</span>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label>姓名</label>
            <input v-model="resumeForm.name" type="text" placeholder="请输入您的姓名" />
          </div>
          <div class="form-group">
            <label>联系电话</label>
            <input v-model="resumeForm.phone" type="tel" placeholder="请输入手机号码" />
          </div>
          <div class="form-group">
            <label>邮箱地址</label>
            <input v-model="resumeForm.email" type="email" placeholder="请输入邮箱地址" />
          </div>
          <div class="form-group">
            <label>最高学历</label>
            <input v-model="resumeForm.education" type="text" placeholder="请输入最高学历" />
          </div>
          <div class="form-group">
            <label>工作经验</label>
            <input v-model="resumeForm.experience" type="text" placeholder="请输入工作经验，如：3年" />
          </div>
          <div class="form-group">
            <label>专业技能</label>
            <input v-model="resumeForm.skills" type="text" placeholder="请输入专业技能，用逗号分隔" />
          </div>
          <div class="form-group">
            <label>自我介绍</label>
            <textarea v-model="resumeForm.introduction" placeholder="请简要介绍自己的优势和特长" rows="4"></textarea>
          </div>
          
          <div class="upload-section">
            <h4 class="upload-title">上传简历附件（可选）</h4>
            <input type="file" accept="application/pdf,.doc,.docx" @change="handleFileUpload" />
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeModal">取消</button>
          <button class="submit-btn" @click="submitResume" :disabled="isSubmitting">
            {{ isSubmitting ? '提交中...' : '提交简历' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'JobDetail',
  data() {
    return {
      jobId: this.$route.params.id,
      job: null,
      loading: true,
      isCollected: false,
      showApplyModal: false,
      isSubmitting: false,
      resumeForm: {
        name: '',
        phone: '',
        email: '',
        education: '',
        experience: '',
        skills: '',
        introduction: '',
        files: []
      }
    }
  },
  mounted() {
    console.log('JobDetail mounted');
    this.fetchJobDetail();
    this.loadUserInfo();
  },
  methods: {
    // 获取职位详情
    fetchJobDetail() {
      this.loading = true;
      
      import('../api/request').then(({ default: request }) => {
        request.get(`/jobs/${this.jobId}`)
          .then(response => {
            this.job = response.data;
            if (this.job.benefits) {
              try {
                this.job.welfare = JSON.parse(this.job.benefits);
              } catch (e) {
                this.job.welfare = this.job.benefits.split(',');
              }
            } else {
              this.job.welfare = ['五险一金', '带薪年假', '年终奖金'];
            }
          })
          .catch(error => {
            console.error('获取职位详情失败:', error);
            this.job = null;
          })
          .finally(() => {
            this.loading = false;
          });
      });
    },
    
    // 加载用户信息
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
          const user = response.data;
          this.resumeForm.name = user.realName || user.username || '';
          this.resumeForm.phone = user.phone || '';
          this.resumeForm.email = user.email || '';
          this.resumeForm.education = user.education || '';
        })
        .catch(error => {
          console.error('获取用户信息失败:', error);
        });
      });
    },
    
    // 处理申请按钮点击
    handleApplyClick() {
      console.log('立即申请按钮被点击');
      this.showApplyModal = true;
      showToast({
        message: '弹窗已打开',
        icon: 'success',
        duration: 1500
      });
    },
    
    // 处理文件上传
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (file) {
        // 验证文件类型
        const validTypes = ['application/pdf', 'application/msword', 
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!validTypes.includes(file.type) && !file.name.match(/\.(pdf|doc|docx)$/i)) {
          showToast('请上传PDF或Word格式的简历');
          event.target.value = '';
          return;
        }
        // 验证文件大小（10MB）
        if (file.size > 10 * 1024 * 1024) {
          showToast('文件大小不能超过10MB');
          event.target.value = '';
          return;
        }
        this.resumeForm.files = [file];
        showToast('文件上传成功');
      }
    },
    
    // 提交简历
    submitResume() {
      console.log('提交简历');
      
      if (!this.resumeForm.name) {
        showToast('请输入姓名');
        return;
      }
      if (!this.resumeForm.phone) {
        showToast('请输入联系电话');
        return;
      }
      if (!/^1[3-9]\d{9}$/.test(this.resumeForm.phone)) {
        showToast('请输入正确的手机号码');
        return;
      }
      if (this.resumeForm.email && !/^[\w.-]+@[\w.-]+\.\w+$/.test(this.resumeForm.email)) {
        showToast('请输入正确的邮箱格式');
        return;
      }
      
      this.isSubmitting = true;
      
      import('../api/request').then(({ default: request }) => {
        request.post('/resumes', {
          jobId: this.jobId,
          name: this.resumeForm.name,
          phone: this.resumeForm.phone,
          email: this.resumeForm.email,
          education: this.resumeForm.education,
          experience: this.resumeForm.experience,
          skills: this.resumeForm.skills,
          introduction: this.resumeForm.introduction
        }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        })
        .then(response => {
          showToast({
            message: '投递成功！',
            icon: 'success',
            duration: 2000
          });
          setTimeout(() => {
            this.closeModal();
          }, 1500);
        })
        .catch(error => {
          if (error.response && error.response.data && error.response.data.message) {
            showToast(error.response.data.message);
          } else {
            showToast('投递失败，请重试');
          }
        })
        .finally(() => {
          this.isSubmitting = false;
        });
      });
    },
    
    // 关闭弹窗
    closeModal() {
      this.showApplyModal = false;
      this.resumeForm = {
        name: '',
        phone: '',
        email: '',
        education: '',
        experience: '',
        skills: '',
        introduction: '',
        files: []
      };
    },
    
    // 切换收藏
    toggleCollect() {
      this.isCollected = !this.isCollected;
      showToast({
        message: this.isCollected ? '收藏成功' : '已取消收藏',
        icon: this.isCollected ? 'success' : 'info',
        duration: 1500
      });
    },
    
    // 返回上一页
    goBack() {
      this.$router.back();
    },
    
    // 获取状态样式类
    getStatusClass(status) {
      switch(status) {
        case '招聘中':
        case 'active':
          return 'status-active';
        case '暂停招聘':
        case 'paused':
          return 'status-paused';
        case '已关闭':
        case 'closed':
          return 'status-closed';
        default:
          return 'status-active';
      }
    },
    
    // 获取状态文本
    getStatusText(status) {
      switch(status) {
        case 'active':
          return '招聘中';
        case 'paused':
          return '暂停招聘';
        case 'closed':
          return '已关闭';
        default:
          return status || '招聘中';
      }
    }
  }
}
</script>

<style scoped>
.job-detail {
  min-height: 100vh;
  background: linear-gradient(180deg, #1976d2 0%, #e3f2fd 100%);
  padding-bottom: 100px;
}

/* 导航栏 */
.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 56px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  z-index: 100;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #1976d2;
}

.back-icon {
  font-size: 20px;
}

.nav-back-text {
  font-size: 16px;
  font-weight: 500;
}

.nav-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.nav-right {
  width: 40px;
  display: flex;
  justify-content: flex-end;
}

.collect-icon {
  font-size: 22px;
  color: #999;
  cursor: pointer;
  transition: all 0.3s ease;
}

.collect-icon.collected {
  color: #ff9800;
}

/* 加载和错误状态 */
.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding-top: 100px;
}

.loading-container p {
  color: #666;
  font-size: 14px;
  margin-top: 20px;
}

.error-icon {
  margin-bottom: 20px;
}

.error-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0 0 10px 0;
}

.error-desc {
  font-size: 14px;
  color: #999;
  margin: 0 0 30px 0;
}

.error-btn {
  min-width: 120px;
}

/* 内容包装器 */
.job-content-wrapper {
  padding: 80px 16px 20px;
}

/* 职位卡片 */
.job-card {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.job-header-section {
  margin-bottom: 20px;
}

.job-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.job-title {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
  flex: 1;
}

.job-salary {
  font-size: 24px;
  font-weight: 700;
  color: #ff5252;
  white-space: nowrap;
}

.job-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.tag-primary {
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
  color: #fff;
}

.tag-secondary {
  background: #f5f5f5;
  color: #666;
}

/* 公司卡片 */
.company-card {
  display: flex;
  align-items: center;
  padding: 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.company-card:hover {
  background: #f1f5f9;
  transform: translateY(-2px);
}

.company-logo-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.company-logo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.default-logo {
  font-size: 24px;
  font-weight: 700;
  color: #1976d2;
}

.company-info {
  flex: 1;
}

.company-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 6px 0;
}

.company-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #666;
}

.meta-item {
  display: flex;
  align-items: center;
}

.meta-divider {
  color: #ccc;
}

.company-arrow {
  font-size: 18px;
  color: #999;
}

/* 详情卡片 */
.detail-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 14px;
}

.section-icon {
  width: 24px;
  height: 24px;
  color: #1976d2;
  margin-right: 10px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.section-content {
  font-size: 14px;
  line-height: 1.8;
  color: #4a4a4a;
}

.section-content p {
  margin: 0;
  white-space: pre-wrap;
}

/* 地点内容 */
.location-content {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #4a4a4a;
}

/* 福利列表 */
.welfare-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.welfare-item {
  padding: 8px 16px;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  color: #1976d2;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.info-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  color: #999;
}

.info-value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.status-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-active {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-paused {
  background: #fff3e0;
  color: #ef6c00;
}

.status-closed {
  background: #f5f5f5;
  color: #999;
}

/* 公司和联系部分 */
.company-section,
.contact-section {
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

/* 联系列表 */
.contact-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.contact-icon {
  width: 28px;
  height: 28px;
  color: #1976d2;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.contact-label {
  font-size: 12px;
  color: #999;
}

.contact-value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

/* 底部操作栏 */
.bottom-action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 -2px 15px rgba(0, 0, 0, 0.08);
  z-index: 100;
}

.action-left {
  display: flex;
  gap: 24px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  color: #666;
  font-size: 12px;
}

.action-item .van-icon {
  font-size: 20px;
}

.action-item .van-icon.collected {
  color: #ff9800;
}

.apply-btn {
  flex: 1;
  max-width: 200px;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 22px;
  margin-left: 20px;
  border: none;
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
}

.apply-btn:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 15px rgba(25, 118, 210, 0.4);
}

.apply-btn:active {
  transform: scale(0.98);
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  max-height: 85vh;
  background: #fff;
  border-radius: 20px 20px 0 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.close-icon {
  font-size: 28px;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  line-height: 1;
}

.close-icon:hover {
  color: #fff;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  box-sizing: border-box;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #1976d2;
}

.form-group textarea {
  resize: none;
}

.upload-section {
  margin-top: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #e3f2fd 0%, #f5f9ff 100%);
  border-radius: 12px;
  border: 2px dashed #90caf9;
}

.upload-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
}

.upload-section input[type="file"] {
  border: none;
  padding: 0;
  background: #fff;
  cursor: pointer;
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #f0f0f0;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
}

.cancel-btn,
.submit-btn {
  flex: 1;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 22px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn {
  background: #f5f5f5;
  color: #666;
}

.cancel-btn:hover {
  background: #e8e8e8;
}

.submit-btn {
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
  color: #fff;
}

.submit-btn:hover:not(:disabled) {
  transform: scale(1.02);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .job-content-wrapper {
    padding: 72px 12px 16px;
  }
  
  .job-card {
    padding: 20px;
  }
  
  .job-title {
    font-size: 20px;
  }
  
  .job-salary {
    font-size: 20px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .bottom-action-bar {
    padding: 0 12px;
  }
  
  .apply-btn {
    max-width: 160px;
  }
}
</style>