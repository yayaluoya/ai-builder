import Koa from 'koa'
import KoaStatic from 'koa-static'
import KoaMount from 'koa-mount'
import { SHARED_CONSTANT, sharedFunction } from '@ai-builder/shared'
import { ServerPort, ContentRecommendationWebName } from '@ai-builder/shared/constants/index'
import path from 'path'
import fs from 'fs'
import { getPackagesPath } from './pathManager.js'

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

// response
app.use(async (ctx) => {
  ctx.body = 'Hello World'
})

app.listen(ServerPort, () => {
  console.log(`Server running at http://127.0.0.1:${ServerPort}/`)
  console.log('From shared package:', SHARED_CONSTANT)
  console.log('From shared package:', sharedFunction())
})
