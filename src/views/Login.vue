<template>
  <div class="login-container">
    <div class="login-left">
      <div class="left-content">
        <div class="logo-container">
          <div class="logo">
            <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="30" cy="30" r="28" fill="white" fill-opacity="0.3"/>
              <path d="M20 25L30 20L40 25L30 30L20 25Z" fill="#1976D2"/>
              <path d="M20 35L30 30L40 35L30 40L20 35Z" fill="#1976D2"/>
              <path d="M25 15L30 10L35 15L30 20L25 15Z" fill="#1976D2"/>
              <path d="M25 45L30 40L35 45L30 50L25 45Z" fill="#1976D2"/>
            </svg>
          </div>
        </div>
        <h1>AI简历求职助手</h1>
        <p>智能赋能求职，开启职业新篇章</p>
        <div class="illustration">
          <div class="ai-illustration">
            <div class="ai-brain"></div>
            <div class="resume-icon"></div>
            <div class="job-icon"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="login-right">
      <div class="login-form">
        <h2>欢迎登录</h2>
        <div class="identity-selector">
          <van-button 
            v-for="identity in identities" 
            :key="identity.value"
            :type="selectedIdentity === identity.value ? 'primary' : 'default'"
            :class="['identity-btn']"
            @click="selectedIdentity = identity.value"
          >
            {{ identity.label }}
          </van-button>
        </div>
        <van-form @submit="handleLogin">
          <van-field
            v-model="form.username"
            name="username"
            label="账号"
            placeholder="请输入账号"
            :error-message="errors.username"
            required
          />
          <van-field
            v-model="form.password"
            name="password"
            label="密码"
            :type="showPassword ? 'text' : 'password'"
            placeholder="请输入密码"
            :error-message="errors.password"
            required
          >
            <template #right>
              <van-icon 
                :name="showPassword ? 'eye-off' : 'eye'" 
                @click="showPassword = !showPassword"
                class="toggle-password"
              />
            </template>
          </van-field>
          <div v-if="form.password" class="password-strength">
            <div class="strength-bar">
              <div class="strength-indicator" :class="passwordStrengthClass"></div>
            </div>
            <div class="strength-text">{{ passwordStrengthText }}</div>
          </div>
          <div class="form-options">
            <van-checkbox v-model="form.remember">记住我</van-checkbox>
            <van-button type="text" @click="forgotPassword" class="forgot-password">忘记密码？</van-button>
          </div>
          <van-button 
            type="primary" 
            native-type="submit" 
            :loading="isSubmitting" 
            :disabled="isSubmitting"
            class="login-btn"
          >
            登录
          </van-button>
        </van-form>
        <div class="register-link">
          <span>还没有账号？</span>
          <van-button type="text" @click="goToRegister">立即注册</van-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useUserStore } from '../store/user';
import { showToast } from 'vant';

export default {
  name: 'Login',
  setup() {
    const userStore = useUserStore();
    return {
      userStore
    };
  },
  data() {
    return {
      form: {
        username: '',
        password: '',
        remember: false
      },
      selectedIdentity: 'jobseeker',
      identities: [
        { label: '求职者', value: 'jobseeker' },
        { label: '招聘者', value: 'recruiter' },
        { label: '管理员', value: 'admin' }
      ],
      showPassword: false,
      isSubmitting: false,
      errors: {
        username: '',
        password: ''
      },
      passwordStrength: 0,
      passwordStrengthText: '',
      passwordStrengthClass: ''
    }
  },
  computed: {
    // 计算属性可以根据密码强度动态计算样式类
  },
  watch: {
    'form.password': {
      handler(val) {
        this.checkPasswordStrength(val);
      },
      immediate: true
    }
  },
  methods: {
    checkPasswordStrength(password) {
      let strength = 0;
      
      // 检查密码长度
      if (password && password.length >= 8) strength += 1;
      // 检查是否包含数字
      if (password && /[0-9]/.test(password)) strength += 1;
      // 检查是否包含小写字母
      if (password && /[a-z]/.test(password)) strength += 1;
      // 检查是否包含大写字母
      if (password && /[A-Z]/.test(password)) strength += 1;
      // 检查是否包含特殊字符
      if (password && /[^A-Za-z0-9]/.test(password)) strength += 1;
      
      this.passwordStrength = strength;
      
      // 设置密码强度文本和样式类
      switch (strength) {
        case 0:
        case 1:
          this.passwordStrengthText = '密码强度：弱';
          this.passwordStrengthClass = 'weak';
          break;
        case 2:
        case 3:
          this.passwordStrengthText = '密码强度：中等';
          this.passwordStrengthClass = 'medium';
          break;
        case 4:
        case 5:
          this.passwordStrengthText = '密码强度：强';
          this.passwordStrengthClass = 'strong';
          break;
        default:
          this.passwordStrengthText = '';
          this.passwordStrengthClass = '';
      }
    },
    validateForm() {
      let isValid = true;
      this.errors = {
        username: '',
        password: ''
      };
      
      if (!this.form.username.trim()) {
        this.errors.username = '请输入账号';
        isValid = false;
      }
      
      if (!this.form.password) {
        this.errors.password = '请输入密码';
        isValid = false;
      }
      
      return isValid;
    },
    handleLogin() {
      if (!this.validateForm()) {
        return;
      }
      
      this.isSubmitting = true;
      
      // 清除旧的token，避免影响新登录
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('role');
      
      // 调用登录API
      import('../api/request').then(({ default: request }) => {
        request.post('/auth/login', {
          username: this.form.username,
          password: this.form.password,
          role: this.selectedIdentity
        })
        .then(response => {
          // 登录成功，保存token到Pinia store
          this.userStore.setUserInfo(
            response.data.token,
            response.data.username,
            response.data.role
          );
          // 调试：打印保存后的localStorage
          console.log('登录成功，保存的角色:', localStorage.getItem('role'));
          console.log('localStorage完整内容:', localStorage);
          // 根据角色跳转到不同的首页
          const role = response.data.role;
          let redirectPath = '/home';
          if (role === 'recruiter') {
            redirectPath = '/employer';
          } else if (role === 'admin') {
            redirectPath = '/admin';
          }
          // 强制刷新页面，确保导航栏能正确读取角色
          window.location.href = redirectPath;
        })
        .catch(error => {
          // 登录失败，显示错误信息
          if (error.response && error.response.data) {
            showToast(error.response.data.message);
          } else {
            showToast('登录失败，请重试');
          }
        })
        .finally(() => {
          this.isSubmitting = false;
        });
      });
    },
    goToRegister() {
      // 跳转到注册页面
      this.$router.push('/register');
    },
    forgotPassword() {
      // 忘记密码逻辑
      const username = prompt('请输入您的账号');
      if (username) {
        import('../api/request').then(({ default: request }) => {
          request.post('/auth/forgot-password', {
            username: username
          })
          .then(response => {
            showToast(response.message);
          })
          .catch(error => {
            if (error.response && error.response.data) {
              showToast(error.response.data.message);
            } else {
              showToast('操作失败，请重试');
            }
          });
        });
      }
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  height: 100vh;
  width: 100%;
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, #64b5f6 0%, #1976d2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  position: relative;
  overflow: hidden;
}

.login-left::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
  animation: gridMove 20s linear infinite;
}

@keyframes gridMove {
  0% {
    transform: translate(0, 0);
  }
  100% {
    transform: translate(20px, 20px);
  }
}

.left-content {
  max-width: 400px;
  text-align: center;
}

.logo-container {
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
}

.logo {
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.left-content h1 {
  font-size: 2.5rem;
  color: #1976d2;
  margin-bottom: 20px;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(25, 118, 210, 0.2);
}

.left-content p {
  font-size: 1.2rem;
  color: #64b5f6;
  margin-bottom: 40px;
  line-height: 1.5;
}

.illustration {
  position: relative;
  height: 300px;
  width: 100%;
}

.ai-illustration {
  position: relative;
  height: 100%;
  width: 100%;
}

.ai-brain {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #64b5f6, #1976d2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: float 6s ease-in-out infinite;
  box-shadow: 0 8px 20px rgba(25, 118, 210, 0.3);
}

.ai-brain::before {
  content: '';
  position: absolute;
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
}

.ai-brain::after {
  content: 'AI';
  position: absolute;
  color: white;
  font-size: 24px;
  font-weight: bold;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.resume-icon {
  position: absolute;
  bottom: 40px;
  left: 20%;
  width: 80px;
  height: 100px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 8px;
  animation: float 6s ease-in-out infinite 2s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.resume-icon::before {
  content: '';
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  height: 10px;
  background: #e0e0e0;
  border-radius: 4px;
}

.resume-icon::after {
  content: '';
  position: absolute;
  top: 30px;
  left: 10px;
  right: 10px;
  height: 4px;
  background: #e0e0e0;
  border-radius: 2px;
  box-shadow: 0 10px 0 #e0e0e0, 0 20px 0 #e0e0e0, 0 30px 0 #e0e0e0;
}

.job-icon {
  position: absolute;
  bottom: 60px;
  right: 20%;
  width: 70px;
  height: 70px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 8px;
  animation: float 6s ease-in-out infinite 4s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.job-icon::before {
  content: '💼';
  font-size: 32px;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(5deg);
  }
}

.login-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background-color: #f5f5f5;
  position: relative;
}

.login-right::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #1976d2, #64b5f6, #1976d2);
}

.login-form {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  position: relative;
  overflow: hidden;
}

.login-form::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #1976d2, #64b5f6);
}

.login-form:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.login-form h2 {
  font-size: 1.8rem;
  color: #1976d2;
  margin-bottom: 30px;
  text-align: center;
}

.identity-selector {
  display: flex;
  margin-bottom: 30px;
  gap: 10px;
}

.identity-btn {
  flex: 1;
  padding: 12px;
  border: 2px solid #e0e0e0;
  background-color: #ffffff;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
  position: relative;
  overflow: hidden;
}

.identity-btn:hover {
  border-color: #64b5f6;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(100, 181, 246, 0.2);
}

.identity-btn.active {
  background-color: #1976d2;
  color: white;
  border-color: #1976d2;
  box-shadow: 0 4px 12px rgba(25, 118, 210, 0.3);
}

.identity-btn.active::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #64b5f6, #1976d2);
}

.identity-btn.active:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(25, 118, 210, 0.4);
}

.password-strength {
  margin-top: 8px;
}

.strength-bar {
  width: 100%;
  height: 4px;
  background-color: #e0e0e0;
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 5px;
}

.strength-indicator {
  height: 100%;
  transition: width 0.3s ease, background-color 0.3s ease;
}

.strength-indicator.weak {
  width: 20%;
  background-color: #f44336;
}

.strength-indicator.medium {
  width: 60%;
  background-color: #ff9800;
}

.strength-indicator.strong {
  width: 100%;
  background-color: #4caf50;
}

.strength-text {
  font-size: 12px;
  color: #666;
  text-align: left;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 20px 0;
}

.forgot-password {
  font-size: 14px;
}

.login-btn {
  width: 100%;
  margin-top: 10px;
}

.identity-selector {
  display: flex;
  margin-bottom: 30px;
  gap: 10px;
}

.identity-btn {
  flex: 1;
}

@keyframes loading {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

.register-link {
  margin-top: 20px;
  text-align: center;
  font-size: 14px;
  color: #757575;
}

.register-link a {
  color: #1976d2;
  text-decoration: none;
  font-weight: 500;
}

.register-link a:hover {
  text-decoration: underline;
}

@media (max-width: 1024px) {
  .login-form {
    padding: 35px;
  }
  
  .left-content h1 {
    font-size: 2.2rem;
  }
  
  .left-content p {
    font-size: 1.1rem;
  }
}

@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }
  
  .login-left {
    height: 40vh;
    padding: 30px;
  }
  
  .login-right {
    height: 60vh;
    padding: 30px;
  }
  
  .login-form {
    padding: 30px;
  }
  
  .left-content h1 {
    font-size: 2rem;
  }
  
  .left-content p {
    font-size: 1rem;
  }
  
  .ai-brain {
    width: 100px;
    height: 100px;
  }
  
  .ai-brain::after {
    font-size: 20px;
  }
  
  .resume-icon {
    width: 70px;
    height: 90px;
  }
  
  .job-icon {
    width: 60px;
    height: 60px;
  }
  
  .job-icon::before {
    font-size: 28px;
  }
}

@media (max-width: 480px) {
  .login-left {
    height: 35vh;
    padding: 20px;
  }
  
  .login-right {
    height: 65vh;
    padding: 20px;
  }
  
  .login-form {
    padding: 25px;
  }
  
  .left-content h1 {
    font-size: 1.8rem;
  }
  
  .left-content p {
    font-size: 0.9rem;
  }
  
  .identity-selector {
    gap: 8px;
  }
  
  .identity-btn {
    padding: 10px;
    font-size: 13px;
  }
  
  .form-group input {
    padding: 10px;
    font-size: 14px;
  }
  
  .login-btn {
    padding: 12px;
    font-size: 14px;
  }
  
  .ai-brain {
    width: 80px;
    height: 80px;
  }
  
  .ai-brain::after {
    font-size: 16px;
  }
  
  .resume-icon {
    width: 60px;
    height: 80px;
  }
  
  .job-icon {
    width: 50px;
    height: 50px;
  }
  
  .job-icon::before {
    font-size: 24px;
  }
  
  .form-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .forgot-password {
    align-self: flex-end;
  }
}
</style>