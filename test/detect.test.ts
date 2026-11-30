import { describe, expect, it } from 'vitest'
import { EYES_CLOSED_MS, YAWN_MS, idle, measure, step, type Point } from '../src/drowsiness/detect'

const open = { eyes: 0.3, mouth: 0.1 }
const shut = { eyes: 0.1, mouth: 0.1 }
const yawn = { eyes: 0.3, mouth: 0.8 }

describe('step', () => {
  it('ignores a blink', () => {
    const first = step(idle, shut, 0)
    expect(step(first.timers, shut, 200).state).toBe('awake')
    expect(step(first.timers, open, 300).timers.eyesSince).toBeNull()
  })

  it('reports drowsy once eyes stay shut', () => {
    expect(step(step(idle, shut, 0).timers, shut, EYES_CLOSED_MS).state).toBe('drowsy')
  })

  it('reports a yawn once the mouth stays open', () => {
    expect(step(step(idle, yawn, 0).timers, yawn, YAWN_MS).state).toBe('yawning')
  })
})

describe('measure', () => {
  it('computes aspect ratios in pixel space', () => {
    const face: Point[] = Array.from({ length: 478 }, () => ({ x: 0, y: 0 }))
    const eye = ([p1, p2, p3, p4, p5, p6]: number[]) => {
      face[p1] = { x: 0, y: 0.5 }
      face[p4] = { x: 0.1, y: 0.5 }
      for (const top of [p2, p3]) face[top] = { x: 0.05, y: 0.49 }
      for (const bottom of [p5, p6]) face[bottom] = { x: 0.05, y: 0.51 }
    }
    eye([362, 385, 387, 263, 373, 380])
    eye([33, 160, 158, 133, 153, 144])
    face[78] = { x: 0.4, y: 0.7 }
    face[308] = { x: 0.6, y: 0.7 }
    face[13] = { x: 0.5, y: 0.65 }
    face[14] = { x: 0.5, y: 0.75 }
    const result = measure(face, 1000, 1000)
    expect(result.eyes).toBeCloseTo(0.2)
    expect(result.mouth).toBeCloseTo(0.5)
  })
})
