<template>
  <div class="employer-company-container">
    <div class="header">
      <van-nav-bar title="公司信息" left-arrow @click="goBack">
      </van-nav-bar>
    </div>
    
    <div class="content">
      <!-- 操作按钮 -->
      <div class="action-buttons">
        <van-button type="primary" size="small" @click="openSelectCompany">
          选择已有公司
        </van-button>
        <van-button type="success" size="small" @click="openCreateCompany">
          创建新公司
        </van-button>
      </div>
      
      <!-- 当前公司信息显示 -->
      <div v-if="currentCompany.id" class="company-info">
        <van-cell-group title="当前公司信息">
          <van-cell title="公司ID" :value="currentCompany.id" />
          <van-cell title="公司名称" :value="currentCompany.name" />
          <van-cell title="公司简介" :value="currentCompany.description" />
          <van-cell title="公司Logo">
            <template #value>
              <img v-if="currentCompany.logo" :src="currentCompany.logo" class="company-logo" />
              <span v-else>未设置</span>
            </template>
          </van-cell>
          <van-cell title="公司地址" :value="currentCompany.address" />
          <van-cell title="所属行业" :value="currentCompany.industryType" />
          <van-cell title="公司规模" :value="currentCompany.companySize" />
          <van-cell title="公司类型" :value="currentCompany.companyType" />
          <van-cell title="联系人" :value="currentCompany.contact" />
          <van-cell title="联系电话" :value="currentCompany.contactPhone" />
          <van-cell title="联系邮箱" :value="currentCompany.contactEmail" />
          <van-cell title="公司网站" :value="currentCompany.websiteUrl" />
          <van-cell title="营业执照" :value="currentCompany.businessLicense" />
          <van-cell title="状态" :value="currentCompany.status" />
        </van-cell-group>
        
        <div class="edit-button">
          <van-button type="primary" block @click="openEditCompany">
            编辑公司信息
          </van-button>
        </div>
      </div>
      
      <div v-else class="no-company">
        <van-empty description="暂未选择公司，请选择已有公司或创建新公司" />
      </div>
    </div>
    
    <!-- 选择公司弹窗 -->
    <van-dialog v-model:show="showSelectCompany" title="选择已有公司" show-cancel-button>
      <van-field
        v-model="selectCompanyId"
        label="公司ID"
        placeholder="请输入公司ID"
        type="digit"
      />
      <template #footer>
        <van-button @click="closeSelectCompany">取消</van-button>
        <van-button type="primary" @click="handleSelectCompany">确定</van-button>
      </template>
    </van-dialog>
    
    <!-- 创建公司弹窗 -->
    <van-dialog v-model:show="showCreateCompany" title="创建新公司" show-cancel-button>
        <van-field
          v-model="createForm.name"
          name="name"
          label="公司名称"
          placeholder="请输入公司名称"
        />
        <van-field
          v-model="createForm.description"
          name="description"
          label="公司简介"
          placeholder="请输入公司简介"
          type="textarea"
          rows="2"
        />
        <van-field
          v-model="createForm.logo"
          name="logo"
          label="公司Logo"
          placeholder="请输入Logo URL"
        />
        <van-field
          v-model="createForm.address"
          name="address"
          label="公司地址"
          placeholder="请输入公司地址"
        />
        <van-field
          v-model="createForm.industryType"
          name="industryType"
          label="所属行业"
          placeholder="请输入所属行业"
        />
        <van-field
          v-model="createForm.companySize"
          name="companySize"
          label="公司规模"
          placeholder="例如：100-500人"
        />
        <van-field
          v-model="createForm.companyType"
          name="companyType"
          label="公司类型"
          placeholder="例如：民营企业、外企"
        />
        <van-field
          v-model="createForm.contact"
          name="contact"
          label="联系人"
          placeholder="请输入联系人"
        />
        <van-field
          v-model="createForm.contactPhone"
          name="contactPhone"
          label="联系电话"
          placeholder="请输入联系电话"
        />
        <van-field
          v-model="createForm.contactEmail"
          name="contactEmail"
          label="联系邮箱"
          placeholder="请输入联系邮箱"
        />
        <van-field
          v-model="createForm.websiteUrl"
          name="websiteUrl"
          label="公司网站"
          placeholder="请输入公司网站URL"
        />
        <van-field
          v-model="createForm.businessLicense"
          name="businessLicense"
          label="营业执照"
          placeholder="请输入营业执照号"
        />
        <template #footer>
          <van-button @click="closeCreateCompany">取消</van-button>
          <van-button type="primary" @click="handleCreateCompany" :loading="isSubmitting">创建</van-button>
        </template>
    </van-dialog>
    
    <!-- 编辑公司弹窗 -->
    <van-dialog v-model:show="showEditCompany" title="编辑公司信息" show-cancel-button>
      <van-form @submit="handleUpdateCompany">
        <van-field
          v-model="editForm.name"
          name="name"
          label="公司名称"
          placeholder="请输入公司名称"
          required
        />
        <van-field
          v-model="editForm.description"
          name="description"
          label="公司简介"
          placeholder="请输入公司简介"
          type="textarea"
          rows="2"
        />
        <van-field
          v-model="editForm.logo"
          name="logo"
          label="公司Logo"
          placeholder="请输入Logo URL"
        />
        <van-field
          v-model="editForm.address"
          name="address"
          label="公司地址"
          placeholder="请输入公司地址"
          required
        />
        <van-field
          v-model="editForm.industryType"
          name="industryType"
          label="所属行业"
          placeholder="请输入所属行业"
        />
        <van-field
          v-model="editForm.companySize"
          name="companySize"
          label="公司规模"
          placeholder="例如：100-500人"
        />
        <van-field
          v-model="editForm.companyType"
          name="companyType"
          label="公司类型"
          placeholder="例如：民营企业、外企"
        />
        <van-field
          v-model="editForm.contact"
          name="contact"
          label="联系人"
          placeholder="请输入联系人"
          required
        />
        <van-field
          v-model="editForm.contactPhone"
          name="contactPhone"
          label="联系电话"
          placeholder="请输入联系电话"
          required
        />
        <van-field
          v-model="editForm.contactEmail"
          name="contactEmail"
          label="联系邮箱"
          placeholder="请输入联系邮箱"
        />
        <van-field
          v-model="editForm.websiteUrl"
          name="websiteUrl"
          label="公司网站"
          placeholder="请输入公司网站URL"
        />
        <van-field
          v-model="editForm.businessLicense"
          name="businessLicense"
          label="营业执照"
          placeholder="请输入营业执照号"
        />
        <template #footer>
          <van-button @click="closeEditCompany">取消</van-button>
          <van-button type="primary" native-type="submit" :loading="isSubmitting">保存</van-button>
        </template>
      </van-form>
    </van-dialog>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'EmployerCompany',
  data() {
    return {
      showSelectCompany: false,
      showCreateCompany: false,
      showEditCompany: false,
      isSubmitting: false,
      selectCompanyId: '',
      currentCompany: {
        id: null,
        name: '',
        description: '',
        logo: '',
        address: '',
        industryType: '',
        companySize: '',
        companyType: '',
        contact: '',
        contactPhone: '',
        contactEmail: '',
        websiteUrl: '',
        businessLicense: '',
        status: ''
      },
      createForm: {
        name: '',
        description: '',
        logo: '',
        address: '',
        industryType: '',
        companySize: '',
        companyType: '',
        contact: '',
        contactPhone: '',
        contactEmail: '',
        websiteUrl: '',
        businessLicense: ''
      },
      editForm: {
        name: '',
        description: '',
        logo: '',
        address: '',
        industryType: '',
        companySize: '',
        companyType: '',
        contact: '',
        contactPhone: '',
        contactEmail: '',
        websiteUrl: '',
        businessLicense: ''
      }
    }
  },
  mounted() {
    this.loadCurrentCompany();
  },
  methods: {
    goBack() {
      this.$router.back();
    },
    
    // 加载当前公司信息
    loadCurrentCompany() {
      import('../api/request').then(({ default: request }) => {
        request.get('/employer/company')
        .then(response => {
          console.log('获取公司信息:', response.data);
          const data = response.data;
          this.currentCompany = {
            id: data.id,
            name: data.name || '',
            description: data.description || '',
            logo: data.logo || '',
            address: data.address || '',
            industryType: data.industryType || '',
            companySize: data.companySize || '',
            companyType: data.companyType || '',
            contact: data.contact || '',
            contactPhone: data.contactPhone || '',
            contactEmail: data.contactEmail || '',
            websiteUrl: data.websiteUrl || '',
            businessLicense: data.businessLicense || '',
            status: data.status || ''
          };
        })
        .catch(error => {
          console.error('获取公司信息失败:', error);
          showToast('获取公司信息失败');
        });
      });
    },
    
    // 打开选择公司弹窗
    openSelectCompany() {
      this.selectCompanyId = '';
      this.showSelectCompany = true;
    },
    
    // 关闭选择公司弹窗
    closeSelectCompany() {
      this.selectCompanyId = '';
      this.showSelectCompany = false;
    },
    
    // 处理选择公司
    handleSelectCompany() {
      console.log('选择公司ID:', this.selectCompanyId);
      
      if (!this.selectCompanyId || this.selectCompanyId.trim() === '') {
        showToast('请输入公司ID');
        return;
      }
      
      const companyId = parseInt(this.selectCompanyId);
      if (isNaN(companyId)) {
        showToast('请输入有效的公司ID');
        return;
      }
      
      console.log('准备发送请求，公司ID:', companyId);
      console.log('Token:', localStorage.getItem('token'));
      
      import('../api/request').then(({ default: request }) => {
        console.log('request对象:', request);
        console.log('发送POST请求到: /employer/company/switch');
        request.post('/employer/company/switch', { companyId: companyId })
        .then(response => {
          console.log('切换公司成功:', response);
          console.log('响应数据:', response.data);
          showToast('切换成功');
          this.closeSelectCompany();
          this.loadCurrentCompany();
        })
        .catch(error => {
          console.error('切换公司失败:', error);
          console.error('错误详情:', JSON.stringify(error, null, 2));
          if (error.response) {
            console.error('响应状态:', error.response.status);
            console.error('响应数据:', error.response.data);
            showToast(error.response.data?.message || '切换失败');
          } else if (error.message) {
            showToast(error.message);
          } else {
            showToast('切换失败，请重试');
          }
        });
      }).catch(importError => {
        console.error('导入request模块失败:', importError);
        showToast('请求模块加载失败');
      });
    },
    
    // 打开创建公司弹窗
    openCreateCompany() {
      this.resetCreateForm();
      this.showCreateCompany = true;
    },
    
    // 关闭创建公司弹窗
    closeCreateCompany() {
      this.resetCreateForm();
      this.showCreateCompany = false;
    },
    
    // 处理创建公司
    handleCreateCompany() {
      console.log('创建公司:', JSON.stringify(this.createForm, null, 2));
      console.log('Token:', localStorage.getItem('token'));
      
      // 验证必填字段
      if (!this.createForm.name || this.createForm.name.trim() === '') {
        console.log('验证失败：公司名称为空');
        showToast('请输入公司名称');
        return;
      }
      if (!this.createForm.address || this.createForm.address.trim() === '') {
        console.log('验证失败：公司地址为空');
        showToast('请输入公司地址');
        return;
      }
      if (!this.createForm.contact || this.createForm.contact.trim() === '') {
        console.log('验证失败：联系人为空');
        showToast('请输入联系人');
        return;
      }
      if (!this.createForm.contactPhone || this.createForm.contactPhone.trim() === '') {
        console.log('验证失败：联系电话为空');
        showToast('请输入联系电话');
        return;
      }
      
      console.log('所有验证通过，准备发送请求');
      this.isSubmitting = true;
      
      import('../api/request').then(({ default: request }) => {
        console.log('发送POST请求到: /employer/company');
        request.post('/employer/company', this.createForm)
        .then(response => {
          console.log('创建公司成功:', response);
          console.log('响应数据:', response.data);
          showToast('创建成功');
          this.closeCreateCompany();
          this.loadCurrentCompany();
        })
        .catch(error => {
          console.error('创建公司失败:', error);
          console.error('错误详情:', JSON.stringify(error, null, 2));
          if (error.response) {
            console.error('响应状态:', error.response.status);
            console.error('响应数据:', error.response.data);
            showToast(error.response.data?.message || '创建失败');
          } else if (error.message) {
            showToast(error.message);
          } else {
            showToast('创建失败，请重试');
          }
        })
        .finally(() => {
          this.isSubmitting = false;
        });
      }).catch(importError => {
        console.error('导入request模块失败:', importError);
        showToast('请求模块加载失败');
      });
    },
    
    // 打开编辑公司弹窗
    openEditCompany() {
      this.editForm = { ...this.currentCompany };
      this.showEditCompany = true;
    },
    
    // 关闭编辑公司弹窗
    closeEditCompany() {
      this.showEditCompany = false;
    },
    
    // 处理更新公司
    handleUpdateCompany() {
      console.log('更新公司:', this.editForm);
      
      // 验证必填字段
      if (!this.editForm.name || this.editForm.name.trim() === '') {
        showToast('请输入公司名称');
        return;
      }
      if (!this.editForm.address || this.editForm.address.trim() === '') {
        showToast('请输入公司地址');
        return;
      }
      if (!this.editForm.contact || this.editForm.contact.trim() === '') {
        showToast('请输入联系人');
        return;
      }
      if (!this.editForm.contactPhone || this.editForm.contactPhone.trim() === '') {
        showToast('请输入联系电话');
        return;
      }
      
      this.isSubmitting = true;
      
      import('../api/request').then(({ default: request }) => {
        request.put('/employer/company', this.editForm)
        .then(response => {
          console.log('更新公司成功:', response.data);
          showToast('更新成功');
          this.closeEditCompany();
          this.loadCurrentCompany();
        })
        .catch(error => {
          console.error('更新公司失败:', error);
          if (error.response && error.response.data) {
            showToast(error.response.data.message || '更新失败');
          } else if (error.message) {
            showToast(error.message);
          } else {
            showToast('更新失败，请重试');
          }
        })
        .finally(() => {
          this.isSubmitting = false;
        });
      });
    },
    
    // 重置创建表单
    resetCreateForm() {
      this.createForm = {
        name: '',
        description: '',
        logo: '',
        address: '',
        industryType: '',
        companySize: '',
        companyType: '',
        contact: '',
        contactPhone: '',
        contactEmail: '',
        websiteUrl: '',
        businessLicense: ''
      };
    }
  }
}
</script>

<style scoped>
.employer-company-container {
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

.action-buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.action-buttons .van-button {
  flex: 1;
}

.company-info {
  margin-top: 20px;
}

.company-logo {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.edit-button {
  margin-top: 20px;
}

.no-company {
  margin-top: 50px;
}

.van-dialog {
  max-height: 70vh;
  overflow-y: auto;
}

.van-field {
  margin-bottom: 10px;
}
</style>