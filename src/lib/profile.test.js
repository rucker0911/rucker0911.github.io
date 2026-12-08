import test from 'node:test'
import assert from 'node:assert/strict'
import { PROFILE_PROJECTS, PROFILE_SKILL_GROUPS } from './profile.js'

test('每項技能都有專案用到', () => {
  const used = new Set(PROFILE_PROJECTS.flatMap((project) => project.stack))
  const unused = PROFILE_SKILL_GROUPS.flatMap((group) => group.items).filter((item) => !used.has(item))
  assert.deepEqual(unused, [])
})
