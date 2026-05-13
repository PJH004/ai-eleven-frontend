<template>
  <div class="ai-resume-container">
    <h1>AI简历生成</h1>
    
    <div class="resume-generator">
      <van-form @submit="generateResume">
        <van-field
          v-model="resumeForm.position"
          name="position"
          label="目标岗位"
          placeholder="请输入目标岗位"
          required
        />
        
        <van-field
          v-model="resumeForm.personalInfo"
          name="personalInfo"
          label="个人信息"
          type="textarea"
          placeholder="请输入个人信息（姓名、性别、联系方式等）"
          :rows="3"
          required
        />
        
        <van-field
          v-model="resumeForm.experience"
          name="experience"
          label="工作经历"
          type="textarea"
          placeholder="请输入工作经历（公司、职位、职责等）"
          :rows="4"
          required
        />
        
        <van-field
          v-model="resumeForm.education"
          name="education"
          label="教育背景"
          type="textarea"
          placeholder="请输入教育背景（学校、专业、学历等）"
          :rows="3"
          required
        />
        
        <van-field
          v-model="resumeForm.skills"
          name="skills"
          label="技能"
          type="textarea"
          placeholder="请输入技能（专业技能、证书等）"
          :rows="3"
          required
        />
        
        <van-field
          v-model="resumeForm.outputFormat"
          name="outputFormat"
          label="输出格式"
          placeholder="请选择输出格式"
        >
          <template #right>
            <van-popup v-model:show="formatPopupShow" round position="bottom">
              <van-picker
                show-toolbar
                title="选择输出格式"
                :columns="formatOptions"
                @confirm="(value) => {
                  resumeForm.outputFormat = value[0];
                  formatPopupShow = false;
                }"
                @cancel="formatPopupShow = false"
              />
            </van-popup>
            <van-button type="text" @click="formatPopupShow = true">选择</van-button>
          </template>
        </van-field>
        
        <div class="form-actions">
          <van-button type="primary" native-type="submit" :loading="resumeLoading" class="generate-btn">
            生成简历
          </van-button>
        </div>
      </van-form>
      
      <!-- 简历生成结果 -->
      <div v-if="resumeResult" class="resume-result">
        <h2>生成结果</h2>
        <div class="result-content" v-html="resumeResult"></div>
        <div class="result-actions">
          <van-button type="primary" @click="downloadPDF" class="download-btn">
            下载PDF
          </van-button>
          <van-button type="default" @click="downloadWord" class="download-btn">
            下载Word
          </van-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'AIResume',
  data() {
    return {
      // 简历生成表单
      resumeForm: {
        position: '',
        personalInfo: '',
        experience: '',
        education: '',
        skills: '',
        outputFormat: 'Markdown'
      },
      formatOptions: ['纯文本', 'Markdown', '分模块简历'],
      formatPopupShow: false,
      resumeLoading: false,
      resumeResult: ''
    }
  },
  methods: {
    // 生成简历
    generateResume() {
      this.resumeLoading = true;
      
      import('../api/request').then(({ default: request }) => {
        request.post('/resume/generate', this.resumeForm)
          .then(response => {
            this.resumeResult = response.data;
            showToast('简历生成成功');
          })
          .catch(error => {
            console.error('生成简历失败:', error);
            showToast('生成简历失败，请重试');
          })
          .finally(() => {
            this.resumeLoading = false;
          });
      });
    },
    
    // 下载PDF
    downloadPDF() {
      import('../api/request').then(({ default: request }) => {
        request.post('/resume/download/pdf', this.resumeForm, {
          responseType: 'blob'
        })
          .then(response => {
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'resume.pdf');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast('PDF下载成功');
          })
          .catch(error => {
            console.error('下载PDF失败:', error);
            showToast('下载PDF失败，请重试');
          });
      });
    },
    
    // 下载Word
    downloadWord() {
      import('../api/request').then(({ default: request }) => {
        request.post('/resume/download/word', this.resumeForm, {
          responseType: 'blob'
        })
          .then(response => {
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'resume.docx');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast('Word下载成功');
          })
          .catch(error => {
            console.error('下载Word失败:', error);
            showToast('下载Word失败，请重试');
          });
      });
    }
  }
}
</script>

<style scoped>
.ai-resume-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
  padding-top: 80px; /* 为顶部导航栏留出空间 */
}

h1 {
  text-align: center;
  color: #1976d2;
  margin-bottom: 30px;
}

.resume-generator {
  background-color: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.form-actions {
  margin-top: 30px;
  display: flex;
  justify-content: center;
}

.generate-btn {
  width: 200px;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
}

.resume-result {
  margin-top: 30px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.resume-result h2 {
  color: #333;
  margin-bottom: 15px;
}

.result-content {
  white-space: pre-wrap;
  line-height: 1.6;
  margin-bottom: 20px;
  padding: 15px;
  background-color: #ffffff;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.result-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.download-btn {
  flex: 1;
  max-width: 150px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .ai-resume-container {
    padding: 10px;
  }
  
  .resume-generator {
    padding: 15px;
  }
}
</style>