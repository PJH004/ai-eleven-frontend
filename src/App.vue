<template>
  <div class="app">
    <TopNavBar v-if="!isLoginOrRegister" :key="navBarKey" />
    <router-view />
  </div>
</template>

<script>
import TopNavBar from './components/TopNavBar.vue'

export default {
  name: 'App',
  components: {
    TopNavBar
  },
  data() {
    return {
      isLoginOrRegister: false,
      navBarKey: 0
    }
  },
  watch: {
    $route(to) {
      // 登录和注册页面不显示导航栏
      this.isLoginOrRegister = to.path === '/login' || to.path === '/register';
      // 每次路由变化时强制重新渲染导航栏，确保角色正确
      this.navBarKey++;
    }
  },
  mounted() {
    // 初始化时检查当前路由
    this.isLoginOrRegister = this.$route.path === '/login' || this.$route.path === '/register';
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Arial, sans-serif;
  background-color: #f0f2f5;
}

.app {
  min-height: 100vh;
}
</style>
