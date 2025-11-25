import type { Context } from 'koa'
import axios from 'axios'
import type { BilibiliVideo } from '@ai-builder/shared/types/index'

/**
 * 从 Bilibili API 获取推荐内容
 * @param bilibiliToken - Bilibili API Token（可选）
 */
async function fetchBilibiliRecommend(bilibiliToken?: string): Promise<BilibiliVideo[]> {
  const headers: Record<string, string> = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    Referer: 'https://www.bilibili.com/',
  }

  // 如果配置了 token，添加到请求头或参数中
  if (bilibiliToken) {
    // 根据 Bilibili API 的实际需求，token 可以添加到 Cookie 中
    // 或者作为请求参数
    headers['Cookie'] = `SESSDATA=${bilibiliToken}`
  }

  const response = await axios.get('https://api.bilibili.com/x/web-interface/index/top/feed/rcmd', {
    params: {
      fresh_type: 3,
      version: 1,
      ps: 20,
      ...(bilibiliToken ? { token: bilibiliToken } : {}),
    },
    headers,
  })

  if (response.data.code === 0 && response.data.data?.item) {
    // 转换数据格式
    const videos: BilibiliVideo[] = response.data.data.item.map((item: any) => {
      const video = item.content || item
      return {
        bvid: video.bvid || video.id || '',
        title: video.title || '',
        pic: video.pic || '',
        owner: {
          name: video.owner?.name || video.owner_name || '',
          face: video.owner?.face || video.owner_face || '',
        },
        stat: {
          view: video.stat?.view || video.view || 0,
          danmaku: video.stat?.danmaku || video.danmaku || 0,
          like: video.stat?.like || video.like || 0,
        },
        duration: video.duration || '',
        uri:
          video.uri ||
          video.short_link ||
          `https://www.bilibili.com/video/${video.bvid || video.id}`,
      }
    })
    return videos
  }

  throw new Error(response.data.message || '获取数据失败')
}

/**
 * Bilibili 推荐内容接口处理函数
 * @param ctx - Koa 上下文
 * @param bilibiliToken - Bilibili API Token（可选）
 */
export async function handleBilibiliRecommend(ctx: Context, bilibiliToken?: string): Promise<void> {
  try {
    // 设置 CORS 头
    ctx.set('Access-Control-Allow-Origin', '*')
    ctx.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    ctx.set('Access-Control-Allow-Headers', 'Content-Type')

    if (ctx.method === 'OPTIONS') {
      ctx.status = 200
      return
    }

    const videos = await fetchBilibiliRecommend(bilibiliToken)

    ctx.body = {
      code: 0,
      message: 'success',
      data: {
        videos,
      },
    }
  } catch (error: any) {
    console.error('Bilibili API error:', error)
    ctx.status = 500
    ctx.body = {
      code: -1,
      message: error.message || '服务器错误',
      data: {
        videos: [],
      },
    }
  }
}
