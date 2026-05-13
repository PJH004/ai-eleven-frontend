<template>
  <div class="register-container">
    <!-- 顶部导航栏 -->
    <div class="nav-bar">
      <van-icon name="arrow-left" @click="goToLogin" class="back-icon" />
      <h1 class="nav-title">注册</h1>
      <div class="nav-right"></div>
    </div>
    
    <!-- 表单区域 -->
    <div class="register-form">
      <van-form @submit="handleRegister">
        <!-- 手机号输入 -->
        <van-field
          v-model="form.phone"
          name="phone"
          label="手机号"
          placeholder="请输入手机号"
          :error-message="errors.phone"
          required
        />
        
        <!-- 验证码输入 -->
        <van-field
          v-model="form.code"
          name="code"
          label="验证码"
          placeholder="请输入验证码"
          :error-message="errors.code"
          required
        >
          <template #right>
            <van-button 
              type="primary" 
              size="small" 
              :disabled="countdown > 0 || !isPhoneValid"
              @click="sendCode"
              :loading="isSendingCode"
              class="code-button"
            >
              {{ countdown > 0 ? `${countdown}s后重发` : '获取验证码' }}
            </van-button>
          </template>
        </van-field>
        
        <!-- 密码输入 -->
        <van-field
          v-model="form.password"
          name="password"
          label="设置密码"
          :type="showPassword ? 'text' : 'password'"
          placeholder="请设置密码（至少6位）"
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
        
        <!-- 密码强度提示 -->
        <div v-if="form.password" class="password-strength">
          <div class="strength-bar">
            <div class="strength-indicator" :class="passwordStrengthClass"></div>
          </div>
          <div class="strength-text">{{ passwordStrengthText }}</div>
        </div>
        
        <!-- 确认密码输入 -->
        <van-field
          v-model="form.confirmPassword"
          name="confirmPassword"
          label="确认密码"
          :type="showConfirmPassword ? 'text' : 'password'"
          placeholder="请再次输入密码"
          :error-message="errors.confirmPassword"
          required
        >
          <template #right>
            <van-icon 
              :name="showConfirmPassword ? 'eye-off' : 'eye'" 
              @click="showConfirmPassword = !showConfirmPassword"
              class="toggle-password"
            />
          </template>
        </van-field>
        
        <!-- 协议勾选 -->
        <div class="agreement-section">
          <van-checkbox v-model="form.agree" :error-message="errors.agree">
            我已阅读并同意
            <a href="#" class="agreement-link">《用户协议》</a>
            和
            <a href="#" class="agreement-link">《隐私政策》</a>
          </van-checkbox>
          <div v-if="errors.agree" class="error-message">{{ errors.agree }}</div>
        </div>
        
        <!-- 注册按钮 -->
        <van-button 
          type="primary" 
          native-type="submit" 
          :loading="isSubmitting" 
          :disabled="isSubmitting || !form.agree"
          class="register-btn"
        >
          注册
        </van-button>
      </van-form>
      
      <!-- 底部返回登录链接 -->
      <div class="login-link">
        <span>已有账号？</span>
        <van-button type="text" @click="goToLogin">立即登录</van-button>
      </div>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'Register',
  data() {
    return {
      form: {
        phone: '',
        code: '',
        password: '',
        confirmPassword: '',
        agree: false
      },
      showPassword: false,
      showConfirmPassword: false,
      countdown: 0,
      isSendingCode: false,
      isSubmitting: false,
      errors: {
        phone: '',
        code: '',
        password: '',
        confirmPassword: '',
        agree: ''
      },
      passwordStrength: 0,
      passwordStrengthText: '',
      passwordStrengthClass: ''
    }
  },
  computed: {
    isPhoneValid() {
      return /^1[3-9]\d{9}$/.test(this.form.phone);
    }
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
    // 检查密码强度
    checkPasswordStrength(password) {
      let strength = 0;
      
      // 检查密码长度
      if (password && password.length >= 6) strength += 1;
      // 检查是否包含数字
      if (password && /[0-9]/.test(password)) strength += 1;
      // 检查是否包含字母
      if (password && /[a-zA-Z]/.test(password)) strength += 1;
      
      this.passwordStrength = strength;
      
      // 设置密码强度文本和样式类
      switch (strength) {
        case 0:
          this.passwordStrengthText = '密码强度：弱';
          this.passwordStrengthClass = 'weak';
          break;
        case 1:
          this.passwordStrengthText = '密码强度：中';
          this.passwordStrengthClass = 'medium';
          break;
        case 2:
        case 3:
          this.passwordStrengthText = '密码强度：强';
          this.passwordStrengthClass = 'strong';
          break;
        default:
          this.passwordStrengthText = '';
          this.passwordStrengthClass = '';
      }
    },
    
    // 表单验证
    validateForm() {
      let isValid = true;
      this.errors = {
        phone: '',
        code: '',
        password: '',
        confirmPassword: '',
        agree: ''
      };
      
      // 手机号验证
      if (!this.form.phone) {
        this.errors.phone = '请输入手机号';
        isValid = false;
      } else if (!this.isPhoneValid) {
        this.errors.phone = '请输入正确的手机号';
        isValid = false;
      }
      
      // 验证码验证
      if (!this.form.code) {
        this.errors.code = '请输入验证码';
        isValid = false;
      } else if (this.form.code.length !== 6) {
        this.errors.code = '验证码格式错误';
        isValid = false;
      }
      
      // 密码验证
      if (!this.form.password) {
        this.errors.password = '请设置密码';
        isValid = false;
      } else if (this.form.password.length < 6) {
        this.errors.password = '密码至少6位';
        isValid = false;
      }
      
      // 确认密码验证
      if (!this.form.confirmPassword) {
        this.errors.confirmPassword = '请确认密码';
        isValid = false;
      } else if (this.form.password !== this.form.confirmPassword) {
        this.errors.confirmPassword = '两次密码不一致';
        isValid = false;
      }
      
      // 协议勾选验证
      if (!this.form.agree) {
        this.errors.agree = '请阅读并同意用户协议和隐私政策';
        isValid = false;
      }
      
      return isValid;
    },
    
    // 发送验证码
    sendCode() {
      if (!this.isPhoneValid) {
        showToast('请输入正确的手机号');
        return;
      }
      
      this.isSendingCode = true;
      
      // 调用发送验证码API
      import('../api/request').then(({ default: request }) => {
        request.post('/auth/send-code', {
          phone: this.form.phone
        })
        .then(response => {
          showToast('验证码发送成功');
          this.startCountdown();
        })
        .catch(error => {
          if (error.response && error.response.data) {
            showToast(error.response.data.message);
          } else {
            showToast('发送验证码失败，请重试');
          }
        })
        .finally(() => {
          this.isSendingCode = false;
        });
      });
    },
    
    // 开始倒计时
    startCountdown() {
      this.countdown = 60;
      const timer = setInterval(() => {
        this.countdown--;
        if (this.countdown <= 0) {
          clearInterval(timer);
        }
      }, 1000);
    },
    
    // 处理注册
    handleRegister() {
      if (!this.validateForm()) {
        return;
      }
      
      this.isSubmitting = true;
      
      // 调用注册API
      import('../api/request').then(({ default: request }) => {
        request.post('/auth/register', {
          phone: this.form.phone,
          code: this.form.code,
          password: this.form.password,
          role: 'jobseeker' // 默认角色为求职者
        })
        .then(response => {
          showToast('注册成功');
          // 注册成功后跳转到登录页
          this.$router.push('/login');
        })
        .catch(error => {
          if (error.response && error.response.data) {
            showToast(error.response.data.message);
          } else {
            showToast('注册失败，请重试');
          }
        })
        .finally(() => {
          this.isSubmitting = false;
        });
      });
    },
    
    // 跳转到登录页
    goToLogin() {
      this.$router.push('/login');
    }
  }
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-top: 44px;
}

/* 导航栏 */
.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 44px;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.back-icon {
  font-size: 20px;
  color: #1976d2;
}

.nav-title {
  font-size: 18px;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.nav-right {
  width: 20px;
}

/* 表单区域 */
.register-form {
  background-color: #ffffff;
  margin: 16px;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

/* 验证码按钮 */
.code-button {
  min-width: 100px;
  border-radius: 8px;
}

/* 密码强度 */
.password-strength {
  margin: 8px 0 16px 0;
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
  width: 33%;
  background-color: #f44336;
}

.strength-indicator.medium {
  width: 66%;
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

/* 协议部分 */
.agreement-section {
  margin: 20px 0;
  font-size: 14px;
  color: #666666;
}

.agreement-link {
  color: #1976d2;
  text-decoration: none;
}

.agreement-link:hover {
  text-decoration: underline;
}

/* 错误信息 */
.error-message {
  color: #f44336;
  font-size: 12px;
  margin-top: 5px;
  text-align: left;
}

/* 注册按钮 */
.register-btn {
  width: 100%;
  margin-top: 10px;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 12px;
}

/* 登录链接 */
.login-link {
  margin-top: 20px;
  text-align: center;
  font-size: 14px;
  color: #757575;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .register-form {
    margin: 12px;
    padding: 20px;
  }
  
  .nav-bar {
    height: 40px;
  }
  
  .register-container {
    padding-top: 40px;
  }
}

@media (max-width: 480px) {
  .register-form {
    margin: 8px;
    padding: 16px;
  }
  
  .register-btn {
    height: 44px;
    font-size: 15px;
  }
}
</style>