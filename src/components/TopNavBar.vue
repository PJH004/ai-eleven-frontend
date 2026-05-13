<template>
  <div class="top-nav-bar">
    <div class="nav-header">
      <div class="logo">
        <span class="logo-text">AI招聘助手</span>
      </div>
    </div>
    <div class="nav-container">
      <div 
        v-for="(item, index) in navItems" 
        :key="index"
        class="nav-item" 
        :class="{ active: currentRoute === item.path }" 
        @click="navigate(item.path)"
      >
        <div class="icon-container">
          <van-icon :name="item.icon" />
        </div>
        <span>{{ item.text }}</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TopNavBar',
  data() {
    return {
      currentRoute: this.$route.path,
      currentRole: 'jobseeker',
      isLoggedIn: false
    }
  },
  computed: {
    navItems() {
      const role = this.currentRole;
      
      if (role === 'recruiter') {
        return [
          { path: '/employer', icon: 'home-o', text: '招聘中心' },
          { path: '/info', icon: 'info-o', text: '行业资讯' },
          { path: '/improve', icon: 'book', text: '招聘技巧' },
          { path: '/consult', icon: 'message-circle-o', text: '咨询' },
          { path: '/profile', icon: 'user-o', text: '我的' }
        ];
      } else if (role === 'admin') {
        return [
          { path: '/admin', icon: 'home-o', text: '管理中心' },
          { path: '/info', icon: 'info-o', text: '系统公告' },
          { path: '/consult', icon: 'message-circle-o', text: '反馈' },
          { path: '/profile', icon: 'user-o', text: '我的' }
        ];
      } else {
        return [
          { path: '/home', icon: 'home-o', text: '主页' },
          { path: '/info', icon: 'info-o', text: '信息' },
          { path: '/ai', icon: 'star', text: 'AI简历' },
          { path: '/interview', icon: 'chat-o', text: 'AI面试' },
          { path: '/improve', icon: 'upgrade', text: '提升' },
          { path: '/profile', icon: 'user-o', text: '我的' }
        ];
      }
    }
  },
  watch: {
    $route(to) {
      this.currentRoute = to.path;
      this.updateRole();
      this.checkRoleMatch();
    }
  },
  mounted() {
    this.currentRoute = this.$route.path;
    this.updateRole();
    this.checkRoleMatch();
  },
  methods: {
    updateRole() {
      const token = localStorage.getItem('token');
      const role = localStorage.getItem('role');
      
      this.isLoggedIn = !!token;
      this.currentRole = role || 'jobseeker';
      
      console.log('登录状态:', this.isLoggedIn);
      console.log('当前角色:', this.currentRole);
    },
    checkRoleMatch() {
      // 如果未登录，不检查角色匹配
      if (!this.isLoggedIn) {
        console.log('未登录，不检查角色匹配');
        return;
      }
      
      // 检查角色与当前页面是否匹配
      if (this.currentRoute.startsWith('/employer') && this.currentRole !== 'recruiter') {
        console.warn('角色不匹配！当前页面:', this.currentRoute, '，当前角色:', this.currentRole, '，需要 recruiter');
        console.log('token:', localStorage.getItem('token'));
        console.log('role:', localStorage.getItem('role'));
        // 暂时移除自动跳转，先调试
        // this.redirectToCorrectHome();
      } else if (this.currentRoute.startsWith('/admin') && this.currentRole !== 'admin') {
        console.warn('角色不匹配！当前页面:', this.currentRoute, '，当前角色:', this.currentRole, '，需要 admin');
        // this.redirectToCorrectHome();
      }
    },
    redirectToCorrectHome() {
      let redirectPath = '/home';
      if (this.currentRole === 'recruiter') {
        redirectPath = '/employer';
      } else if (this.currentRole === 'admin') {
        redirectPath = '/admin';
      }
      
      if (this.currentRoute !== redirectPath) {
        this.$router.push(redirectPath);
      }
    },
    navigate(path) {
      this.$router.push(path);
    }
  }
}
</script>

<style scoped>
.top-nav-bar {
  background: linear-gradient(135deg, #1976d2 0%, #64b5f6 100%);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.nav-header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo {
  display: flex;
  align-items: center;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  letter-spacing: 1px;
}

.nav-container {
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 64px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  background-color: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 100%;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  color: rgba(255, 255, 255, 0.8);
}

.nav-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.nav-item.active {
  color: #ffffff;
  font-weight: 600;
}

.nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 3px;
  background-color: #ffffff;
  border-radius: 2px;
  animation: slideIn 0.3s ease;
}

.icon-container {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
  transition: all 0.3s ease;
  background-color: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(5px);
}

.nav-item:hover .icon-container {
  background-color: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.nav-item.active .icon-container {
  background-color: rgba(255, 255, 255, 0.25);
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.nav-item .van-icon {
  font-size: 24px;
  transition: all 0.3s ease;
}

.nav-item.active .van-icon {
  transform: translateY(-3px);
}

.nav-item span {
  font-size: 13px;
  font-weight: 500;
  transition: all 0.3s ease;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.nav-item.active span {
  transform: translateY(-3px);
}

/* 动画效果 */
@keyframes slideIn {
  from {
    width: 0;
    opacity: 0;
  }
  to {
    width: 24px;
    opacity: 1;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .nav-header {
    height: 48px;
  }
  
  .logo-text {
    font-size: 18px;
  }
  
  .nav-container {
    height: 56px;
    padding: 0 10px;
  }
  
  .icon-container {
    width: 38px;
    height: 38px;
  }
  
  .nav-item .van-icon {
    font-size: 22px;
  }
  
  .nav-item span {
    font-size: 12px;
  }
  
  .nav-item.active::after {
    width: 20px;
  }
  
  @keyframes slideIn {
    from {
      width: 0;
      opacity: 0;
    }
    to {
      width: 20px;
      opacity: 1;
    }
  }
}

/* 平板设备 */
@media (min-width: 769px) and (max-width: 1024px) {
  .nav-container {
    padding: 0 30px;
  }
}
</style>