<template>
  <div class="profile-container">
    <h1>个人信息</h1>
    
    <div v-if="loading" class="loading-container">
      <van-loading type="spinner" color="#1976d2" size="48px" />
      <p>加载中...</p>
    </div>
    
    <div v-else class="profile-content">
      <!-- 头像部分 -->
      <div class="avatar-section">
        <div class="avatar-container">
          <img :src="userInfo.avatar" alt="头像" v-if="userInfo.avatar" />
          <div class="default-avatar" v-else>{{ userInfo.username.charAt(0).toUpperCase() }}</div>
          <div class="avatar-upload">
            <van-icon name="camera" />
            <input type="file" accept="image/*" @change="handleAvatarUpload" class="avatar-input" />
          </div>
        </div>
        <h2 class="username">{{ userInfo.username }}</h2>
        <p class="role">{{ userInfo.role === 'jobseeker' ? '求职者' : '招聘方' }}</p>
      </div>
      
      <!-- 个人信息表单 -->
      <div class="info-form">
        <van-form @submit="updateProfile">
          <van-field
            v-model="userInfo.realName"
            name="realName"
            label="真实姓名"
            placeholder="请输入真实姓名"
          />
          
          <van-field
            v-model="userInfo.gender"
            name="gender"
            label="性别"
            placeholder="请选择性别"
          >
            <template #right>
              <van-popup v-model:show="genderPopupShow" round position="bottom">
                <van-picker
                  show-toolbar
                  title="选择性别"
                  :columns="genderOptions"
                  @confirm="(value) => {
                    userInfo.gender = value[0];
                    genderPopupShow = false;
                  }"
                  @cancel="genderPopupShow = false"
                />
              </van-popup>
              <van-button type="text" @click="genderPopupShow = true">选择</van-button>
            </template>
          </van-field>
          
          <van-field
            v-model="userInfo.phone"
            name="phone"
            label="手机号"
            placeholder="请输入手机号"
            :disabled="true"
          />
          
          <van-field
            v-model="userInfo.email"
            name="email"
            label="邮箱"
            placeholder="请输入邮箱"
          />
          
          <van-field
            v-model="userInfo.birthday"
            name="birthday"
            label="出生日期"
            placeholder="请选择出生日期"
          >
            <template #right>
              <van-datetime-picker
                v-model="birthdayValue"
                type="date"
                @confirm="(value) => {
                  userInfo.birthday = value.format('YYYY-MM-DD');
                }"
              />
            </template>
          </van-field>
          
          <van-field
            v-model="userInfo.education"
            name="education"
            label="学历"
            placeholder="请选择学历"
          >
            <template #right>
              <van-popup v-model:show="educationPopupShow" round position="bottom">
                <van-picker
                  show-toolbar
                  title="选择学历"
                  :columns="educationOptions"
                  @confirm="(value) => {
                    userInfo.education = value[0];
                    educationPopupShow = false;
                  }"
                  @cancel="educationPopupShow = false"
                />
              </van-popup>
              <van-button type="text" @click="educationPopupShow = true">选择</van-button>
            </template>
          </van-field>
          
          <van-field
            v-model="userInfo.introduction"
            name="introduction"
            label="个人简介"
            type="textarea"
            placeholder="请输入个人简介"
            :rows="4"
          />
          
          <div class="form-actions">
            <van-button type="primary" native-type="submit" :loading="updating" class="update-btn">
              保存修改
            </van-button>
          </div>
        </van-form>
      </div>
      
      <!-- 搜索添加好友 -->
      <div class="search-friend-section">
        <div class="search-header">
          <h3 class="section-title">添加好友</h3>
          <van-icon name="search" class="search-icon" />
        </div>
        <van-search 
          v-model="searchKeyword" 
          placeholder="搜索用户名或姓名" 
          @search="searchUsers"
          show-action
          @cancel="searchKeyword = ''; searchResults = []"
        />
        <div v-if="searchResults.length > 0" class="search-results">
          <div v-for="user in searchResults" :key="user.id" class="search-item">
            <div class="search-avatar">
              <img :src="user.avatar" alt="头像" v-if="user.avatar" />
              <div class="default-avatar" v-else>{{ (user.realName || user.username).charAt(0).toUpperCase() }}</div>
            </div>
            <div class="search-info">
              <div class="search-name">{{ user.realName || user.username }}</div>
              <div class="search-role">{{ user.roleText }}</div>
            </div>
            <van-button 
              v-if="user.isFriend" 
              type="default" 
              size="small" 
              disabled
            >
              已添加
            </van-button>
            <van-button 
              v-else-if="user.hasPendingApply" 
              type="default" 
              size="small" 
              disabled
            >
              申请中
            </van-button>
            <van-button 
              v-else 
              type="primary" 
              size="small" 
              @click="sendFriendApply(user.id)"
            >
              添加好友
            </van-button>
          </div>
        </div>
      </div>
      
      <!-- 好友申请列表 -->
      <div class="friend-apply-section">
        <h3 class="section-title">好友申请 <span v-if="friendApplies.length > 0" class="badge">{{ friendApplies.length }}</span></h3>
        <div v-if="appliesLoading" class="loading-container">
          <van-loading type="spinner" color="#1976d2" size="32px" />
          <p>加载申请列表中...</p>
        </div>
        <div v-else class="apply-list">
          <div v-for="apply in friendApplies" :key="apply.id" class="apply-item">
            <div class="apply-avatar">
              <img :src="apply.senderAvatar" alt="头像" v-if="apply.senderAvatar" />
              <div class="default-avatar" v-else>{{ apply.senderName.charAt(0).toUpperCase() }}</div>
            </div>
            <div class="apply-info">
              <div class="apply-name">{{ apply.senderName }}</div>
              <div class="apply-message">{{ apply.message || '请求添加您为好友' }}</div>
            </div>
            <div class="apply-actions">
              <van-button type="primary" size="small" @click="handleApply(apply.id, 'accepted')">同意</van-button>
              <van-button type="default" size="small" @click="handleApply(apply.id, 'rejected')">拒绝</van-button>
            </div>
          </div>
          <div v-if="friendApplies.length === 0" class="empty-applies">
            <p>暂无好友申请</p>
          </div>
        </div>
      </div>
      
      <!-- 好友列表 -->
      <div class="friends-section">
        <h3 class="section-title">我的好友</h3>
        <div v-if="friendsLoading" class="loading-container">
          <van-loading type="spinner" color="#1976d2" size="32px" />
          <p>加载好友列表中...</p>
        </div>
        <div v-else class="friends-list">
          <div v-for="friend in friends" :key="friend.id" class="friend-item" @click="goToMessage(friend.friendId, friend.friendName)">
            <div class="friend-avatar">
              <img :src="friend.avatar" alt="好友头像" v-if="friend.avatar" />
              <div class="default-avatar" v-else>{{ friend.friendName.charAt(0).toUpperCase() }}</div>
            </div>
            <div class="friend-info">
              <div class="friend-name">{{ friend.friendName }}</div>
              <div class="friend-status">{{ friend.online ? '在线' : '离线' }}</div>
            </div>
            <van-icon name="arrow" />
          </div>
          <div v-if="friends.length === 0" class="empty-friends">
            <p>暂无好友，去添加好友吧</p>
          </div>
        </div>
      </div>
      
      <!-- 账号安全 -->
      <div class="account-security">
        <h3 class="section-title">账号安全</h3>
        <div class="security-item">
          <span>修改密码</span>
          <van-icon name="arrow" />
        </div>
        <div class="security-item">
          <span>绑定手机</span>
          <van-icon name="arrow" />
        </div>
        <div class="security-item">
          <span>绑定邮箱</span>
          <van-icon name="arrow" />
        </div>
      </div>
      
      <!-- 退出登录 -->
      <div class="logout-section">
        <van-button type="danger" @click="logout" class="logout-btn">
          退出登录
        </van-button>
      </div>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';
import request from '../api/request';

export default {
  name: 'Profile',
  data() {
    return {
      loading: true,
      updating: false,
      genderPopupShow: false,
      educationPopupShow: false,
      birthdayValue: new Date(),
      genderOptions: ['男', '女', '其他'],
      educationOptions: ['小学', '初中', '高中', '大专', '本科', '硕士', '博士'],
      userInfo: {
        username: '',
        realName: '',
        gender: '',
        phone: '',
        email: '',
        birthday: '',
        education: '',
        introduction: '',
        avatar: '',
        role: ''
      },
      friends: [],
      friendsLoading: true,
      // 搜索添加好友相关
      searchKeyword: '',
      searchResults: [],
      // 好友申请相关
      friendApplies: [],
      appliesLoading: true
    }
  },
  mounted() {
    this.fetchUserInfo();
    this.fetchFriends();
    this.fetchFriendApplies();
  },
  methods: {
    // 获取用户信息
    fetchUserInfo() {
      this.loading = true;
      
      request.get('/auth/user/info')
        .then(response => {
          if (response.code === 200) {
            const data = response.data;
            this.userInfo = {
              username: data.username || '',
              realName: data.realName || '',
              gender: data.gender || '',
              phone: data.username || '', // 手机号就是用户名
              email: data.email || '',
              birthday: data.birthday || '',
              education: data.education || '',
              introduction: data.introduction || '',
              avatar: data.avatar || '',
              role: data.role || 'jobseeker'
            };
          } else {
            showToast({ message: '获取用户信息失败', duration: 2000 });
          }
        })
        .catch(error => {
          console.error('获取用户信息失败:', error);
          showToast({ message: '获取用户信息失败', duration: 2000 });
        })
        .finally(() => {
          this.loading = false;
        });
    },
    
    // 上传头像
    handleAvatarUpload(e) {
      const file = e.target.files[0];
      if (file) {
        // 这里可以实现头像上传逻辑
        showToast('头像上传功能暂未实现');
      }
    },
    
    // 更新个人信息
    updateProfile() {
      this.updating = true;
      
      request.put('/auth/user/update', {
        realName: this.userInfo.realName,
        gender: this.userInfo.gender,
        email: this.userInfo.email,
        birthday: this.userInfo.birthday,
        education: this.userInfo.education,
        introduction: this.userInfo.introduction,
        avatar: this.userInfo.avatar
      })
        .then(response => {
          if (response.code === 200) {
            showToast({ message: '个人信息更新成功', duration: 2000 });
          } else {
            showToast({ message: response.message || '更新失败', duration: 2000 });
          }
        })
        .catch(error => {
          console.error('更新用户信息失败:', error);
          showToast({ message: '更新失败', duration: 2000 });
        })
        .finally(() => {
          this.updating = false;
        });
    },
    
    // 退出登录
    logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('role');
      this.$router.push('/login');
    },
    
    // 进入消息界面
    goToMessage(friendId, friendName) {
      this.$router.push(`/message/${friendId}?name=${encodeURIComponent(friendName)}`);
    },
    
    // 获取好友列表
    fetchFriends() {
      this.friendsLoading = true;
      
      request.get('/friends/list')
        .then(response => {
          if (response.code === 200) {
            // 转换后端返回的数据格式
            this.friends = response.data.map(item => ({
              id: item.id,
              friendId: item.friendId,
              friendName: item.friendName || '未知',
              avatar: item.avatar || '',
              online: item.online || false
            }));
          } else {
            showToast({ message: '获取好友列表失败', duration: 2000 });
          }
        })
        .catch(error => {
          console.error('获取好友列表失败:', error);
          showToast({ message: '获取好友列表失败', duration: 2000 });
        })
        .finally(() => {
          this.friendsLoading = false;
        });
    },
    
    // 搜索用户
    searchUsers() {
      if (!this.searchKeyword.trim()) {
        showToast({ message: '请输入搜索关键词', duration: 2000 });
        return;
      }
      
      console.log('开始搜索用户，关键词:', this.searchKeyword);
      
      request.get(`/friends/search?keyword=${encodeURIComponent(this.searchKeyword)}`)
        .then(response => {
          console.log('搜索结果:', response);
          if (response.code === 200) {
            this.searchResults = response.data;
            console.log('搜索结果数量:', this.searchResults.length);
            if (this.searchResults.length === 0) {
              showToast({ message: '未找到匹配的用户', duration: 2000 });
            }
          } else {
            showToast({ message: '搜索失败', duration: 2000 });
          }
        })
        .catch(error => {
          console.error('搜索用户失败:', error);
          showToast({ message: '搜索失败，请检查网络连接', duration: 2000 });
        });
    },
    
    // 发送好友申请
    sendFriendApply(friendId) {
      request.post('/friends/apply', {
        friendId: friendId,
        message: ''
      })
        .then(response => {
          if (response.code === 200) {
            showToast({ message: '好友申请已发送', duration: 2000 });
            // 更新搜索结果中的状态
            const user = this.searchResults.find(u => u.id === friendId);
            if (user) {
              user.hasPendingApply = true;
            }
          } else {
            showToast({ message: response.message || '发送申请失败', duration: 2000 });
          }
        })
        .catch(error => {
          console.error('发送好友申请失败:', error);
          showToast({ message: '发送申请失败', duration: 2000 });
        });
    },
    
    // 获取好友申请列表
    fetchFriendApplies() {
      this.appliesLoading = true;
      
      request.get('/friends/applies')
        .then(response => {
          if (response.code === 200) {
            this.friendApplies = response.data.map(item => ({
              id: item.id,
              senderId: item.senderId,
              senderName: item.senderName || '未知',
              senderAvatar: item.senderAvatar || '',
              message: item.message || '',
              createTime: item.createTime
            }));
          } else {
            showToast({ message: '获取好友申请失败', duration: 2000 });
          }
        })
        .catch(error => {
          console.error('获取好友申请失败:', error);
          showToast({ message: '获取好友申请失败', duration: 2000 });
        })
        .finally(() => {
          this.appliesLoading = false;
        });
    },
    
    // 处理好友申请
    handleApply(applyId, status) {
      const action = status === 'accepted' ? '同意' : '拒绝';
      
      request.post(`/friends/apply/${applyId}/handle`, {
        status: status
      })
        .then(response => {
          if (response.code === 200) {
            showToast({ message: `${action}成功`, duration: 2000 });
            // 从申请列表中移除
            this.friendApplies = this.friendApplies.filter(a => a.id !== applyId);
            // 刷新好友列表
            this.fetchFriends();
          } else {
            showToast({ message: response.message || `${action}失败`, duration: 2000 });
          }
        })
        .catch(error => {
          console.error(`${action}好友申请失败:`, error);
          showToast({ message: `${action}失败`, duration: 2000 });
        });
    }
  }
}
</script>

<style scoped>
.profile-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  padding-top: 80px;
}

h1 {
  text-align: center;
  color: #1976d2;
  margin-bottom: 30px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 400px;
  gap: 20px;
}

.loading-container p {
  color: #666666;
  font-size: 14px;
}

.profile-content {
  background-color: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 头像部分 */
.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.avatar-container {
  position: relative;
  margin-bottom: 15px;
}

.avatar-container img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
}

.default-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background-color: #1976d2;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  font-weight: 600;
}

.avatar-upload {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 30px;
  height: 30px;
  background-color: #1976d2;
  color: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.avatar-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.username {
  font-size: 20px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 5px 0;
}

.role {
  font-size: 14px;
  color: #666666;
  margin: 0;
}

/* 信息表单 */
.info-form {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.form-actions {
  margin-top: 30px;
  display: flex;
  justify-content: center;
}

.update-btn {
  width: 200px;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
}

/* 账号安全 */
.account-security {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 15px 0;
}

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.security-item:last-child {
  border-bottom: none;
}

.security-item span {
  font-size: 14px;
  color: #333333;
}

/* 好友列表 */
.friends-section {
  margin-top: 30px;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.friends-list {
  margin-top: 15px;
}

.friend-item {
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.friend-item:last-child {
  border-bottom: none;
}

.friend-item:hover {
  background-color: #f9f9f9;
}

.friend-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 15px;
}

.friend-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.friend-avatar .default-avatar {
  width: 100%;
  height: 100%;
  background-color: #1976d2;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 600;
}

.friend-info {
  flex: 1;
  min-width: 0;
}

.friend-name {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.friend-status {
  font-size: 14px;
  color: #999999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-friends {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 0;
  color: #999999;
  font-size: 14px;
}

/* 退出登录 */
.logout-section {
  margin-top: 30px;
}

.logout-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
}

/* 搜索添加好友 */
.search-friend-section {
  margin-top: 30px;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.search-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.search-icon {
  font-size: 18px;
  color: #1976d2;
}

.search-results {
  margin-top: 15px;
}

.search-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.search-item:last-child {
  border-bottom: none;
}

.search-avatar {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 12px;
}

.search-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.search-avatar .default-avatar {
  width: 100%;
  height: 100%;
  background-color: #1976d2;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
}

.search-info {
  flex: 1;
  min-width: 0;
}

.search-name {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 4px;
}

.search-role {
  font-size: 12px;
  color: #999999;
}

/* 好友申请列表 */
.friend-apply-section {
  margin-top: 30px;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.badge {
  background-color: #ff5252;
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: 8px;
}

.apply-list {
  margin-top: 15px;
}

.apply-item {
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
}

.apply-item:last-child {
  border-bottom: none;
}

.apply-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 15px;
}

.apply-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.apply-avatar .default-avatar {
  width: 100%;
  height: 100%;
  background-color: #1976d2;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 600;
}

.apply-info {
  flex: 1;
  min-width: 0;
}

.apply-name {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 6px;
}

.apply-message {
  font-size: 13px;
  color: #999999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.apply-actions {
  display: flex;
  gap: 10px;
}

.empty-applies {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 30px 0;
  color: #999999;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-container {
    padding: 10px;
  }
  
  .profile-content {
    padding: 15px;
  }
  
  .avatar-container img,
  .avatar-container .default-avatar {
    width: 80px;
    height: 80px;
  }
  
  .avatar-container .default-avatar {
    font-size: 32px;
  }
}
</style>