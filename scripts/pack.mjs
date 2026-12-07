// 打一个可以直接发给老师的 zip：解压 → 双击模板里的 index.html 就能用。
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const stage = resolve(root, '.pack/edu-agent-kit')
const out = resolve(root, 'edu-agent-kit.zip')

if (!existsSync(resolve(root, 'dist/edu-agent.js'))) {
  console.error('先跑构建：npx vite build && node scripts/sync-template.mjs')
  process.exit(1)
}

rmSync(stage, { recursive: true, force: true })
mkdirSync(stage, { recursive: true })

const items = ['README.md', 'AGENTS.md', '提示词.md', '接入指南.md', 'llms.txt', 'templates', 'demo', 'docs', 'server']
for (const item of items) {
  const from = resolve(root, item)
  if (existsSync(from)) cpSync(from, resolve(stage, item), { recursive: true })
}

// 老师的 zip 里只留封面图：设置截图和研究笔记是给开发者看的
rmSync(resolve(stage, 'docs/research'), { recursive: true, force: true })
for (const shot of ['docs/settings-model.png', 'docs/settings-look.png', 'docs/settings-deepseek.png', 'docs/preview-site.png']) {
  const p = resolve(stage, shot)
  if (existsSync(p)) rmSync(p, { force: true })
}

// README 里那张设置截图对照表在 zip 里会缺图，整段去掉
const readme = resolve(stage, 'README.md')
if (existsSync(readme)) {
  const kept = readFileSync(readme, 'utf8')
    .split('\n')
    .filter((line) => !/settings-(model|look|deepseek)\.png/.test(line) && !/^\| 设置 · 初级.*设置 · 外观/.test(line) && !/^\| --- \| --- \|$/.test(line))
    .join('\n')
  writeFileSync(readme, kept)
}

rmSync(out, { force: true })

// 文件名里有中文，用 python 的 zipfile 才会写 UTF-8 标记（macOS 的 zip 不支持 -UN）
try {
  execFileSync(
    'python3',
    [
      '-c',
      `import os, zipfile
root, out = ${JSON.stringify(resolve(root, '.pack'))}, ${JSON.stringify(out)}
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for base, _, files in os.walk(root):
        for name in files:
            full = os.path.join(base, name)
            z.write(full, os.path.relpath(full, root))`,
    ],
    { stdio: 'inherit' },
  )
} catch {
  execFileSync('zip', ['-qr', out, 'edu-agent-kit'], { cwd: resolve(root, '.pack') })
}

console.log(`打包完成：${out}（${Math.round(statSync(out).size / 1024)} KB）`)
rmSync(resolve(root, '.pack'), { recursive: true, force: true })
