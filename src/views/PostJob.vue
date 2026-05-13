<template>
  <div class="post-job-container">
    <div class="header">
      <van-nav-bar title="发布职位" left-arrow @click="goBack">
      </van-nav-bar>
    </div>
    
    <div class="form-container">
      <van-form @submit="handleSubmit">
        <!-- 职位信息 -->
        <van-cell-group inset>
          <van-field
            v-model="form.title"
            name="title"
            label="职位名称"
            placeholder="请输入职位名称"
            required
          />
          <van-field
            v-model="form.salary"
            name="salary"
            label="薪资范围"
            placeholder="例如：15k-25k"
            required
          />
          <van-field
            v-model="form.city"
            name="city"
            label="工作地点"
            placeholder="请输入工作地点"
            required
          />
          <van-field
            v-model="form.experience"
            name="experience"
            label="经验要求"
            placeholder="例如：3-5年"
            required
          />
          <van-field
            v-model="form.education"
            name="education"
            label="学历要求"
            placeholder="例如：本科"
            required
          />
          
          <van-field
            v-model="form.jobType"
            name="jobType"
            label="工作类型"
            placeholder="例如：全职、兼职"
          />
          
          <van-field
            v-model="form.workType"
            name="workType"
            label="工作模式"
            placeholder="例如：双休、单休"
          />
        </van-cell-group>
        
        <!-- 公司信息 -->
        <van-cell-group inset>
          <van-field
            v-model="form.company"
            name="company"
            label="公司名称"
            placeholder="请输入公司名称"
            required
          />
          <van-field
            v-model="form.industry"
            name="industry"
            label="所属行业"
            placeholder="请输入行业"
            required
          />
          <van-field
            v-model="form.companySize"
            name="companySize"
            label="公司规模"
            placeholder="例如：100-500人"
          />
          <van-field
            v-model="form.companyType"
            name="companyType"
            label="公司类型"
            placeholder="例如：民营企业、外企"
          />
          <van-field
            v-model="form.companyLogo"
            name="companyLogo"
            label="公司Logo"
            placeholder="请输入Logo URL"
          />
          <van-field
            v-model="form.companyDesc"
            name="companyDesc"
            label="公司简介"
            placeholder="请输入公司简介"
            type="textarea"
            rows="3"
          />
        </van-cell-group>
        
        <!-- 职位描述 -->
        <van-cell-group inset>
          <van-field
            v-model="form.description"
            name="description"
            label="职位描述"
            placeholder="请输入职位描述"
            type="textarea"
            rows="4"
            required
          />
          <van-field
            v-model="form.requirements"
            name="requirements"
            label="任职要求"
            placeholder="请输入任职要求"
            type="textarea"
            rows="4"
            required
          />
        </van-cell-group>
        
        <!-- 福利待遇 -->
        <van-cell-group inset>
          <van-field
            v-model="form.benefits"
            name="benefits"
            label="福利待遇"
            placeholder="请输入福利待遇，用逗号分隔"
          />
        </van-cell-group>
        
        <!-- 联系人信息 -->
        <van-cell-group inset>
          <van-field
            v-model="form.contactName"
            name="contactName"
            label="联系人姓名"
            placeholder="请输入联系人姓名"
            required
          />
          <van-field
            v-model="form.contactPosition"
            name="contactPosition"
            label="联系人职位"
            placeholder="请输入联系人职位"
            required
          />
          <van-field
            v-model="form.contactPhone"
            name="contactPhone"
            label="联系电话"
            placeholder="请输入联系电话"
            required
          />
          <van-field
            v-model="form.contactEmail"
            name="contactEmail"
            label="联系邮箱"
            placeholder="请输入联系邮箱"
          />
        </van-cell-group>
        
        <!-- 提交按钮 -->
        <div class="submit-button">
          <van-button 
            type="primary" 
            native-type="submit" 
            :loading="isSubmitting"
            :disabled="isSubmitting"
            block
          >
            发布职位
          </van-button>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'PostJob',
  data() {
    return {
      isSubmitting: false,
      form: {
        // 职位信息
        title: '',
        salary: '',
        city: '',
        experience: '',
        education: '',
        jobType: '',
        workType: '',
        // 公司信息
        company: '',
        industry: '',
        companySize: '',
        companyType: '',
        companyLogo: '',
        companyDesc: '',
        // 职位描述
        description: '',
        requirements: '',
        // 福利待遇
        benefits: '',
        // 联系人信息
        contactName: '',
        contactPosition: '',
        contactPhone: '',
        contactEmail: ''
      }
    }
  },
  methods: {
    goBack() {
      this.$router.back();
    },
    handleSubmit() {
      // 表单验证
      if (!this.form.title) {
        showToast('请输入职位名称');
        return;
      }
      if (!this.form.salary) {
        showToast('请输入薪资范围');
        return;
      }
      if (!this.form.city) {
        showToast('请输入工作地点');
        return;
      }
      if (!this.form.company) {
        showToast('请输入公司名称');
        return;
      }
      if (!this.form.contactName) {
        showToast('请输入联系人姓名');
        return;
      }
      if (!this.form.contactPhone) {
        showToast('请输入联系电话');
        return;
      }
      
      this.isSubmitting = true;
      
      // 调用发布职位API
      import('../api/request').then(({ default: request }) => {
        request.post('/jobs', {
          title: this.form.title,
          salary: this.form.salary,
          city: this.form.city,
          experience: this.form.experience,
          education: this.form.education,
          jobType: this.form.jobType,
          workType: this.form.workType,
          company: this.form.company,
          industry: this.form.industry,
          companySize: this.form.companySize,
          companyType: this.form.companyType,
          companyLogo: this.form.companyLogo,
          companyDesc: this.form.companyDesc,
          description: this.form.description,
          requirements: this.form.requirements,
          benefits: this.form.benefits,
          contactName: this.form.contactName,
          contactPosition: this.form.contactPosition,
          contactPhone: this.form.contactPhone,
          contactEmail: this.form.contactEmail
        })
        .then(response => {
          showToast('发布成功');
          setTimeout(() => {
            this.$router.push('/employer');
          }, 1500);
        })
        .catch(error => {
          if (error.response && error.response.data) {
            showToast(error.response.data.message);
          } else {
            showToast('发布失败，请重试');
          }
        })
        .finally(() => {
          this.isSubmitting = false;
        });
      });
    }
  }
}
</script>

<style scoped>
.post-job-container {
  min-height: 100vh;
  background-color: #f0f2f5;
  padding-bottom: 30px;
}

.header {
  position: sticky;
  top: 0;
  z-index: 100;
}

.form-container {
  padding: 20px;
  padding-top: 80px;
}

.submit-button {
  margin-top: 20px;
}

.van-cell-group {
  margin-bottom: 20px;
}

.van-field__textarea {
  min-height: 100px;
}
</style>