// Same idea as the original Python project: eye aspect ratio and lip distance,
// measured here on MediaPipe's face mesh instead of dlib's 68 points.
export type Point = { x: number; y: number }

const LEFT_EYE = [362, 385, 387, 263, 373, 380]
const RIGHT_EYE = [33, 160, 158, 133, 153, 144]
const LIPS = { top: 13, bottom: 14, left: 78, right: 308 }

export const EYES_CLOSED_BELOW = 0.2
export const MOUTH_OPEN_ABOVE = 0.55
export const EYES_CLOSED_MS = 1500
export const YAWN_MS = 1200

export type State = 'awake' | 'drowsy' | 'yawning'
export type Timers = { eyesSince: number | null; mouthSince: number | null }

export const idle: Timers = { eyesSince: null, mouthSince: null }

function distance(a: Point, b: Point, width: number, height: number) {
  return Math.hypot((a.x - b.x) * width, (a.y - b.y) * height)
}

export function measure(face: Point[], width: number, height: number) {
  const d = (a: number, b: number) => distance(face[a], face[b], width, height)
  const ear = ([p1, p2, p3, p4, p5, p6]: number[]) => (d(p2, p6) + d(p3, p5)) / (2 * d(p1, p4))
  return {
    eyes: (ear(LEFT_EYE) + ear(RIGHT_EYE)) / 2,
    mouth: d(LIPS.top, LIPS.bottom) / d(LIPS.left, LIPS.right),
  }
}

/** A blink or a word is not an alert: a sign has to last before it counts. */
export function step(timers: Timers, { eyes, mouth }: { eyes: number; mouth: number }, now: number) {
  const next: Timers = {
    eyesSince: eyes < EYES_CLOSED_BELOW ? (timers.eyesSince ?? now) : null,
    mouthSince: mouth > MOUTH_OPEN_ABOVE ? (timers.mouthSince ?? now) : null,
  }
  let state: State = 'awake'
  if (next.eyesSince !== null && now - next.eyesSince >= EYES_CLOSED_MS) state = 'drowsy'
  else if (next.mouthSince !== null && now - next.mouthSince >= YAWN_MS) state = 'yawning'
  return { timers: next, state }
}
