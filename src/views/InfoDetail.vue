<template>
  <div class="info-detail-page">
    <!-- 头部标题 -->
    <div class="header">
      <van-nav-bar
        title="资讯详情"
        left-arrow
        @click-left="goBack"
      />
    </div>

    <!-- 内容区域 -->
    <div class="content" v-if="!loading && info">
      <!-- 标题 -->
      <h1 class="title">{{ info.title }}</h1>
      
      <!-- 元信息 -->
      <div class="meta">
        <span class="source">{{ info.source }}</span>
        <span class="date">{{ info.date }}</span>
        <span class="type">{{ info.type }}</span>
      </div>
      
      <!-- 正文内容 -->
      <div class="article">
        <p>{{ info.content }}</p>
      </div>
      
      <!-- 操作按钮 -->
      <div class="actions">
        <van-button type="primary" block @click="goBack">返回列表</van-button>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading">
      <van-loading type="spinner" size="30px">加载中...</van-loading>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && !info" class="empty">
      <van-empty description="暂无资讯详情" />
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'InfoDetail',
  data() {
    return {
      loading: true,
      info: null
    }
  },
  mounted() {
    this.fetchInfoDetail();
  },
  methods: {
    // 获取资讯详情
    async fetchInfoDetail() {
      this.loading = true;
      
      const id = this.$route.params.id;
      
      import('../api/request').then(({ default: request }) => {
        request.get(`/industry-info/${id}`)
        .then(response => {
          if (response.code === 200) {
            this.info = response.data;
          } else {
            showToast({
              message: '获取资讯详情失败',
              duration: 2000
            });
          }
        })
        .catch(error => {
          console.error('获取资讯详情失败:', error);
          showToast({
            message: '获取资讯详情失败',
            duration: 2000
          });
        })
        .finally(() => {
          this.loading = false;
        });
      });
    },
    // 返回上一页
    goBack() {
      this.$router.back();
    }
  }
}
</script>

<style scoped>
.info-detail-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header :deep(.van-nav-bar__title) {
  color: white;
}

.header :deep(.van-icon-arrow-left) {
  color: white;
}

.content {
  padding: 20px;
  background: white;
  margin: 15px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.title {
  font-size: 22px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  margin: 0 0 16px 0;
}

.meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.meta span {
  font-size: 13px;
  padding: 4px 12px;
  border-radius: 20px;
}

.source {
  background-color: #e8f4fd;
  color: #1890ff;
}

.date {
  background-color: #fff7e6;
  color: #fa8c16;
}

.type {
  background-color: #f6ffed;
  color: #52c41a;
}

.article {
  font-size: 16px;
  line-height: 1.8;
  color: #333;
}

.article p {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
}

.actions {
  margin-top: 30px;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 100px 40px;
}

.empty {
  padding: 100px 40px;
}
</style>