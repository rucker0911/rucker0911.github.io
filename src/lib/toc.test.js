import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getHeadings } from './toc.js'

test('getHeadings: 只取 h2、h3，略過程式區塊內的井字號', () => {
  const body = ['# 標題', '## **目標** (2025)', '```sh', '## 註解', '```', '### `run_sync`', '#### 太深'].join('\n')
  assert.deepEqual(getHeadings(body), [
    { depth: 2, text: '目標 (2025)', id: 'h-2' },
    { depth: 3, text: 'run_sync', id: 'h-6' },
  ])
})
