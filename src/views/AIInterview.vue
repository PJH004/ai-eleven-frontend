<template>
  <div class="ai-interview-container">
    <h1>AI模拟面试</h1>
    
    <div class="interview-simulator">
      <div class="interview-setup">
        <van-field
          v-model="interviewForm.position"
          name="position"
          label="面试岗位"
          placeholder="请输入面试岗位"
          required
        />
        <van-button type="primary" @click="startInterview" :loading="interviewLoading" class="start-btn">
          开始面试
        </van-button>
      </div>
      
      <!-- 面试对话区域 -->
      <div v-if="interviewStarted" class="interview-chat">
        <div class="chat-messages">
          <div v-for="(message, index) in chatMessages" :key="index" class="message" :class="message.role">
            <div class="message-content">
              <div class="message-role">{{ message.role === 'user' ? '我' : '面试官' }}</div>
              <div class="message-text">{{ message.content }}</div>
            </div>
          </div>
          <van-loading v-if="sendingMessage" type="spinner" color="#1976d2" class="loading-indicator" />
        </div>
        
        <div class="chat-input">
          <van-field
            v-model="interviewInput"
            type="textarea"
            placeholder="请输入你的回答..."
            :rows="3"
            :disabled="sendingMessage"
          />
          <van-button 
            type="primary" 
            @click="sendMessage" 
            :disabled="!interviewInput || sendingMessage"
            class="send-btn"
          >
            发送
          </van-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { showToast } from 'vant';

export default {
  name: 'AIInterview',
  data() {
    return {
      // 模拟面试
      interviewForm: {
        position: ''
      },
      interviewLoading: false,
      interviewStarted: false,
      chatMessages: [],
      interviewInput: '',
      sendingMessage: false
    }
  },
  methods: {
    // 开始面试
    startInterview() {
      if (!this.interviewForm.position) {
        showToast('请输入面试岗位');
        return;
      }
      
      this.interviewLoading = true;
      
      import('../api/request').then(({ default: request }) => {
        request.post('/interview/start', this.interviewForm)
          .then(response => {
            this.interviewStarted = true;
            this.chatMessages = [{
              role: 'assistant',
              content: response.data
            }];
            showToast('面试开始');
          })
          .catch(error => {
            console.error('开始面试失败:', error);
            showToast('开始面试失败，请重试');
          })
          .finally(() => {
            this.interviewLoading = false;
          });
      });
    },
    
    // 发送消息
    sendMessage() {
      if (!this.interviewInput) {
        return;
      }
      
      // 添加用户消息
      this.chatMessages.push({
        role: 'user',
        content: this.interviewInput
      });
      
      const userInput = this.interviewInput;
      this.interviewInput = '';
      this.sendingMessage = true;
      
      import('../api/request').then(({ default: request }) => {
        request.post('/interview/chat', {
          position: this.interviewForm.position,
          messages: this.chatMessages
        })
        .then(response => {
          this.chatMessages.push({
            role: 'assistant',
            content: response.data
          });
        })
        .catch(error => {
          console.error('发送消息失败:', error);
          showToast('发送消息失败，请重试');
        })
        .finally(() => {
          this.sendingMessage = false;
        });
      });
    }
  }
}
</script>

<style scoped>
.ai-interview-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
  padding-top: 80px; /* 为顶部导航栏留出空间 */
}

h1 {
  text-align: center;
  color: #1976d2;
  margin-bottom: 30px;
}

.interview-simulator {
  background-color: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.interview-setup {
  margin-bottom: 30px;
}

.start-btn {
  margin-top: 20px;
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
}

.interview-chat {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.chat-messages {
  height: 400px;
  overflow-y: auto;
  padding: 20px;
  background-color: #f9f9f9;
}

.message {
  margin-bottom: 20px;
  max-width: 80%;
}

.message.user {
  margin-left: auto;
}

.message.assistant {
  margin-right: auto;
}

.message-content {
  padding: 12px 16px;
  border-radius: 18px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.message.user .message-content {
  background-color: #e3f2fd;
  color: #1976d2;
  border-bottom-right-radius: 4px;
}

.message.assistant .message-content {
  background-color: #ffffff;
  color: #333333;
  border-bottom-left-radius: 4px;
}

.message-role {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 4px;
  opacity: 0.7;
}

.message-text {
  line-height: 1.5;
}

.loading-indicator {
  display: flex;
  justify-content: center;
  margin: 10px 0;
}

.chat-input {
  padding: 20px;
  background-color: #ffffff;
  border-top: 1px solid #e0e0e0;
}

.send-btn {
  margin-top: 10px;
  width: 100%;
  height: 44px;
  font-size: 15px;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .ai-interview-container {
    padding: 10px;
  }
  
  .interview-simulator {
    padding: 15px;
  }
  
  .chat-messages {
    height: 300px;
    padding: 15px;
  }
  
  .message {
    max-width: 90%;
  }
}
</style>