import axios from 'axios'
import type { BilibiliVideo } from '@ai-builder/shared/types/index'
import { ServerPort } from '@ai-builder/shared/constants/port'

export const API_BASE_URL = `http://127.0.0.1:${ServerPort}`

export interface BilibiliRecommendResponse {
  code: number
  message: string
  data: {
    videos: BilibiliVideo[]
  }
}

export async function getBilibiliRecommend(): Promise<BilibiliRecommendResponse> {
  const response = await axios.get<BilibiliRecommendResponse>(
    `${API_BASE_URL}/api/bilibili/recommend`
  )
  return response.data
}
