import assert from 'node:assert/strict'
import test from 'node:test'
import { createPile } from '../src/components/sections/letterPile.js'

for (const [width, height] of [[390, 608], [1418, 678], [3440, 1080]]) {
  test(`letters drop together and settle in low, uneven clusters at ${width} × ${height}`, t => {
    let seed = 121
    t.mock.method(Math, 'random', () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    })
    const pile = createPile(width, height)
    function positions() {
      const glyphs = []
      pile.paint({
        canvas: { width, height },
        resetTransform() {}, clearRect() {}, fillText() {},
        setTransform(a, b, c, d, x, y) { glyphs.push({ x, y }) },
      }, 1)
      return glyphs
    }

    const mark = positions()
    pile.advance(1 / 120)
    const first = positions()
    assert.equal(first.length, mark.length)
    assert.ok(first.every((p, i) => p.y > mark[i].y))
    for (let frame = 0; pile.advance(1 / 60); frame++) assert.ok(frame < 180)

    const landed = positions()
    assert.equal(landed.length, Math.floor(mark.length * 1.5))
    const bins = Array(10).fill(0)
    const heights = Array(bins.length).fill(0)
    for (const { x, y } of landed) {
      assert.ok(y > height * .7 && y <= height)
      const index = Math.floor(x / width * bins.length)
      bins[index]++
      heights[index] = Math.max(heights[index], height - y)
    }
    const expected = landed.length / bins.length
    assert.ok(bins.every(n => n > expected * .5 && n < expected * 1.55), bins.join(', '))
    assert.ok(bins[4] + bins[5] < landed.length * .27, 'too many letters in the center')
    const meanHeight = heights.reduce((sum, h) => sum + h, 0) / heights.length
    assert.ok(Math.max(...heights) - Math.min(...heights) > meanHeight * .15, 'flat top')
    for (const x of [width * .05, width * .95]) {
      const point = { x, y: height - 5, time: 3000 }
      assert.ok(pile.scatter(point, point, true))
    }
    pile.advance(1 / 60)
    assert.equal(positions().length, landed.length)
    pile.settle()
    assert.equal(positions().length, landed.length)
  })
}
