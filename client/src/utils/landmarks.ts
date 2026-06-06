/**
 * Acupoint position calculation from MediaPipe landmarks.
 * All coordinates are normalized (0-1).
 *
 * Hand landmarks (21 pts): 0=wrist, 2=thumb CMC, 4=thumb tip,
 *   5=index MCP, 8=index tip, 17=pinky MCP
 * Pose landmarks (33 pts): 11=L shoulder, 12=R shoulder, 13=L elbow,
 *   14=R elbow, 15=L wrist, 16=R wrist, 23=L hip, 24=R hip
 */

export interface Point {
  x: number
  y: number
}

// ---- Hegu (合谷) ----
// Located on the hand webbing between thumb and index finger.
// Target: midpoint between thumb CMC [2] and index MCP [5] of either hand.
export function getHeguTarget(handLandmarks: Point[]): Point {
  const thumbBase = handLandmarks[2]
  const indexBase = handLandmarks[5]
  return {
    x: (thumbBase.x + indexBase.x) / 2,
    y: (thumbBase.y + indexBase.y) / 2,
  }
}

// ---- Neiguan (内关) ----
// On inner forearm, 2 cun (~1/6 forearm length) proximal to wrist crease.
// Target: left arm uses pose[15] (L wrist) + pose[13] (L elbow)
//         right arm uses pose[16] (R wrist) + pose[14] (R elbow)
// We use whichever wrist is more visible (higher confidence / not zero).
export function getNeiguanTarget(poseLandmarks: Point[]): Point | null {
  // Try left arm
  const lWrist = poseLandmarks[15]
  const lElbow = poseLandmarks[13]
  if (lWrist && lElbow && (lWrist.x !== 0 || lWrist.y !== 0)) {
    const ratio = 0.17
    return {
      x: lWrist.x + (lElbow.x - lWrist.x) * ratio,
      y: lWrist.y + (lElbow.y - lWrist.y) * ratio,
    }
  }
  // Fallback: right arm
  const rWrist = poseLandmarks[16]
  const rElbow = poseLandmarks[14]
  if (rWrist && rElbow && (rWrist.x !== 0 || rWrist.y !== 0)) {
    const ratio = 0.17
    return {
      x: rWrist.x + (rElbow.x - rWrist.x) * ratio,
      y: rWrist.y + (rElbow.y - rWrist.y) * ratio,
    }
  }
  return null
}

// ---- Shenmen (神门) ----
// At wrist crease, ulnar (pinky) side.
// Target: left wrist [15] offset slightly toward pinky side.
export function getShenmenTarget(poseLandmarks: Point[], handLandmarks?: Point[]): Point | null {
  // Use hand wrist [0] if available (more precise)
  if (handLandmarks && handLandmarks.length > 0) {
    const wrist = handLandmarks[0]
    const pinkyMcp = handLandmarks[17]
    // Shenmen is at wrist crease, toward pinky side
    if (wrist && pinkyMcp) {
      return {
        x: wrist.x + (pinkyMcp.x - wrist.x) * 0.25,
        y: wrist.y + (pinkyMcp.y - wrist.y) * 0.25,
      }
    }
  }
  // Fallback: pose wrist
  const lWrist = poseLandmarks[15]
  if (lWrist && (lWrist.x !== 0 || lWrist.y !== 0)) {
    return { x: lWrist.x - 0.02, y: lWrist.y }
  }
  const rWrist = poseLandmarks[16]
  if (rWrist && (rWrist.x !== 0 || rWrist.y !== 0)) {
    return { x: rWrist.x + 0.02, y: rWrist.y }
  }
  return null
}

// ---- Danzhong (膻中) ----
// Center of chest, midpoint between nipples.
// Target: midpoint between L shoulder [11] and R shoulder [12], shifted down slightly.
export function getDanzhongTarget(poseLandmarks: Point[]): Point | null {
  const lShoulder = poseLandmarks[11]
  const rShoulder = poseLandmarks[12]
  if (!lShoulder || !rShoulder) return null
  const midX = (lShoulder.x + rShoulder.x) / 2
  const midY = (lShoulder.y + rShoulder.y) / 2
  return {
    x: midX,
    y: midY + Math.abs(rShoulder.y - lShoulder.y) * 0.15,
  }
}

// ---- Dispatcher ----
// For hand-based acupoints (hegu, shenmen): target on hand[0] (target hand being pressed),
// pressing finger from hand[1] (pressing hand) when both hands available.
export function getAcupointTarget(
  acupointId: string,
  handLandmarks: Point[][],
  poseLandmarks: Point[]
): Point | null {
  switch (acupointId) {
    case 'hegu':
      return handLandmarks.length > 0 ? getHeguTarget(handLandmarks[0]) : null
    case 'neiguan':
      return getNeiguanTarget(poseLandmarks)
    case 'shenmen':
      return getShenmenTarget(poseLandmarks, handLandmarks[0])
    case 'danzhong':
      return getDanzhongTarget(poseLandmarks)
    default:
      return null
  }
}

// ---- Pressing finger position ----
// When two hands are detected: hand[0] = target hand (being pressed), hand[1] = pressing hand
// When only one hand: use it as pressing finger (user may be pointing at body target)
export function getPressingFinger(handLandmarks: Point[][]): Point | null {
  // Two hands: second hand is the pressing hand
  if (handLandmarks.length > 1 && handLandmarks[1][8]) {
    return handLandmarks[1][8]
  }
  // One hand: use its index tip (for body targets like danzhong)
  if (handLandmarks.length > 0 && handLandmarks[0][8]) {
    return handLandmarks[0][8]
  }
  return null
}

// ---- Distance check ----
export function distance(a: Point, b: Point): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
}

// Threshold for "pressing correctly" (normalized coordinates)
export const PRESS_THRESHOLD = 0.06
