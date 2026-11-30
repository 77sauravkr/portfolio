import { useEffect, useRef, useState } from 'react'
import type { FaceLandmarker } from '@mediapipe/tasks-vision'
import { idle, measure, step, type State } from './detect'

const MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
const ALERT_EVERY_MS = 3000

type Phase = 'off' | 'loading' | 'on'

const headline: Record<State | 'noface', string> = {
  awake: 'Eyes open. All good.',
  drowsy: 'Wake up!',
  yawning: 'That was a big yawn.',
  noface: 'I cannot see a face.',
}

const spoken: Partial<Record<State, string>> = {
  drowsy: 'Wake up! You seem drowsy.',
  yawning: 'You are yawning. Take a break.',
}

async function loadModel() {
  const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')
  const files = await FilesetResolver.forVisionTasks('/mediapipe')
  return FaceLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: MODEL },
    runningMode: 'VIDEO',
    numFaces: 1,
  })
}

function explain(error: unknown) {
  const name = error instanceof Error ? error.name : ''
  if (name === 'NotAllowedError') return 'The camera is blocked. Allow it in the address bar, then start again.'
  if (name === 'NotFoundError') return 'No camera found on this device.'
  if (name === 'NotReadableError') return 'Another app is using the camera. Close it and try again.'
  return 'The detector could not start. Check your connection and try again.'
}

export function Detector() {
  const video = useRef<HTMLVideoElement>(null)
  const stopRef = useRef<() => void>(() => {})
  const run = useRef(0)
  const [phase, setPhase] = useState<Phase>('off')
  const [state, setState] = useState<State | 'noface'>('awake')
  const [reading, setReading] = useState({ eyes: 0, mouth: 0 })
  const [error, setError] = useState('')

  function stop() {
    run.current += 1
    stopRef.current()
    stopRef.current = () => {}
    speechSynthesis?.cancel()
    setPhase('off')
    setState('awake')
  }

  useEffect(() => () => stopRef.current(), [])

  async function start() {
    const id = ++run.current
    setError('')
    setPhase('loading')
    let stream: MediaStream | undefined
    let model: FaceLandmarker | undefined
    const release = () => {
      stream?.getTracks().forEach((t) => t.stop())
      model?.close()
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640 }, audio: false })
      model = await loadModel()
      // Stop was pressed while loading.
      if (id !== run.current) return release()
      const element = video.current!
      element.srcObject = stream
      await element.play()
      setPhase('on')

      let timers = idle
      let lastSpoken = -ALERT_EVERY_MS
      let frame = 0
      const tick = () => {
        const now = performance.now()
        const face = model!.detectForVideo(element, now).faceLandmarks[0]
        if (!face) {
          timers = idle
          setState('noface')
        } else {
          const values = measure(face, element.videoWidth, element.videoHeight)
          const result = step(timers, values, now)
          timers = result.timers
          setReading(values)
          setState(result.state)
          const words = spoken[result.state]
          if (words && now - lastSpoken >= ALERT_EVERY_MS) {
            lastSpoken = now
            speechSynthesis?.speak(new SpeechSynthesisUtterance(words))
          }
        }
        frame = requestAnimationFrame(tick)
      }
      tick()
      stopRef.current = () => {
        cancelAnimationFrame(frame)
        element.srcObject = null
        release()
      }
    } catch (cause) {
      release()
      if (id !== run.current) return
      setError(explain(cause))
      setPhase('off')
    }
  }

  return (
    <main className="detector">
      <p><a href="/#work">← Back to portfolio</a></p>
      <h2>Drowsiness detection.</h2>
      <p className="lead">Close your eyes for two seconds, or yawn. It will tell you.</p>

      <div className="card stage" data-state={phase === 'on' ? state : 'off'}>
        <video ref={video} playsInline muted aria-label="Your camera preview" />
        {phase !== 'on' && (
          <p className="placeholder">{phase === 'loading' ? 'Getting the face model ready…' : 'Your camera is off.'}</p>
        )}
      </div>

      <p className="verdict" role="status">{phase === 'on' ? headline[state] : ''}</p>
      {phase === 'on' && state !== 'noface' && (
        <p className="muted readings">Eye openness {reading.eyes.toFixed(2)} · Mouth openness {reading.mouth.toFixed(2)}</p>
      )}
      {error && <p role="alert">{error}</p>}

      <p>
        {phase === 'off' ? (
          <button type="button" className="button" onClick={start}>Start camera</button>
        ) : (
          <button type="button" className="button ghost" onClick={stop}>Stop</button>
        )}
      </p>

      <p className="muted">
        Video stays on your device. Nothing is recorded or uploaded. This is a demo, not a safety system: never rely on it
        while driving. Original{' '}
        <a href="https://github.com/77sauravkr/Drowsiness-and-Yawn-Detection-with-voice-alert" target="_blank" rel="noreferrer">
          Python version
        </a>.
      </p>
    </main>
  )
}
