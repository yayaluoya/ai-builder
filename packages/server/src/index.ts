import { Command } from 'commander'
import Koa from 'koa'
import KoaStatic from 'koa-static'
import KoaMount from 'koa-mount'
import { SHARED_CONSTANT, sharedFunction } from '@ai-builder/shared'
import { ServerPort, ContentRecommendationWebName } from '@ai-builder/shared/constants/index'
import path from 'path'
import fs from 'fs'
import { getPackagesPath } from './pathManager.js'
import { handleBilibiliRecommend } from './crawlers/bilibili.js'
import { handleBilibiliCoverProxy } from './proxy/bilibiliCoverProxy.js'
import { loadConfig } from './config/index.js'

// 使用 commander 解析命令行参数
const program = new Command()
program.option('-e, --env <env>', '环境类型 (dev, prod, test, local)', 'dev').parse(process.argv)

const options = program.opts()
const env = options.env || 'dev'

// 加载环境配置
console.log(`正在加载环境配置: ${env}`)
const envConfig = loadConfig(env)
console.log('环境配置加载完成', envConfig)

const app = new Koa()

// logger
app.use(async (ctx, next) => {
  await next()
  const rt = ctx.response.get('X-Response-Time')
  console.log(`${ctx.method} ${ctx.url} - ${rt}`)
})

// x-response-time
app.use(async (ctx, next) => {
  const start = Date.now()
  await next()
  const ms = Date.now() - start
  ctx.set('X-Response-Time', `${ms}ms`)
})

// Serve content-recommendation-web dist directory
const webDistPath = path.resolve(getPackagesPath(), ContentRecommendationWebName, 'dist')
if (!fs.statSync(webDistPath, { throwIfNoEntry: true }).isDirectory()) {
  throw new Error(`${ContentRecommendationWebName} dist directory not found`)
}
app.use(
  KoaMount(`/${ContentRecommendationWebName}`, KoaStatic(webDistPath, { index: 'index.html' }))
)

// 爬虫相关接口路由
app.use(async (ctx, next) => {
  // Bilibili 推荐内容接口
  if (ctx.path === '/api/bilibili/recommend') {
    await handleBilibiliRecommend(ctx, envConfig.BILIBILI_TOKEN)
    return
  }
  // Bilibili 封面代理
  if (ctx.path === '/api/bilibili/cover') {
    await handleBilibiliCoverProxy(ctx)
    return
  }
  await next()
})

// response
app.use(async (ctx) => {
  ctx.body = 'Hello World'
})

app.listen(ServerPort, () => {
  console.log(`Server running at http://127.0.0.1:${ServerPort}/`)
  console.log(`环境: ${env}`)
  console.log('From shared package:', SHARED_CONSTANT)
  console.log('From shared package:', sharedFunction())
})
