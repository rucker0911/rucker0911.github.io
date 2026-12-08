import { load, JSON_SCHEMA } from 'js-yaml'

const FRONTMATTER = /^﻿?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/

/**
 * @param {string} content
 * @returns {{ data: Record<string, unknown>, body: string }}
 */
export function parseFrontmatter(content) {
  const match = content.match(FRONTMATTER)
  if (!match) return { data: {}, body: content }
  // JSON_SCHEMA 讓未加引號的日期維持字串，排序才不會混到 Date 物件
  const data = load(match[1], { schema: JSON_SCHEMA }) ?? {}
  return { data, body: content.slice(match[0].length).trimStart() }
}
