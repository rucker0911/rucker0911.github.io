import { parseFrontmatter } from './frontmatter'

/**
 * @typedef {Object} BlogPost
 * @property {string} slug 文章路徑識別（由檔名推導）
 * @property {string} title 顯示用標題
 * @property {string} date front matter 的 date（字串化）
 * @property {string} category 分類
 * @property {string[]} tags 標籤
 * @property {string} excerpt 摘要
 * @property {string} image 封面圖 URL（已含 base 或為絕對網址）
 * @property {string} body Markdown 本文（不含 YAML front matter）
 */

const postModules = import.meta.glob('../posts/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
})

function _slugFromPath(path) {
  const name = (path.split('/').pop() || '').replace(/\?.*$/, '')
  return name.replace(/\.md$/, '') || path
}

function _slugToTitle(slug) {
  return slug
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase())
    .join(' ')
}

function _normalizePostImage(raw) {
  if (raw == null) return ''
  const src = String(raw).trim()
  if (!src) return ''
  if (/^https?:\/\//i.test(src)) return src
  const base = import.meta.env.BASE_URL || '/'
  const relativePath = src.replace(/^\/+/, '')
  return base.endsWith('/') ? `${base}${relativePath}` : `${base}/${relativePath}`
}

/**
 * @param {string} path Vite glob 路徑
 * @param {unknown} raw 模組載入的原始字串
 * @returns {BlogPost|null}
 */
function _parsePost(path, raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null
  const { data, body } = parseFrontmatter(raw)
  const slug = _slugFromPath(path)
  return {
    slug,
    title: String(data.title || '').trim() || _slugToTitle(slug),
    date: data.date != null ? String(data.date) : '',
    category: data.category ?? '',
    tags: Array.isArray(data.tags) ? data.tags : [],
    excerpt: data.excerpt ?? '',
    image: _normalizePostImage(data.image),
    body
  }
}

let _postsCache = null
let _slugMap = null

function _buildCache() {
  if (_postsCache) return
  const posts = Object.entries(postModules)
    .map(([path, raw]) => _parsePost(path, raw))
    .filter(Boolean)
  // 日期降冪（最新在前），同日期時以 slug 升冪穩定排序
  _postsCache = posts.sort((a, b) => {
    if (b.date > a.date) return 1
    if (b.date < a.date) return -1
    return a.slug.localeCompare(b.slug)
  })
  _slugMap = new Map(_postsCache.map((p) => [p.slug, p]))
}

/** @returns {BlogPost[]} */
export function getAllPosts() {
  _buildCache()
  return _postsCache
}

/** @param {string} slug @returns {BlogPost|null} */
export function getPostBySlug(slug) {
  _buildCache()
  return _slugMap.get(slug) ?? null
}

/** @param {BlogPost[]} posts @returns {string[]} */
export function getCategories(posts) {
  const set = new Set(posts.map((p) => p.category).filter(Boolean))
  return [...set].sort()
}

/** 依使用次數由多到少 @param {BlogPost[]} posts @returns {string[]} */
export function getTags(posts) {
  const counts = new Map()
  for (const tag of posts.flatMap((p) => p.tags).filter(Boolean)) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  return [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || a.localeCompare(b))
}
