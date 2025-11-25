<template>
  <div class="bilibili-content">
    <div class="header">
      <h1>Bilibili 推荐内容</h1>
      <button @click="loadContent" :disabled="loading" class="refresh-btn">
        {{ loading ? '加载中...' : '刷新' }}
      </button>
    </div>

    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <div v-if="loading && videos.length === 0" class="loading">加载中...</div>

    <div v-else-if="videos.length === 0" class="empty">暂无内容</div>

    <div v-else class="video-grid">
      <div
        v-for="video in videos"
        :key="video.bvid"
        class="video-card"
        @click="openVideo(video.uri)"
      >
        <div class="video-thumbnail">
          <img :src="video.pic" :alt="video.title" />
          <div class="duration">{{ formatDuration(video.duration) }}</div>
        </div>
        <div class="video-info">
          <h3 class="video-title">{{ video.title }}</h3>
          <div class="video-meta">
            <div class="owner">
              <img v-if="video.owner.face" :src="video.owner.face" class="owner-avatar" />
              <span>{{ video.owner.name }}</span>
            </div>
            <div class="stats">
              <span>👁 {{ formatNumber(video.stat.view) }}</span>
              <span>💬 {{ formatNumber(video.stat.danmaku) }}</span>
              <span>👍 {{ formatNumber(video.stat.like) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getBilibiliRecommend } from '../api/bilibili'
import type { BilibiliVideo } from '@ai-builder/shared/types/index'

const videos = ref<BilibiliVideo[]>([])
const loading = ref(false)
const error = ref('')

const loadContent = async () => {
  loading.value = true
  error.value = ''
  try {
    const response = await getBilibiliRecommend()
    if (response.code === 0) {
      videos.value = response.data.videos
    } else {
      error.value = response.message || '获取数据失败'
    }
  } catch (err: any) {
    error.value = err.message || '网络错误，请检查服务器是否运行'
    console.error('Failed to load bilibili content:', err)
  } finally {
    loading.value = false
  }
}

const openVideo = (uri: string) => {
  if (uri) {
    window.open(uri, '_blank')
  }
}

const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toString()
}

const formatDuration = (duration: string): string => {
  if (!duration) return ''
  // 如果 duration 是秒数（数字字符串）
  if (/^\d+$/.test(duration)) {
    const seconds = parseInt(duration)
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }
  return duration
}

onMounted(() => {
  loadContent()
})
</script>

<style scoped>
.bilibili-content {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header h1 {
  margin: 0;
  font-size: 28px;
  color: #333;
}

.refresh-btn {
  padding: 8px 16px;
  background-color: #00a1d6;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.refresh-btn:hover:not(:disabled) {
  background-color: #0085b3;
}

.refresh-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.error-message {
  padding: 16px;
  background-color: #fee;
  color: #c33;
  border-radius: 4px;
  margin-bottom: 20px;
}

.loading,
.empty {
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 16px;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.video-card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.video-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.video-thumbnail {
  position: relative;
  width: 100%;
  padding-top: 56.25%; /* 16:9 aspect ratio */
  background-color: #f0f0f0;
  overflow: hidden;
}

.video-thumbnail img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.duration {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 2px 6px;
  border-radius: 2px;
  font-size: 12px;
}

.video-info {
  padding: 12px;
}

.video-title {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
  min-height: 2.8em;
}

.video-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #999;
}

.owner {
  display: flex;
  align-items: center;
  gap: 6px;
}

.owner-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
}

.stats {
  display: flex;
  gap: 8px;
}

.stats span {
  white-space: nowrap;
}
</style>
