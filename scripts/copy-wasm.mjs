// Self-host the MediaPipe WASM files so no third-party script runs on the site.
import { cpSync } from 'node:fs'

cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/mediapipe', { recursive: true })
