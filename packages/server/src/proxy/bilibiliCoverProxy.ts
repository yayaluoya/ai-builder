import type { Context } from 'koa'
import axios from 'axios'
import { URL } from 'url'

const ALLOWED_HOST_SUFFIXES = ['bilibili.com', 'hdslb.com']

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function handleBilibiliCoverProxy(ctx: Context): Promise<void> {
  const url = ctx.query.url

  if (!url || typeof url !== 'string') {
    ctx.status = 400
    ctx.body = { message: 'Missing url parameter' }
    return
  }

  let targetUrl: URL
  try {
    targetUrl = new URL(url)
  } catch {
    ctx.status = 400
    ctx.body = { message: 'Invalid url parameter' }
    return
  }

  const hostname = targetUrl.hostname.toLowerCase()
  const isAllowed = ALLOWED_HOST_SUFFIXES.some(
    (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`)
  )

  if (!isAllowed) {
    ctx.status = 400
    ctx.body = { message: 'Host is not allowed' }
    return
  }

  try {
    const response = await axios.get<ArrayBuffer>(targetUrl.toString(), {
      responseType: 'arraybuffer',
      headers: {
        'User-Agent': USER_AGENT,
        Referer: 'https://www.bilibili.com/'
      },
      timeout: 15000
    })

    const contentType = response.headers['content-type'] || 'image/jpeg'
    ctx.set('Content-Type', contentType)
    ctx.set('Cache-Control', 'public, max-age=3600')
    ctx.body = Buffer.from(response.data)
  } catch (error: any) {
    console.error('Bilibili cover proxy error:', error?.message || error)
    ctx.status = 502
    ctx.body = { message: 'Failed to fetch cover image' }
  }
}

