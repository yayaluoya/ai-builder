import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const getRootPath = () => {
  return path.resolve(__dirname, '../../..')
}

export const getPackagesPath = () => {
  return path.resolve(getRootPath(), 'packages')
}

export const getServerPath = () => {
  return path.resolve(getPackagesPath(), 'server')
}

export const getServerDistPath = () => {
  return path.resolve(getServerPath(), 'dist')
}
