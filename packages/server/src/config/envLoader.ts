import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
import { getServerPath } from '../pathManager.js'
import type { EnvConfig } from '../types/env.js'

/**
 * 加载环境配置文件
 * 按照顺序加载：.env, .env.{env}, .env.{env}.local
 * 后面的配置会覆盖前面的配置
 *
 * 优先级（从高到低）：
 * 1. 系统环境变量（通过系统设置的环境变量，不会被配置文件覆盖）
 * 2. .env.{env}.local（本地覆盖配置）
 * 3. .env.{env}（环境特定配置）
 * 4. .env（基础配置）
 *
 * 注意：配置值不会存储在全局变量中，只返回配置对象
 */
export function loadEnvConfig(env: string): EnvConfig {
  const serverPath = getServerPath()
  const configFiles = ['.env', `.env.local`, `.env.${env}`, `.env.${env}.local`]

  // 保存系统环境变量（在加载配置文件之前）
  const systemEnv: Record<string, string | undefined> = {}
  for (const key in process.env) {
    systemEnv[key] = process.env[key]
  }

  // 按顺序加载配置文件，后面的会覆盖前面的
  // 使用 override: true 让后面的文件可以覆盖前面的配置
  for (const configFile of configFiles) {
    const configPath = path.resolve(serverPath, configFile)

    if (fs.existsSync(configPath)) {
      const result = dotenv.config({ path: configPath, override: true })
      if (result.error) {
        console.warn(`警告: 加载配置文件 ${configFile} 时出错:`, result.error.message)
      } else {
        console.log(`已加载配置文件: ${configFile}`)
      }
    }
  }

  // 提取需要的配置值（在恢复系统环境变量之前）
  const config: EnvConfig = {
    BILIBILI_TOKEN: process.env.BILIBILI_TOKEN,
  }

  // 恢复系统环境变量（确保系统环境变量不被修改）
  for (const key in systemEnv) {
    if (systemEnv[key] !== undefined) {
      process.env[key] = systemEnv[key]!
    }
  }

  return config
}
