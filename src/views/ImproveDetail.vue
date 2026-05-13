<template>
  <div class="improve-detail-page">
    <!-- 头部标题 -->
    <div class="header">
      <van-nav-bar
        title="能力提升详情"
        left-arrow
        @click-left="goBack"
      />
    </div>

    <!-- 内容区域 -->
    <div class="content" v-if="!loading && improve">
      <!-- 标题和标签 -->
      <div class="title-section">
        <h1 class="title">{{ improve.title }}</h1>
        <span class="tag" :class="improve.type">{{ improve.typeText }}</span>
      </div>
      
      <!-- 元信息 -->
      <div class="meta">
        <span class="author">{{ improve.author }}</span>
        <span class="date">{{ improve.publishTime ? improve.publishTime.split('T')[0] : '' }}</span>
        <span class="category">{{ getCategoryText(improve.category) }}</span>
      </div>
      
      <!-- 正文内容 -->
      <div class="article">
        <p>{{ improve.description }}</p>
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
    <div v-if="!loading && !improve" class="empty">
      <van-empty description="暂无内容详情" />
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'ImproveDetail',
  data() {
    return {
      loading: true,
      improve: null
    }
  },
  mounted() {
    this.fetchImproveDetail();
  },
  methods: {
    // 获取内容详情
    async fetchImproveDetail() {
      this.loading = true;
      
      const id = this.$route.params.id;
      
      import('../api/request').then(({ default: request }) => {
        request.get(`/improve-content/${id}`)
        .then(response => {
          if (response.code === 200) {
            this.improve = response.data;
          } else {
            showToast({
              message: '获取内容详情失败',
              duration: 2000
            });
          }
        })
        .catch(error => {
          console.error('获取内容详情失败:', error);
          showToast({
            message: '获取内容详情失败',
            duration: 2000
          });
        })
        .finally(() => {
          this.loading = false;
        });
      });
    },
    // 获取分类中文名称
    getCategoryText(category) {
      const categoryMap = {
        'course': '行业课程',
        'education': '学历提升',
        'tech': '最新技术'
      };
      return categoryMap[category] || category;
    },
    // 返回上一页
    goBack() {
      this.$router.back();
    }
  }
}
</script>

<style scoped>
.improve-detail-page {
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

.title-section {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.title {
  font-size: 22px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  margin: 0;
  flex: 1;
}

.tag {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.tag.hot {
  background-color: #ffebee;
  color: #f44336;
}

.tag.new {
  background-color: #e8f5e8;
  color: #4caf50;
}

.tag.recommended {
  background-color: #e3f2fd;
  color: #1976d2;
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

.author {
  background-color: #e8f4fd;
  color: #1890ff;
}

.date {
  background-color: #fff7e6;
  color: #fa8c16;
}

.category {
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