<template>
  <div class="home">
    <h1>AI简历求职助手</h1>
    
    <!-- 分类筛选栏 -->
    <div class="filter-bar">
      <div class="filter-section">
        <label>行业</label>
        <van-dropdown-menu>
          <van-dropdown-item v-model="selectedIndustry" :options="industryOptions" />
        </van-dropdown-menu>
      </div>
      <div class="filter-section">
        <label>类别</label>
        <van-dropdown-menu>
          <van-dropdown-item v-model="selectedCategory" :options="categoryOptions" />
        </van-dropdown-menu>
      </div>
      <div class="filter-section">
        <label>学历</label>
        <van-dropdown-menu>
          <van-dropdown-item v-model="selectedEducation" :options="educationOptions" />
        </van-dropdown-menu>
      </div>
      <div class="filter-section">
        <label>薪资</label>
        <van-dropdown-menu>
          <van-dropdown-item v-model="selectedSalary" :options="salaryOptions" />
        </van-dropdown-menu>
      </div>
      <van-button type="primary" size="small" @click="resetFilters" class="reset-btn">重置</van-button>
    </div>
    
    <!-- 招聘信息列表 -->
    <div class="job-list">
      <van-loading v-if="loading" type="spinner" color="#1976d2" class="loading-spinner" />
      <div v-else-if="currentJobs.length === 0" class="empty-state">
        <van-icon name="search" size="48px" color="#c0c4cc" />
        <p>暂无符合条件的招聘信息</p>
      </div>
      <div v-else v-for="job in currentJobs" :key="job.id" class="job-card" @click="goToJobDetail(job.id)">
        <div class="job-header">
          <h2 class="job-title">{{ job.title }}</h2>
          <span class="job-salary">{{ job.salary }}</span>
        </div>
        <div class="job-company">{{ job.company }}</div>
        <div class="job-info">
          <span class="job-industry">{{ job.industry }}</span>
          <span class="job-category">{{ job.jobType }}</span>
          <span class="job-education">{{ job.education }}</span>
          <span class="job-work-type">{{ job.workType }}</span>
        </div>
        <div class="job-welfare">
          <span v-for="welfare in job.benefits" :key="welfare" class="welfare-tag">{{ welfare }}</span>
        </div>
        <div class="job-contact">
          <div class="contact-item">
            <van-icon name="user" />
            <span>{{ job.contactName }}</span>
          </div>
          <div class="contact-item">
            <van-icon name="phone" />
            <span>{{ job.contactPhone }}</span>
          </div>
        </div>
        <div class="job-detail-link">
          <van-icon name="arrow-right" />
          <span>查看详情</span>
        </div>
      </div>
    </div>
    
    <!-- 分页 -->
    <div class="pagination" v-if="!loading && totalJobs > 0">
      <van-pagination
        v-model:current-page="displayPage"
        :total-items="totalJobs"
        :items-per-page="pageSize"
        @change="handlePageChange"
      />
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'Home',
  data() {
    return {
      // 筛选条件
      selectedIndustry: '',
      selectedCategory: '',
      selectedEducation: '',
      selectedSalary: '',
      
      // 分页
      currentPage: 0,
      pageSize: 15,
      totalJobs: 0,
      
      // 下拉菜单选项
      industryOptions: [
        { text: '全部行业', value: '' },
        { text: '互联网', value: '互联网' },
        { text: '金融', value: '金融' },
        { text: '教育', value: '教育' },
        { text: '医疗', value: '医疗' },
        { text: '制造业', value: '制造业' },
        { text: '房地产', value: '房地产' },
        { text: '零售', value: '零售' },
        { text: '物流', value: '物流' },
        { text: '咨询', value: '咨询' },
        { text: '广告', value: '广告' },
        { text: '媒体', value: '媒体' }
      ],
      categoryOptions: [
        { text: '全部类别', value: '' },
        { text: '技术', value: '技术' },
        { text: '销售', value: '销售' },
        { text: '运营', value: '运营' },
        { text: '设计', value: '设计' },
        { text: '市场', value: '市场' },
        { text: '产品', value: '产品' },
        { text: '财务', value: '财务' },
        { text: '人力', value: '人力' },
        { text: '行政', value: '行政' },
        { text: '客服', value: '客服' },
        { text: '法务', value: '法务' }
      ],
      educationOptions: [
        { text: '全部学历', value: '' },
        { text: '本科', value: '本科' },
        { text: '大专', value: '大专' },
        { text: '硕士', value: '硕士' },
        { text: '博士', value: '博士' },
        { text: '不限', value: '不限' }
      ],
      salaryOptions: [
        { text: '全部薪资', value: '' },
        { text: '0-3000', value: '0-3000' },
        { text: '3000-8000', value: '3000-8000' },
        { text: '8000-15000', value: '8000-15000' },
        { text: '15000-100000', value: '15000-100000' },
        { text: '10万以上', value: '10万以上' }
      ],
      
      // 招聘数据
      jobs: [],
      loading: false
    }
  },
  mounted() {
    this.fetchJobs();
  },
  watch: {
    selectedIndustry() {
      this.currentPage = 0;
      this.fetchJobs();
    },
    selectedCategory() {
      this.currentPage = 0;
      this.fetchJobs();
    },
    selectedEducation() {
      this.currentPage = 0;
      this.fetchJobs();
    },
    selectedSalary() {
      this.currentPage = 0;
      this.fetchJobs();
    }
  },
  computed: {
    // 当前页的工作列表
    currentJobs() {
      return this.jobs;
    },
    // 显示用的页码（1-based）
    displayPage: {
      get() {
        return this.currentPage + 1;
      },
      set(val) {
        this.currentPage = val - 1;
      }
    }
  },
  methods: {
    // 从API获取招聘数据
    fetchJobs() {
      this.loading = true;
      
      import('../api/request').then(({ default: request }) => {
        request.get('/jobs', {
          params: {
            page: this.currentPage,
            size: this.pageSize,
            industry: this.selectedIndustry || null,
            jobType: this.selectedCategory || null,
            education: this.selectedEducation || null,
            salary: this.selectedSalary || null
          }
        })
        .then(response => {
          const pageData = response.data;
          const jobsList = pageData.content || pageData;
          
          // 如果当前页没有数据但总数据数大于0，说明超出范围了
          if (jobsList.length === 0 && pageData.totalElements > 0) {
            // 先更新总数据数
            this.totalJobs = pageData.totalElements;
            // 显示提示
            showToast({
              message: '已经是最后一页了',
              duration: 2000,
              position: 'middle'
            });
            // 回到最后一页
            const totalPages = Math.ceil(pageData.totalElements / this.pageSize);
            this.currentPage = totalPages - 1;
            // 重新获取最后一页的数据
            this.fetchJobs();
            return;
          }
          
          this.jobs = jobsList.map(job => {
            if (job.benefits) {
              try {
                job.benefits = JSON.parse(job.benefits);
              } catch (e) {
                job.benefits = job.benefits.split(',');
              }
            } else {
              job.benefits = [];
            }
            return job;
          });
          this.totalJobs = pageData.totalElements || jobsList.length;
        })
        .catch(error => {
          console.error('获取招聘信息失败:', error);
        })
        .finally(() => {
          this.loading = false;
        });
      });
    },
    
    // 重置筛选条件
    resetFilters() {
      this.selectedIndustry = '';
      this.selectedCategory = '';
      this.selectedEducation = '';
      this.selectedSalary = '';
      this.currentPage = 0;
      this.fetchJobs();
    },
    
    // 分页变化处理
    handlePageChange(page) {
      // 计算总页数
      const totalPages = Math.ceil(this.totalJobs / this.pageSize);
      
      // 如果已经是最后一页，点击下一页时提示
      if (page > totalPages) {
        // 使用 van-toast 显示提示
        this.$toast('已经是最后一页了');
        return;
      }
      
      // van-pagination是1-based，转换为0-based
      this.currentPage = page - 1;
      this.fetchJobs();
    },
    
    // 跳转到职位详情页
    goToJobDetail(jobId) {
      this.$router.push(`/job/${jobId}`);
    }
  }
}
</script>

<style scoped>
.home {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  padding-top: 80px; /* 为顶部导航栏留出空间 */
}

h1 {
  text-align: center;
  color: #1976d2;
  margin-bottom: 30px;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 30px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-section label {
  font-weight: 500;
  color: #333;
  white-space: nowrap;
}

.reset-btn {
  margin-left: auto;
  align-self: center;
}

/* 招聘信息列表 */
.job-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 30px;
  min-height: 400px;
}

.loading-spinner {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: #909399;
}

.empty-state p {
  margin-top: 10px;
  font-size: 14px;
}

.job-card {
  padding: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.job-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.job-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.job-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.job-salary {
  font-size: 16px;
  font-weight: 600;
  color: #f44336;
}

.job-company {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.job-info {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 15px;
  font-size: 14px;
  color: #666;
}

.job-welfare {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 15px;
}

.welfare-tag {
  padding: 4px 12px;
  background-color: #e3f2fd;
  color: #1976d2;
  border-radius: 12px;
  font-size: 12px;
}

.job-contact {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #333;
  margin-bottom: 15px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.job-detail-link {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;
  font-size: 14px;
  color: #1976d2;
  cursor: pointer;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
}

.job-card {
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.job-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .home {
    padding: 10px;
  }
  
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-section {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .reset-btn {
    margin-left: 0;
    align-self: stretch;
  }
  
  .job-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .job-info {
    flex-direction: column;
    gap: 5px;
  }
  
  .job-contact {
    flex-direction: column;
    gap: 10px;
  }
}
</style>