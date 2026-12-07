// 打一个可以直接发给老师的 zip：解压 → 双击模板里的 index.html 就能用。
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs'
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

const items = ['README.md', 'AGENTS.md', 'llms.txt', 'templates', 'demo', 'docs', 'server']
for (const item of items) {
  const from = resolve(root, item)
  if (existsSync(from)) cpSync(from, resolve(stage, item), { recursive: true })
}

// 只留一张封面图，设置截图是开发者看的，别让老师的 zip 变重
for (const shot of ['docs/settings-model.png', 'docs/settings-look.png', 'docs/settings-deepseek.png']) {
  const p = resolve(stage, shot)
  if (existsSync(p)) rmSync(p, { force: true })
}

rmSync(out, { force: true })
try {
  execFileSync('zip', ['-qr', out, 'edu-agent-kit'], { cwd: resolve(root, '.pack') })
  console.log(`打包完成：${out}（${Math.round(statSync(out).size / 1024)} KB）`)
} catch {
  console.error('这台机器没有 zip 命令，改用系统压缩：右键 .pack/edu-agent-kit 文件夹。')
}
rmSync(resolve(root, '.pack'), { recursive: true, force: true })
