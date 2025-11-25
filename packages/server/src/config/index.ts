import { loadEnvConfig } from './envLoader.js'
import type { EnvConfig } from '../types/env.js'

/**
 * 加载环境配置
 * 返回配置对象，不存储在全局变量中
 */
export function loadConfig(env: string): EnvConfig {
  return loadEnvConfig(env)
}
