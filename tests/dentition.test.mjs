import { test } from 'node:test'
import assert from 'node:assert/strict'
import { tooth, dentition, tasks, grade } from '../src/lib/dentition.ts'

test('FDI maps upper and lower teeth from the patient perspective', () => {
  for (const primary of [false, true]) {
    const ids = dentition(primary)
    assert.equal(new Set(ids).size, primary ? 20 : 32)
    for (const id of ids) {
      const t = tooth(id)
      assert.equal(t.primary, primary)
      assert.equal(t.upper, [1, 2, 5, 6].includes(t.quadrant))
      assert.equal(t.right, [1, 4, 5, 8].includes(t.quadrant))
      if (primary) assert.ok(![4, 5].includes(t.kind))
    }
    for (const chart of [true, false]) {
      const round = tasks(primary, chart)
      assert.equal(new Set(round.map((q) => q.id)).size, 8)
      for (const q of round) {
        assert.ok(ids.includes(q.id))
        if (chart) assert.ok(tooth(q.id).position >= 4)
        assert.ok(grade(q, q.id, [...q.surfaces].reverse().join('')))
        assert.ok(!grade(q, q.id, q.surfaces + 'M'))
        assert.ok(!grade(q, 0, q.surfaces))
      }
    }
  }
  for (const invalid of [0, 19, 30, 49, 56, 86, 91]) assert.throws(() => tooth(invalid))
})
