<template>
  <div class="info-page">
    <!-- 头部标题 -->
    <div class="header">
      <h1>行业资讯</h1>
      <p>了解最新行业动态和技术趋势</p>
    </div>

    <!-- 内容列表 -->
    <div class="info-list">
      <van-cell-group v-if="!loading && infoList.length > 0">
        <van-cell
          v-for="item in infoList"
          :key="item.id"
          :title="item.title"
          :value="item.date + ' · ' + item.source"
          is-link
          @click="goToDetail(item.id)"
        >
          <template #desc>
            <p class="content">{{ item.content }}</p>
          </template>
        </van-cell>
      </van-cell-group>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading">
        <van-loading type="spinner" size="30px">加载中...</van-loading>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && infoList.length === 0" class="empty">
        <van-empty description="暂无相关信息" />
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="!loading && infoList.length > 0" class="pagination">
      <van-pagination
        v-model:current="currentPage"
        :total="total"
        :page-size="pageSize"
        @change="handlePageChange"
      />
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'Info',
  data() {
    return {
      loading: true,
      infoList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0
    }
  },
  mounted() {
    this.fetchInfoList();
  },
  methods: {
    // 获取信息列表
    async fetchInfoList() {
      this.loading = true;
      
      import('../api/request').then(({ default: request }) => {
        request.get('/industry-info', {
          params: {
            page: this.currentPage - 1,
            size: this.pageSize
          }
        })
        .then(response => {
          const pageData = response.data;
          const infoList = pageData.content || pageData;
          
          // 检查是否超出范围
          if (infoList.length === 0 && pageData.totalElements > 0) {
            this.total = pageData.totalElements;
            showToast({
              message: '已经是最后一页了',
              duration: 2000,
              position: 'middle'
            });
            const totalPages = Math.ceil(pageData.totalElements / this.pageSize);
            this.currentPage = totalPages;
            this.fetchInfoList();
            return;
          }
          
          this.infoList = infoList;
          this.total = pageData.totalElements;
        })
        .catch(error => {
          console.error('获取信息列表失败:', error);
          showToast({
            message: '获取信息失败',
            duration: 2000
          });
        })
        .finally(() => {
          this.loading = false;
        });
      });
    },
    // 分页变化
    handlePageChange(page) {
      // 计算总页数
      const totalPages = Math.ceil(this.total / this.pageSize);
      
      // 如果已经是最后一页，点击下一页时提示
      if (page > totalPages) {
        showToast({
          message: '已经是最后一页了',
          duration: 2000,
          position: 'middle'
        });
        return;
      }
      
      this.currentPage = page;
      this.fetchInfoList();
    },
    // 跳转到详情页
    goToDetail(id) {
      this.$router.push(`/info/${id}`);
    }
  }
}
</script>

<style scoped>
.info-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px;
  text-align: center;
  color: white;
}

.header h1 {
  font-size: 28px;
  margin: 0 0 10px 0;
  font-weight: 600;
}

.header p {
  font-size: 14px;
  opacity: 0.9;
  margin: 0;
}

.info-list {
  padding: 15px;
}

.content {
  font-size: 13px;
  color: #666;
  margin: 5px 0 0 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
}

.empty {
  padding: 40px;
}

.pagination {
  padding: 20px 15px;
  background: white;
}
</style>