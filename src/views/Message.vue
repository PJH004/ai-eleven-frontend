<template>
  <div class="message-container">
    <div class="nav-bar">
      <van-icon name="arrow-left" @click="goBack" class="back-icon" />
      <h1 class="nav-title">{{ friendName }}</h1>
      <div class="nav-right">
        <span class="online-status" :class="{ online: friendOnline }">
          {{ friendOnline ? '在线' : '离线' }}
        </span>
      </div>
    </div>
    
    <div class="chat-messages" ref="messagesContainer">
      <div v-for="(message, index) in messages" :key="message.id || index" class="message" :class="message.role">
        <div class="message-content">
          <div class="message-text">{{ message.content }}</div>
          <div class="message-time">{{ formatTime(message.sendTime) }}</div>
        </div>
      </div>
      <van-loading v-if="sendingMessage" type="spinner" color="#1976d2" class="loading-indicator" />
    </div>
    
    <div class="chat-input">
      <van-field
        v-model="messageInput"
        type="textarea"
        placeholder="请输入消息..."
        :rows="3"
        :disabled="sendingMessage || !connected"
        @keyup.enter="sendMessage"
      />
      <van-button 
        type="primary" 
        @click="sendMessage" 
        :disabled="!messageInput.trim() || sendingMessage || !connected"
        class="send-btn"
      >
        发送
      </van-button>
    </div>
    
    <!-- 连接状态提示 -->
    <div v-if="!connected" class="connection-status">
      <van-icon name="wifi-off" />
      <span>连接断开，正在重连...</span>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';
import request from '../api/request';

export default {
  name: 'Message',
  data() {
    return {
      friendId: this.$route.params.id,
      friendName: decodeURIComponent(this.$route.params.name || '好友'),
      messages: [],
      messageInput: '',
      sendingMessage: false,
      ws: null,
      connected: false,
      reconnectInterval: null,
      currentUserId: null,
      friendOnline: false
    }
  },
  mounted() {
    this.getCurrentUserId();
    this.fetchMessages();
    this.connectWebSocket();
  },
  beforeUnmount() {
    if (this.ws) {
      this.ws.close();
    }
    if (this.reconnectInterval) {
      clearInterval(this.reconnectInterval);
    }
  },
  methods: {
    // 获取当前用户ID
    getCurrentUserId() {
      const userId = localStorage.getItem('userId');
      if (userId) {
        this.currentUserId = userId;
      } else {
        // 如果没有缓存的userId，从用户信息接口获取
        request.get('/auth/user/info')
          .then(response => {
            if (response.code === 200 && response.data.id) {
              this.currentUserId = response.data.id.toString();
              localStorage.setItem('userId', this.currentUserId);
            }
          })
          .catch(error => {
            console.error('获取用户ID失败:', error);
          });
      }
    },
    
    // 获取消息列表
    fetchMessages() {
      request.get(`/messages/history?receiverId=${this.friendId}`)
        .then(response => {
          if (response.code === 200) {
            // 将消息按时间排序（后端返回的是倒序）
            const historyMessages = response.data.reverse().map(msg => ({
              id: msg.id,
              content: msg.content,
              sendTime: msg.sendTime,
              role: msg.isSelf ? 'self' : 'other',
              senderId: msg.senderId,
              receiverId: msg.receiverId
            }));
            this.messages = historyMessages;
            this.scrollToBottom();
          } else {
            showToast({ message: '获取聊天记录失败', duration: 2000 });
          }
        })
        .catch(error => {
          console.error('获取聊天记录失败:', error);
        });
    },
    
    // 连接WebSocket
    connectWebSocket() {
      const token = localStorage.getItem('token');
      if (!token) {
        showToast({ message: '请先登录', duration: 2000 });
        return;
      }
      
      // 移除Bearer前缀
      const tokenValue = token.startsWith('Bearer ') ? token.substring(7) : token;
      const wsUrl = `ws://localhost:8080/ws?token=${tokenValue}`;
      
      console.log('连接WebSocket:', wsUrl);
      
      this.ws = new WebSocket(wsUrl);
      
      this.ws.onopen = () => {
        console.log('WebSocket连接已建立');
        this.connected = true;
        if (this.reconnectInterval) {
          clearInterval(this.reconnectInterval);
          this.reconnectInterval = null;
        }
      };
      
      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('收到消息:', message);
          
          // 检查是否是发给当前用户的消息
          if (message.receiverId === this.currentUserId && message.senderId === this.friendId) {
            this.messages.push({
              id: message.id,
              content: message.content,
              sendTime: message.sendTime || new Date().toISOString(),
              role: 'other',
              senderId: message.senderId,
              receiverId: message.receiverId
            });
            this.scrollToBottom();
          }
        } catch (error) {
          console.error('解析WebSocket消息失败:', error);
        }
      };
      
      this.ws.onerror = (error) => {
        console.error('WebSocket错误:', error);
        this.connected = false;
      };
      
      this.ws.onclose = () => {
        console.log('WebSocket连接已关闭');
        this.connected = false;
        // 自动重连
        this.scheduleReconnect();
      };
    },
    
    // 定时重连
    scheduleReconnect() {
      if (this.reconnectInterval) {
        clearInterval(this.reconnectInterval);
      }
      this.reconnectInterval = setInterval(() => {
        console.log('尝试重新连接WebSocket...');
        this.connectWebSocket();
      }, 5000);
    },
    
    // 发送消息
    sendMessage() {
      if (!this.messageInput.trim() || !this.connected) {
        return;
      }
      
      this.sendingMessage = true;
      
      const message = {
        senderId: this.currentUserId,
        receiverId: this.friendId,
        content: this.messageInput.trim(),
        type: 'text'
      };
      
      this.ws.send(JSON.stringify(message));
      
      // 添加到消息列表
      this.messages.push({
        id: Date.now(),
        content: this.messageInput.trim(),
        sendTime: new Date().toISOString(),
        role: 'self',
        senderId: this.currentUserId,
        receiverId: this.friendId
      });
      
      this.messageInput = '';
      this.sendingMessage = false;
      this.scrollToBottom();
    },
    
    // 滚动到底部
    scrollToBottom() {
      setTimeout(() => {
        const container = this.$refs.messagesContainer;
        if (container) {
          container.scrollTop = container.scrollHeight;
        }
      }, 100);
    },
    
    // 格式化时间
    formatTime(timeString) {
      if (!timeString) {
        return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      }
      try {
        const date = new Date(timeString);
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      } catch (e) {
        return timeString;
      }
    },
    
    // 返回上一页
    goBack() {
      this.$router.back();
    }
  }
}
</script>

<style scoped>
.message-container {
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
  width: 60px;
  text-align: right;
}

.online-status {
  font-size: 12px;
  color: #999999;
}

.online-status.online {
  color: #4caf50;
}

/* 聊天消息 */
.chat-messages {
  height: calc(100vh - 156px);
  overflow-y: auto;
  padding: 20px;
  background-color: #f9f9f9;
}

.message {
  margin-bottom: 20px;
  max-width: 70%;
}

.message.self {
  margin-left: auto;
}

.message.other {
  margin-right: auto;
}

.message-content {
  padding: 12px 16px;
  border-radius: 18px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  word-break: break-word;
}

.message.self .message-content {
  background-color: #1976d2;
  color: #ffffff;
  border-bottom-right-radius: 4px;
}

.message.other .message-content {
  background-color: #ffffff;
  color: #333333;
  border-bottom-left-radius: 4px;
}

.message-text {
  line-height: 1.5;
  margin-bottom: 4px;
}

.message-time {
  font-size: 12px;
  opacity: 0.7;
  text-align: right;
}

.loading-indicator {
  display: flex;
  justify-content: center;
  margin: 10px 0;
}

/* 聊天输入 */
.chat-input {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 15px 20px;
  background-color: #ffffff;
  border-top: 1px solid #e0e0e0;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

.send-btn {
  margin-top: 10px;
  width: 100%;
  height: 44px;
  font-size: 15px;
  font-weight: 600;
}

/* 连接状态提示 */
.connection-status {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(0, 0, 0, 0.7);
  color: #ffffff;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 200;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chat-messages {
    height: calc(100vh - 148px);
    padding: 15px;
  }
  
  .message {
    max-width: 85%;
  }
  
  .chat-input {
    padding: 12px 15px;
  }
}
</style>
