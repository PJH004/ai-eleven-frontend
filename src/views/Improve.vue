<template>
  <div class="improve-page">
    <!-- 头部标题 -->
    <div class="header">
      <h1>能力提升</h1>
      <p>学习新知识，提升专业技能</p>
    </div>

    <!-- 内容列表 -->
    <div class="improve-list">
      <van-cell-group v-if="!loading && improveList.length > 0">
        <van-cell
          v-for="item in improveList"
          :key="item.id"
          :title="item.title"
          :value="item.time + ' · ' + item.author"
          is-link
          @click="goToDetail(item.id)"
        >
          <template #desc>
            <p class="content">{{ item.description }}</p>
            <span class="tag" :class="item.type">{{ item.typeText }}</span>
          </template>
        </van-cell>
      </van-cell-group>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading">
        <van-loading type="spinner" size="30px">加载中...</van-loading>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && improveList.length === 0" class="empty">
        <van-empty description="暂无相关内容" />
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="!loading && improveList.length > 0" class="pagination">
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
  name: 'Improve',
  data() {
    return {
      loading: true,
      improveList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0
    }
  },
  mounted() {
    this.fetchImproveList();
  },
  methods: {
    // 获取提升内容列表
    fetchImproveList() {
      this.loading = true;
      
      import('../api/request').then(({ default: request }) => {
        request.get('/improve-content', {
          params: {
            page: this.currentPage - 1,
            size: this.pageSize
          }
        })
        .then(response => {
          const pageData = response.data;
          const improveList = pageData.content || pageData;
          
          // 检查是否超出范围
          if (improveList.length === 0 && pageData.totalElements > 0) {
            this.total = pageData.totalElements;
            showToast({
              message: '已经是最后一页了',
              duration: 2000,
              position: 'middle'
            });
            const totalPages = Math.ceil(pageData.totalElements / this.pageSize);
            this.currentPage = totalPages;
            this.fetchImproveList();
            return;
          }
          
          // 转换日期格式
          this.improveList = improveList.map(item => ({
            id: item.id,
            title: item.title,
            description: item.description,
            author: item.author,
            time: item.publishTime ? item.publishTime.split('T')[0] : '',
            type: item.type,
            typeText: item.typeText
          }));
          this.total = pageData.totalElements;
        })
        .catch(error => {
          console.error('获取提升内容失败:', error);
          showToast({
            message: '获取内容失败',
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
      this.fetchImproveList();
    },
    // 跳转到详情页
    goToDetail(id) {
      this.$router.push(`/improve/${id}`);
    }
  }
}
</script>

<style scoped>
.improve-page {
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

.improve-list {
  padding: 15px;
}

.content {
  font-size: 13px;
  color: #666;
  margin: 5px 0 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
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