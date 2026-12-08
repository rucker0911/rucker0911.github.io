import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { parseFrontmatter } from './frontmatter.js'

test('parseFrontmatter: 不依賴 Node 的 Buffer', () => {
  const { Buffer } = globalThis
  globalThis.Buffer = undefined
  try {
    const { data, body } = parseFrontmatter('---\r\ntitle: "a"\r\ndate: 2026-01-02\r\n---\r\n內文')
    assert.deepEqual(data, { title: 'a', date: '2026-01-02' })
    assert.equal(body, '內文')
  } finally {
    globalThis.Buffer = Buffer
  }
})

test('parseFrontmatter: 每篇文章都有可排序的日期與必要欄位', () => {
  const dir = new URL('../posts/', import.meta.url)
  for (const name of readdirSync(dir)) {
    const { data } = parseFrontmatter(readFileSync(new URL(name, dir), 'utf8'))
    assert.match(String(data.date), /^\d{4}-\d{2}-\d{2}$/, name)
    for (const key of ['title', 'category', 'excerpt']) assert.ok(data[key], `${name}: ${key}`)
  }
})
