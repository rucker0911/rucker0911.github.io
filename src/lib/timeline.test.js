import { test } from 'node:test'
import assert from 'node:assert/strict'
import { barPosition, formatPeriod, yearsBetween } from './timeline.js'
import { PROFILE_JOBS, PROFILE_PROJECTS } from './profile.js'

const NOW = new Date(2026, 11, 8)

test('formatPeriod: 沒有結束月份顯示至今', () => {
  assert.equal(formatPeriod({ start: '2026.05', end: null }), '2026.05 - 至今')
})

test('barPosition: 起訖月份都算在內，進行中算到本月', () => {
  const years = [2025, 2026]
  assert.deepEqual(barPosition({ start: '2025.01', end: '2025.12' }, years, NOW), { left: 0, width: 50 })
  assert.deepEqual(barPosition({ start: '2026.01', end: null }, years, NOW), { left: 50, width: 50 })
})

test('每個專案都落在所屬職位期間內', () => {
  const years = yearsBetween(PROFILE_JOBS, NOW)
  const edges = (item) => {
    const { left, width } = barPosition(item, years, NOW)
    return [left, left + width]
  }
  for (const project of PROFILE_PROJECTS) {
    const [jobStart, jobEnd] = edges(PROFILE_JOBS.find((job) => job.id === project.job))
    const [start, end] = edges(project)
    assert.ok(start >= jobStart - 1e-9 && end <= jobEnd + 1e-9, project.id)
  }
})
