<template>
  <div class="bilibili-feed">
    <div class="header">
      <h1>Bilibili 推荐内容</h1>
    </div>

    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <div v-if="loading && videos.length === 0" class="loading">加载中...</div>

    <div v-else-if="videos.length === 0" class="empty">暂无内容</div>

    <div v-else class="video-list">
      <div
        v-for="video in videos"
        :key="video.bvid"
        class="video-item"
        @click="openVideo(video.uri)"
      >
        <div class="video-thumbnail-small">
          <img :src="getCoverUrl(video.pic)" :alt="video.title" />
          <div class="duration-small">{{ formatDuration(video.duration) }}</div>
        </div>
        <div class="video-content">
          <h3 class="video-title-large">{{ video.title }}</h3>
          <div class="video-meta">
            <div class="owner">
              <img v-if="video.owner.face" :src="video.owner.face" class="owner-avatar" />
              <span class="owner-name">{{ video.owner.name }}</span>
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

    <div v-if="loading" class="loading-more">加载中...</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getBilibiliRecommend, API_BASE_URL } from '../api/bilibili'
import type { BilibiliVideo } from '@ai-builder/shared/types/index'

const videos = ref<BilibiliVideo[]>([])
const loading = ref(false)
const error = ref('')

// 加载推荐内容
const loadRecommend = async () => {
  if (loading.value) return

  loading.value = true
  error.value = ''

  try {
    const response = await getBilibiliRecommend()
    if (response.code === 0) {
      // 去重，避免重复添加相同的视频
      const existingBvids = new Set(videos.value.map((v) => v.bvid))
      const newVideos = response.data.videos.filter((video) => !existingBvids.has(video.bvid))
      videos.value = [...videos.value, ...newVideos]
    } else {
      error.value = response.message || '获取推荐内容失败'
    }
  } catch (err: any) {
    error.value = err.message || '网络错误，请检查服务器是否运行'
    console.error('Failed to load recommend:', err)
  } finally {
    loading.value = false
  }
}

const handleScroll = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const scrollHeight = document.documentElement.scrollHeight
  const clientHeight = window.innerHeight

  // 当滚动到距离底部 200px 时加载推荐内容
  if (scrollTop + clientHeight >= scrollHeight - 200) {
    loadRecommend()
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
  if (/^\d+$/.test(duration)) {
    const seconds = parseInt(duration)
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }
  return duration
}

const getCoverUrl = (url: string): string => {
  if (!url) return ''
  return `${API_BASE_URL}/api/bilibili/cover?url=${encodeURIComponent(url)}`
}

onMounted(async () => {
  // 初始加载一次推荐内容
  await loadRecommend()
  // 监听滚动事件
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.bilibili-feed {
  padding: 32px 24px 48px;
  width: 100%;
  max-width: 960px;
  box-sizing: border-box;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
  font-size: 26px;
  color: #2f3542;
  font-weight: 600;
}

.error-message {
  padding: 16px 18px;
  background-color: #fdecef;
  color: #a23c50;
  border-radius: 16px;
  margin-bottom: 20px;
  border: 1px solid rgba(162, 60, 80, 0.2);
}

.loading,
.empty {
  text-align: center;
  padding: 40px 0;
  color: #6f7785;
  font-size: 16px;
}

.video-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.video-item {
  display: flex;
  gap: 16px;
  background: #fbfbfd;
  border-radius: 18px;
  padding: 16px;
  border: 1px solid rgba(61, 81, 114, 0.08);
  box-shadow: 0 12px 35px rgba(33, 64, 96, 0.08);
  cursor: pointer;
  transition: box-shadow 0.25s, background-color 0.25s;
}

.video-item:hover {
  box-shadow: 0 18px 45px rgba(33, 64, 96, 0.15);
  background-color: #f8f9fe;
}

.video-thumbnail-small {
  position: relative;
  width: 136px;
  min-width: 136px;
  height: 76px;
  background: linear-gradient(145deg, #e3e8f2, #f3f6fb);
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
}

.video-thumbnail-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.duration-small {
  position: absolute;
  bottom: 4px;
  right: 4px;
  background-color: rgba(32, 40, 58, 0.7);
  color: white;
  padding: 3px 6px;
  border-radius: 6px;
  font-size: 11px;
}

.video-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.video-title-large {
  margin: 0 0 10px 0;
  font-size: 17px;
  font-weight: 600;
  color: #283246;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-clamp: 3;
}

.video-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: #5b6474;
  margin-top: auto;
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

.owner-name {
  color: #5b6474;
}

.stats {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #8b92a3;
}

.stats span {
  white-space: nowrap;
}

.loading-more {
  text-align: center;
  padding: 24px 0;
  color: #5f6d85;
  font-size: 14px;
}
</style>
