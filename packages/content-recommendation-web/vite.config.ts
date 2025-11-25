import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import {
  ContentRecommendationWebPort,
  ContentRecommendationWebName,
} from '@ai-builder/shared/constants/index'

// https://vite.dev/config/
export default defineConfig({
  base: `/${ContentRecommendationWebName}`,
  plugins: [vue()],
  server: {
    port: ContentRecommendationWebPort,
  },
})
