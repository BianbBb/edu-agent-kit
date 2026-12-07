// 打一个可以直接发给老师的 zip：解压 → 双击模板里的 index.html 就能用。
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const stage = resolve(root, '.pack/edu-agent-kit')
const out = resolve(root, 'edu-agent-kit.zip')

for (const required of ['edu-agent-kit', 'dist/edu-agent.js']) void required
if (!existsSync(resolve(root, 'dist/edu-agent.js'))) {
  console.error('先跑构建：npx vite build && node scripts/sync-template.mjs')
  process.exit(1)
}

rmSync(stage, { recursive: true, force: true })
mkdirSync(stage, { recursive: true })

const items = ['README.md', 'templates', 'demo', 'docs', 'server']
for (const item of items) {
  const from = resolve(root, item)
  if (existsSync(from)) cpSync(from, resolve(stage, item), { recursive: true })
}

rmSync(out, { force: true })
try {
  execFileSync('zip', ['-qr', out, 'edu-agent-kit'], { cwd: resolve(root, '.pack') })
  console.log(`打包完成：${out}`)
} catch {
  console.error('这台机器没有 zip 命令，改用系统压缩：右键 .pack/edu-agent-kit 文件夹。')
}
rmSync(resolve(root, '.pack'), { recursive: true, force: true })
