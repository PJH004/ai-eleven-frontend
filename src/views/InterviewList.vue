<template>
  <div class="interview-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>面试安排</h1>
      <van-button type="primary" @click="openCreateModal">+ 安排面试</van-button>
    </div>
    
    <!-- 统计卡片 -->
    <div class="stats-card">
      <div class="stat-item">
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">总面试</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">{{ stats.pending }}</div>
        <div class="stat-label">待面试</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">{{ stats.completed }}</div>
        <div class="stat-label">已完成</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">{{ stats.accepted }}</div>
        <div class="stat-label">已录取</div>
      </div>
    </div>
    
    <!-- 筛选栏 -->
    <div class="filter-bar">
      <van-tabs v-model="activeTab" @change="loadInterviews">
        <van-tab title="全部" name="all">全部</van-tab>
        <van-tab title="待面试" name="pending">待面试</van-tab>
        <van-tab title="进行中" name="interviewing">进行中</van-tab>
        <van-tab title="已完成" name="completed">已完成</van-tab>
      </van-tabs>
    </div>
    
    <!-- 面试列表 -->
    <div class="interview-list">
      <div v-for="interview in interviews" :key="interview.id" class="interview-card">
        <div class="interview-header">
          <div class="interview-job">{{ interview.jobTitle }}</div>
          <div class="interview-status" :class="interview.status">{{ getStatusText(interview.status) }}</div>
        </div>
        
        <div class="interview-content">
          <div class="candidate-info">
            <div class="avatar">{{ interview.jobseekerName.charAt(0).toUpperCase() }}</div>
            <div class="info">
              <div class="name">{{ interview.jobseekerName }}</div>
              <div class="contact">{{ interview.jobseekerPhone }} | {{ interview.jobseekerEmail }}</div>
            </div>
          </div>
          
          <div class="interview-detail">
            <div class="detail-item">
              <span class="label">🕐 时间：</span>
              <span>{{ formatDateTime(interview.interviewTime) }}</span>
            </div>
            <div class="detail-item">
              <span class="label">📍 地点：</span>
              <span>{{ interview.location || '未指定' }}</span>
            </div>
            <div class="detail-item" v-if="interview.address">
              <span class="label">🏠 地址：</span>
              <span>{{ interview.address }}</span>
            </div>
            <div class="detail-item" v-if="interview.interviewer">
              <span class="label">👤 面试官：</span>
              <span>{{ interview.interviewer }} ({{ interview.interviewerPhone }})</span>
            </div>
          </div>
          
          <div class="interview-notes" v-if="interview.notes">
            <div class="notes-title">备注</div>
            <div class="notes-content">{{ interview.notes }}</div>
          </div>
          
          <div v-if="interview.result" class="interview-result">
            <div class="result-title">面试结果</div>
            <div class="result-content" :class="interview.result">
              {{ getResultText(interview.result) }}
              <span v-if="interview.resultNotes">- {{ interview.resultNotes }}</span>
            </div>
          </div>
        </div>
        
        <div class="interview-actions">
          <van-button size="small" @click="openEditModal(interview)">编辑</van-button>
          <van-button size="small" type="primary" @click="openResultModal(interview)" v-if="interview.status !== 'completed'">录入结果</van-button>
          <van-button size="small" type="danger" @click="deleteInterview(interview.id)">删除</van-button>
        </div>
      </div>
      
      <div v-if="interviews.length === 0" class="empty-state">
        <div class="empty-icon">📅</div>
        <div class="empty-text">暂无面试安排</div>
      </div>
    </div>
    
    <!-- 分页 -->
    <div class="pagination" v-if="totalPages > 1">
      <van-pagination v-model="currentPage" :total-items="totalItems" :items-per-page="pageSize" @change="loadInterviews" />
    </div>
    
    <!-- 创建面试弹窗 -->
    <van-dialog v-model:show="showCreateModal" title="安排面试" show-cancel-button>
      <div class="form-group">
        <label>简历ID</label>
        <van-field v-model="createForm.resumeId" type="number" placeholder="请输入简历ID" />
      </div>
      <div class="form-group">
        <label>面试时间</label>
        <van-field v-model="createForm.interviewTime" type="datetime-local" placeholder="选择面试时间" />
      </div>
      <div class="form-group">
        <label>面试地点（线上/线下）</label>
        <van-field v-model="createForm.location" placeholder="例如：腾讯会议、公司会议室" />
      </div>
      <div class="form-group">
        <label>详细地址</label>
        <van-field v-model="createForm.address" placeholder="请输入详细地址" />
      </div>
      <div class="form-group">
        <label>面试官</label>
        <van-field v-model="createForm.interviewer" placeholder="请输入面试官姓名" />
      </div>
      <div class="form-group">
        <label>面试官电话</label>
        <van-field v-model="createForm.interviewerPhone" placeholder="请输入面试官电话" />
      </div>
      <div class="form-group">
        <label>备注</label>
        <van-field v-model="createForm.notes" type="textarea" placeholder="请输入备注信息" rows="3" />
      </div>
      <template #footer>
        <van-button @click="closeCreateModal">取消</van-button>
        <van-button type="primary" @click="handleCreate" :loading="isSubmitting">创建</van-button>
      </template>
    </van-dialog>
    
    <!-- 编辑面试弹窗 -->
    <van-dialog v-model:show="showEditModal" title="编辑面试" show-cancel-button>
      <div class="form-group">
        <label>面试时间</label>
        <van-field v-model="editForm.interviewTime" type="datetime-local" />
      </div>
      <div class="form-group">
        <label>面试地点</label>
        <van-field v-model="editForm.location" placeholder="例如：腾讯会议、公司会议室" />
      </div>
      <div class="form-group">
        <label>详细地址</label>
        <van-field v-model="editForm.address" placeholder="请输入详细地址" />
      </div>
      <div class="form-group">
        <label>面试官</label>
        <van-field v-model="editForm.interviewer" placeholder="请输入面试官姓名" />
      </div>
      <div class="form-group">
        <label>面试官电话</label>
        <van-field v-model="editForm.interviewerPhone" placeholder="请输入面试官电话" />
      </div>
      <div class="form-group">
        <label>备注</label>
        <van-field v-model="editForm.notes" type="textarea" rows="3" />
      </div>
      <template #footer>
        <van-button @click="closeEditModal">取消</van-button>
        <van-button type="primary" @click="handleEdit" :loading="isSubmitting">保存</van-button>
      </template>
    </van-dialog>
    
    <!-- 面试结果弹窗 -->
    <van-dialog v-model:show="showResultModal" title="录入面试结果" show-cancel-button>
      <div class="form-group">
        <label>面试结果</label>
        <van-radio-group v-model="resultForm.result">
          <van-radio name="accepted">录取</van-radio>
          <van-radio name="rejected">未录取</van-radio>
          <van-radio name="waitlist">待定</van-radio>
        </van-radio-group>
      </div>
      <div class="form-group">
        <label>评价备注</label>
        <van-field v-model="resultForm.resultNotes" type="textarea" placeholder="请输入面试评价" rows="4" />
      </div>
      <template #footer>
        <van-button @click="closeResultModal">取消</van-button>
        <van-button type="primary" @click="handleResult" :loading="isSubmitting">确认</van-button>
      </template>
    </van-dialog>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'InterviewList',
  data() {
    return {
      interviews: [],
      currentPage: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 0,
      activeTab: 'all',
      stats: {
        total: 0,
        pending: 0,
        interviewing: 0,
        completed: 0,
        accepted: 0,
        rejected: 0
      },
      isSubmitting: false,
      showCreateModal: false,
      showEditModal: false,
      showResultModal: false,
      createForm: {
        resumeId: '',
        interviewTime: '',
        location: '',
        address: '',
        interviewer: '',
        interviewerPhone: '',
        notes: ''
      },
      editForm: {
        id: null,
        interviewTime: '',
        location: '',
        address: '',
        interviewer: '',
        interviewerPhone: '',
        notes: ''
      },
      resultForm: {
        interviewId: null,
        result: '',
        resultNotes: ''
      }
    }
  },
  mounted() {
    this.loadInterviews();
    this.loadStats();
  },
  methods: {
    loadInterviews() {
      const status = this.activeTab === 'all' ? '' : this.activeTab;
      const page = this.currentPage - 1;
      
      import('../api/request').then(({ default: request }) => {
        request.get('/interviews/employer', {
          params: {
            page: page,
            size: this.pageSize,
            status: status
          }
        })
        .then(response => {
          const data = response.data;
          this.interviews = data.content || data || [];
          this.totalItems = data.totalElements || this.interviews.length;
          this.totalPages = data.totalPages || 1;
        })
        .catch(error => {
          console.error('获取面试列表失败:', error);
          showToast('获取面试列表失败');
        });
      });
    },
    
    loadStats() {
      import('../api/request').then(({ default: request }) => {
        request.get('/interviews/employer/stats')
        .then(response => {
          this.stats = response.data;
        })
        .catch(error => {
          console.error('获取统计数据失败:', error);
        });
      });
    },
    
    getStatusText(status) {
      const statusMap = {
        'pending': '待面试',
        'interviewing': '进行中',
        'completed': '已完成',
        'accepted': '已录取',
        'rejected': '已拒绝'
      };
      return statusMap[status] || status;
    },
    
    getResultText(result) {
      const resultMap = {
        'accepted': '✅ 录取',
        'rejected': '❌ 未录取',
        'waitlist': '⏳ 待定'
      };
      return resultMap[result] || result;
    },
    
    formatDateTime(dateTimeStr) {
      if (!dateTimeStr) return '';
      const date = new Date(dateTimeStr.replace('T', ' '));
      return date.toLocaleString('zh-CN');
    },
    
    openCreateModal() {
      this.createForm = {
        resumeId: '',
        interviewTime: '',
        location: '',
        address: '',
        interviewer: '',
        interviewerPhone: '',
        notes: ''
      };
      this.showCreateModal = true;
    },
    
    closeCreateModal() {
      this.showCreateModal = false;
    },
    
    handleCreate() {
      if (!this.createForm.resumeId) {
        showToast('请输入简历ID');
        return;
      }
      if (!this.createForm.interviewTime) {
        showToast('请选择面试时间');
        return;
      }
      
      this.isSubmitting = true;
      
      import('../api/request').then(({ default: request }) => {
        request.post('/interviews', {
          resumeId: parseInt(this.createForm.resumeId),
          interviewTime: this.createForm.interviewTime,
          location: this.createForm.location,
          address: this.createForm.address,
          interviewer: this.createForm.interviewer,
          interviewerPhone: this.createForm.interviewerPhone,
          notes: this.createForm.notes
        })
        .then(response => {
          showToast('创建成功');
          this.closeCreateModal();
          this.loadInterviews();
          this.loadStats();
        })
        .catch(error => {
          console.error('创建失败:', error);
          showToast(error.response?.data?.message || '创建失败');
        })
        .finally(() => {
          this.isSubmitting = false;
        });
      });
    },
    
    openEditModal(interview) {
      this.editForm = {
        id: interview.id,
        interviewTime: interview.interviewTime.replace(' ', 'T'),
        location: interview.location,
        address: interview.address,
        interviewer: interview.interviewer,
        interviewerPhone: interview.interviewerPhone,
        notes: interview.notes
      };
      this.showEditModal = true;
    },
    
    closeEditModal() {
      this.showEditModal = false;
    },
    
    handleEdit() {
      if (!this.editForm.interviewTime) {
        showToast('请选择面试时间');
        return;
      }
      
      this.isSubmitting = true;
      
      import('../api/request').then(({ default: request }) => {
        request.put(`/interviews/${this.editForm.id}`, {
          interviewTime: this.editForm.interviewTime,
          location: this.editForm.location,
          address: this.editForm.address,
          interviewer: this.editForm.interviewer,
          interviewerPhone: this.editForm.interviewerPhone,
          notes: this.editForm.notes
        })
        .then(response => {
          showToast('更新成功');
          this.closeEditModal();
          this.loadInterviews();
        })
        .catch(error => {
          console.error('更新失败:', error);
          showToast(error.response?.data?.message || '更新失败');
        })
        .finally(() => {
          this.isSubmitting = false;
        });
      });
    },
    
    openResultModal(interview) {
      this.resultForm = {
        interviewId: interview.id,
        result: '',
        resultNotes: ''
      };
      this.showResultModal = true;
    },
    
    closeResultModal() {
      this.showResultModal = false;
    },
    
    handleResult() {
      if (!this.resultForm.result) {
        showToast('请选择面试结果');
        return;
      }
      
      this.isSubmitting = true;
      
      import('../api/request').then(({ default: request }) => {
        request.patch(`/interviews/${this.resultForm.interviewId}/result`, {
          result: this.resultForm.result,
          resultNotes: this.resultForm.resultNotes
        })
        .then(response => {
          showToast('结果已录入');
          this.closeResultModal();
          this.loadInterviews();
          this.loadStats();
        })
        .catch(error => {
          console.error('录入失败:', error);
          showToast(error.response?.data?.message || '录入失败');
        })
        .finally(() => {
          this.isSubmitting = false;
        });
      });
    },
    
    deleteInterview(id) {
      if (!confirm('确定要删除这个面试安排吗？')) {
        return;
      }
      
      import('../api/request').then(({ default: request }) => {
        request.delete(`/interviews/${id}`)
        .then(response => {
          showToast('删除成功');
          this.loadInterviews();
          this.loadStats();
        })
        .catch(error => {
          console.error('删除失败:', error);
          showToast(error.response?.data?.message || '删除失败');
        });
      });
    }
  }
}
</script>

<style scoped>
.interview-container {
  padding: 20px;
  padding-top: 80px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
}

.stats-card {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.stat-item {
  flex: 1;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #1976d2;
}

.stat-label {
  font-size: 14px;
  color: #666666;
  margin-top: 5px;
}

.filter-bar {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.interview-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.interview-card {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.interview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

.interview-job {
  font-size: 18px;
  font-weight: 600;
  color: #333333;
}

.interview-status {
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 500;
}

.interview-status.pending {
  background-color: #fff3e0;
  color: #f57c00;
}

.interview-status.interviewing {
  background-color: #e3f2fd;
  color: #1976d2;
}

.interview-status.completed {
  background-color: #e8f5e9;
  color: #388e3c;
}

.interview-status.accepted {
  background-color: #e8f5e9;
  color: #388e3c;
}

.interview-status.rejected {
  background-color: #ffebee;
  color: #d32f2f;
}

.interview-content {
  margin-bottom: 15px;
}

.candidate-info {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #1976d2;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 600;
  margin-right: 15px;
}

.info .name {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
}

.info .contact {
  font-size: 14px;
  color: #666666;
  margin-top: 4px;
}

.interview-detail {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 15px;
}

.detail-item {
  font-size: 14px;
  color: #666666;
}

.detail-item .label {
  font-weight: 500;
}

.interview-notes {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 15px;
}

.notes-title {
  font-size: 14px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 5px;
}

.notes-content {
  font-size: 14px;
  color: #666666;
}

.interview-result {
  background-color: #e8f5e9;
  border-radius: 8px;
  padding: 12px;
}

.result-title {
  font-size: 14px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 5px;
}

.result-content {
  font-size: 14px;
  font-weight: 500;
}

.result-content.accepted {
  color: #388e3c;
}

.result-content.rejected {
  color: #d32f2f;
}

.result-content.waitlist {
  color: #f57c00;
}

.interview-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background-color: #ffffff;
  border-radius: 12px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.empty-text {
  font-size: 16px;
  color: #999999;
}

.pagination {
  margin-top: 20px;
  text-align: center;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 5px;
}
</style>