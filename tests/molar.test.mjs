import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TrainingMolar, N, columns } from '../src/lib/molar.ts'
test('model geometry, exposure, excess, finishing, undo and reset', () => {
  const m = new TrainingMolar(),
    i = (N * N - 1) / 2
  const before = m.height(i)
  assert.equal(m.stats().exposed, false)
  m.stroke('orbit', 0, 0, 0.15)
  assert.equal(m.height(i), before)
  m.snapshot()
  for (let n = 0; n < 3; n++) m.stroke('cut', 0, 0, 0.15)
  assert.ok(m.height(i) < before)
  assert.equal(m.stats().restored, 0)
  m.stroke('fill', 0, 0, 0.15)
  m.stroke('fill', 0, 0, 0.15)
  assert.ok(m.height(i) > before)
  assert.ok(m.stats().high > 0)
  const high = m.height(i)
  m.stroke('polish', 0, 0, 0.15)
  assert.ok(m.height(i) < high)
  m.undo()
  assert.equal(m.height(i), before)
  for (let n = 0; n < 30; n++) m.stroke('cut', 0, 0, 0.15)
  assert.equal(m.stats().exposed, true)
  m.reset()
  assert.equal(m.stats().exposed, false)
  assert.ok(columns.every((c, j) => m.height(j) === c.surface))
})
