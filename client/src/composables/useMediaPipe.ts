import { ref, onUnmounted } from 'vue'
import { HandLandmarker, PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import {
  getAcupointTarget,
  getPressingFinger,
  distance,
  PRESS_THRESHOLD,
} from '@/utils/landmarks'
import type { Point } from '@/utils/landmarks'

// EMA smoothing factor — lower = smoother but more lag
const SMOOTH = 0.35

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function smoothPoint(prev: Point | null, curr: Point, factor: number): Point {
  if (!prev) return { x: curr.x, y: curr.y }
  return {
    x: lerp(prev.x, curr.x, factor),
    y: lerp(prev.y, curr.y, factor),
  }
}

export function useMediaPipe() {
  const isLoaded = ref(false)
  const isRunning = ref(false)
  const videoRef = ref<HTMLVideoElement | null>(null)
  const canvasRef = ref<HTMLCanvasElement | null>(null)

  // Current acupoint being targeted (set from CameraGuide)
  let acupointId = ''
  // Whether the finger is on target this frame
  const isOnTarget = ref(false)

  // Smoothed positions
  let smoothedTarget: Point | null = null
  let smoothedFinger: Point | null = null
  // Smoothed hand skeletons — keyed by hand index
  let smoothedHands: Point[][] = []

  let handLandmarker: HandLandmarker | null = null
  let poseLandmarker: PoseLandmarker | null = null
  let animationFrameId = 0
  let stream: MediaStream | null = null

  function setAcupoint(id: string) {
    acupointId = id
    // Reset smoothing on acupoint change
    smoothedTarget = null
    smoothedFinger = null
    smoothedHands = []
  }

  async function initialize() {
    if (isLoaded.value) return

    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
    )

    handLandmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numHands: 2,
    })

    poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numPoses: 1,
    })

    isLoaded.value = true
  }

  async function startCamera() {
    if (!isLoaded.value) await initialize()

    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: 'user' },
    })

    if (videoRef.value) {
      videoRef.value.srcObject = stream
      await videoRef.value.play()
    }

    isRunning.value = true
    detectFrame()
  }

  function stopCamera() {
    isRunning.value = false
    cancelAnimationFrame(animationFrameId)
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
      stream = null
    }
  }

  function detectFrame() {
    if (!isRunning.value) return
    const video = videoRef.value
    const canvas = canvasRef.value
    if (!video || !canvas || !handLandmarker || !poseLandmarker) {
      animationFrameId = requestAnimationFrame(detectFrame)
      return
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const cw = canvas.width
    const ch = canvas.height

    ctx.clearRect(0, 0, cw, ch)

    const timestamp = performance.now()

    // Detect hands
    const handResult = handLandmarker.detectForVideo(video, timestamp)
    const rawHands: Point[][] = (handResult.landmarks || []).map(
      (lm) => lm.map((p: any) => ({ x: p.x, y: p.y }))
    )

    // Smooth hand skeletons
    if (smoothedHands.length !== rawHands.length) {
      smoothedHands = rawHands.map((h) => h.map((p) => ({ x: p.x, y: p.y })))
    } else {
      for (let hi = 0; hi < rawHands.length; hi++) {
        for (let pi = 0; pi < rawHands[hi].length; pi++) {
          smoothedHands[hi][pi] = smoothPoint(smoothedHands[hi][pi], rawHands[hi][pi], SMOOTH)
        }
      }
    }

    // Detect pose
    const poseResult = poseLandmarker.detectForVideo(video, timestamp)
    const pose: Point[] =
      poseResult.landmarks && poseResult.landmarks.length > 0
        ? poseResult.landmarks[0].map((p: any) => ({ x: p.x, y: p.y }))
        : []

    // ---- Draw skeleton overlay (subtle) — use smoothed hands ----
    drawAllHands(ctx, smoothedHands, cw, ch)
    if (pose.length > 0) drawPoseUpper(ctx, pose, cw, ch)

    // ---- Draw acupoint target (smoothed) ----
    if (acupointId) {
      const rawTarget = getAcupointTarget(acupointId, rawHands, pose)
      const rawFinger = getPressingFinger(rawHands)

      if (rawTarget) {
        smoothedTarget = smoothPoint(smoothedTarget, rawTarget, SMOOTH)
        const tx = smoothedTarget.x * cw
        const ty = smoothedTarget.y * ch

        // Smooth and check finger
        let onTarget = false
        if (rawFinger) {
          smoothedFinger = smoothPoint(smoothedFinger, rawFinger, SMOOTH)
          const fx = smoothedFinger.x * cw
          const fy = smoothedFinger.y * ch
          // Check distance against raw target (responsive), draw smoothed finger
          const dist = distance(rawFinger, rawTarget)
          onTarget = dist < PRESS_THRESHOLD

          // Draw pressing finger highlight
          ctx.beginPath()
          ctx.arc(fx, fy, 10, 0, Math.PI * 2)
          ctx.fillStyle = onTarget ? 'rgba(92, 184, 92, 0.7)' : 'rgba(255, 80, 80, 0.6)'
          ctx.fill()
          ctx.strokeStyle = 'white'
          ctx.lineWidth = 2
          ctx.stroke()

          // Connecting line from finger to target
          ctx.beginPath()
          ctx.moveTo(fx, fy)
          ctx.lineTo(tx, ty)
          ctx.strokeStyle = onTarget
            ? 'rgba(92, 184, 92, 0.4)'
            : 'rgba(255, 255, 255, 0.2)'
          ctx.lineWidth = 1.5
          ctx.setLineDash([4, 4])
          ctx.stroke()
          ctx.setLineDash([])
        }

        isOnTarget.value = onTarget

        // Draw target ring (pulsing when off target, solid when on)
        const ringRadius = 25
        const pulse = Math.sin(timestamp * 0.004) * 4

        // Outer glow
        ctx.beginPath()
        ctx.arc(tx, ty, ringRadius + 8 + (onTarget ? 0 : pulse), 0, Math.PI * 2)
        ctx.fillStyle = onTarget
          ? 'rgba(92, 184, 92, 0.15)'
          : 'rgba(255, 200, 50, 0.1)'
        ctx.fill()

        // Main ring
        ctx.beginPath()
        ctx.arc(tx, ty, ringRadius + (onTarget ? 0 : pulse), 0, Math.PI * 2)
        ctx.strokeStyle = onTarget ? 'rgba(92, 184, 92, 0.9)' : 'rgba(255, 200, 50, 0.7)'
        ctx.lineWidth = 3
        ctx.stroke()

        // Inner dot
        ctx.beginPath()
        ctx.arc(tx, ty, 4, 0, Math.PI * 2)
        ctx.fillStyle = onTarget ? '#5CB85C' : '#FFC832'
        ctx.fill()

        // Acupoint name label — reverse-mirror so text reads correctly
        const label = acupointLabels[acupointId] || acupointId
        ctx.save()
        ctx.scale(-1, 1)
        ctx.font = 'bold 14px "Noto Sans SC", sans-serif'
        ctx.fillStyle = 'white'
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'
        ctx.lineWidth = 3
        const lx = -(tx + ringRadius + 8)
        ctx.strokeText(label, lx, ty + 5)
        ctx.fillText(label, lx, ty + 5)
        ctx.restore()
      }
    }

    // Save landmarks for external use
    canvas.dataset.handLandmarks = JSON.stringify(rawHands)
    canvas.dataset.poseLandmarks = JSON.stringify(pose)
    canvas.dataset.isOnTarget = String(isOnTarget.value)

    animationFrameId = requestAnimationFrame(detectFrame)
  }

  // ---- Drawing helpers ----

  function drawAllHands(ctx: CanvasRenderingContext2D, hands: Point[][], cw: number, ch: number) {
    for (const lm of hands) {
      const connections: [number, number][] = [
        [0, 1], [1, 2], [2, 3], [3, 4],
        [0, 5], [5, 6], [6, 7], [7, 8],
        [0, 9], [9, 10], [10, 11], [11, 12],
        [0, 13], [13, 14], [14, 15], [15, 16],
        [0, 17], [17, 18], [18, 19], [19, 20],
        [5, 9], [9, 13], [13, 17],
      ]
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.lineWidth = 1.5
      for (const [i, j] of connections) {
        ctx.beginPath()
        ctx.moveTo(lm[i].x * cw, lm[i].y * ch)
        ctx.lineTo(lm[j].x * cw, lm[j].y * ch)
        ctx.stroke()
      }
      for (const p of lm) {
        ctx.beginPath()
        ctx.arc(p.x * cw, p.y * ch, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
        ctx.fill()
      }
    }
  }

  function drawPoseUpper(ctx: CanvasRenderingContext2D, lm: Point[], cw: number, ch: number) {
    const connections: [number, number][] = [
      [11, 12], [11, 13], [12, 14], [13, 15], [14, 16],
      [11, 23], [12, 24],
    ]
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'
    ctx.lineWidth = 2.5
    for (const [i, j] of connections) {
      if (i < lm.length && j < lm.length) {
        ctx.beginPath()
        ctx.moveTo(lm[i].x * cw, lm[i].y * ch)
        ctx.lineTo(lm[j].x * cw, lm[j].y * ch)
        ctx.stroke()
      }
    }
    for (let i = 11; i <= 16 && i < lm.length; i++) {
      ctx.beginPath()
      ctx.arc(lm[i].x * cw, lm[i].y * ch, 4, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
      ctx.fill()
    }
  }

  const acupointLabels: Record<string, string> = {
    hegu: '合谷',
    neiguan: '内关',
    shenmen: '神门',
    danzhong: '膻中',
  }

  onUnmounted(() => {
    stopCamera()
    handLandmarker?.close()
    poseLandmarker?.close()
  })

  return {
    isLoaded,
    isRunning,
    isOnTarget,
    videoRef,
    canvasRef,
    initialize,
    startCamera,
    stopCamera,
    setAcupoint,
  }
}
