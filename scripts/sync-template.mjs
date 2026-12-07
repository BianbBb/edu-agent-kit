// 把构建产物同步进模板和演示，保证「下载即用」的副本不会过期。
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const src = resolve(root, 'dist/edu-agent.js')

if (!existsSync(src)) {
  console.error('dist/edu-agent.js 不存在，先跑构建。')
  process.exit(1)
}

for (const target of ['templates/starter/edu-agent.js', 'demo/edu-agent.js']) {
  const dest = resolve(root, target)
  mkdirSync(dirname(dest), { recursive: true })
  copyFileSync(src, dest)
  console.log(`synced → ${target}`)
}
