<template>
  <div class="bottom-nav">
    <router-link to="/" class="nav-item">
      <div class="nav-icon">🏠</div>
      <div class="nav-text">首页</div>
    </router-link>
    <router-link to="/resume" class="nav-item">
      <div class="nav-icon">📄</div>
      <div class="nav-text">简历</div>
    </router-link>
    <router-link to="/consult" class="nav-item">
      <div class="nav-icon">💬</div>
      <div class="nav-text">咨询</div>
    </router-link>
    <router-link to="/social" class="nav-item">
      <div class="nav-icon">🤝</div>
      <div class="nav-text">社交</div>
    </router-link>
    <router-link to="/profile" class="nav-item">
      <div class="nav-icon">👤</div>
      <div class="nav-text">我的</div>
    </router-link>
  </div>
</template>

<script>
export default {
  name: 'BottomNav'
}
</script>

<style scoped>
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 60px;
  background-color: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: #666;
  text-decoration: none;
}

.nav-item.router-link-active {
  color: #409eff;
}

.nav-icon {
  font-size: 20px;
  margin-bottom: 4px;
}

.nav-text {
  font-size: 12px;
}
</style>