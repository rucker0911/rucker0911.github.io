// 打包後的 JS 不保留授權聲明，建置時另外產生一份清單
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))

function locate(name, from) {
  for (let dir = from; ; dir = dirname(dir)) {
    const candidate = join(dir, 'node_modules', name)
    if (existsSync(join(candidate, 'package.json'))) return candidate
    if (dir === dirname(dir)) return null
  }
}

const found = new Map()
const queue = Object.keys(readJson('package.json').dependencies).map((name) => [name, process.cwd()])
while (queue.length) {
  const [name, from] = queue.shift()
  const dir = locate(name, from)
  // @types 只有型別宣告，不會進到網站
  if (!dir || found.has(dir) || name.startsWith('@types/')) continue
  const pkg = readJson(join(dir, 'package.json'))
  const file = readdirSync(dir).find((entry) => /^(licen[cs]e|copying)/i.test(entry))
  const author = typeof pkg.author === 'string' ? pkg.author : pkg.author?.name
  const text = file ? readFileSync(join(dir, file), 'utf8').trim() : `Copyright ${author ?? 'the package authors'}`
  found.set(dir, `${pkg.name} ${pkg.version} (${pkg.license})\n\n${text}`)
  for (const dependency of Object.keys(pkg.dependencies ?? {})) queue.push([dependency, dir])
}

const entries = [...new Set(found.values())].sort()
writeFileSync('public/third-party-licenses.txt', `${entries.join('\n\n----------\n\n')}\n`)
console.log(`third-party-licenses.txt: ${entries.length} packages`)
