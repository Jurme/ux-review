export const FACE_IDS = [
  "blob",
  "cloud",
  "gem",
  "clover",
  "bloom",
  "heart",
  "scallop",
  "drop",
  "bean",
  "peak",
  "shield",
  "burst",
  "hex",
] as const

export type FaceId = (typeof FACE_IDS)[number]

export const FACE_LABELS: Record<FaceId, string> = {
  blob: "Circle",
  cloud: "Cloud",
  gem: "Diamond",
  clover: "Clover",
  bloom: "Flower",
  heart: "Heart",
  scallop: "Scallop",
  drop: "Drop",
  bean: "Pill",
  peak: "Triangle",
  shield: "Shield",
  burst: "Star",
  hex: "Hexagon",
}

export const FACE_COLORS = [
  "#FF385C",
  "#7C5CFF",
  "#008A5B",
  "#E08A00",
  "#2B7FFF",
  "#C2410C",
  "#222222",
  "#E15615",
  "#5DC19C",
  "#9B1D64",
  "#542725",
]

const LEGACY: Record<string, FaceId> = {
  smile: "blob",
  wink: "cloud",
  calm: "gem",
  grin: "heart",
  star: "burst",
  spark: "bloom",
}

export function resolveFace(id: string | undefined): FaceId {
  if (id && (FACE_IDS as readonly string[]).includes(id)) return id as FaceId
  return LEGACY[id || ""] || "blob"
}

function pace(seed: string) {
  let hash = 0
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return `${(hash % 40) / 10}s`
}

function roundPoly(pts: [number, number][], radius: number) {
  const n = pts.length
  let d = ""
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n]
    const curr = pts[i]
    const next = pts[(i + 1) % n]
    const lenIn = Math.hypot(curr[0] - prev[0], curr[1] - prev[1])
    const lenOut = Math.hypot(next[0] - curr[0], next[1] - curr[1])
    const r = Math.min(radius, lenIn / 2.4, lenOut / 2.4)
    const vinX = (prev[0] - curr[0]) / lenIn
    const vinY = (prev[1] - curr[1]) / lenIn
    const voutX = (next[0] - curr[0]) / lenOut
    const voutY = (next[1] - curr[1]) / lenOut
    const p1x = curr[0] + vinX * r
    const p1y = curr[1] + vinY * r
    const p2x = curr[0] + voutX * r
    const p2y = curr[1] + voutY * r
    d += i === 0 ? `M ${p1x.toFixed(2)} ${p1y.toFixed(2)}` : `L ${p1x.toFixed(2)} ${p1y.toFixed(2)}`
    d += ` Q ${curr[0].toFixed(2)} ${curr[1].toFixed(2)} ${p2x.toFixed(2)} ${p2y.toFixed(2)}`
  }
  return `${d} Z`
}

function smoothClosed(pts: [number, number][]) {
  const n = pts.length
  let d = ""
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const p3 = pts[(i + 2) % n]
    if (i === 0) d += `M ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }
  return `${d} Z`
}

function unionCircles(circles: [number, number, number][], samples = 96) {
  const pts: [number, number][] = []
  for (let i = 0; i < samples; i++) {
    const angle = (Math.PI * 2 * i) / samples
    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    let best = 0
    for (const [cx, cy, radius] of circles) {
      const fx = 32 - cx
      const fy = 32 - cy
      const b = 2 * (fx * dx + fy * dy)
      const c = fx * fx + fy * fy - radius * radius
      const disc = b * b - 4 * c
      if (disc < 0) continue
      const t = (-b + Math.sqrt(disc)) / 2
      if (t > best) best = t
    }
    pts.push([32 + dx * best, 32 + dy * best])
  }
  return smoothClosed(pts)
}

function unionBlobs(count: number, distance: number, radius: number, samples = 96) {
  const centers: [number, number][] = [[32, 32]]
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2
    centers.push([32 + Math.cos(angle) * distance, 32 + Math.sin(angle) * distance])
  }
  const pts: [number, number][] = []
  for (let i = 0; i < samples; i++) {
    const angle = (Math.PI * 2 * i) / samples
    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    let best = 0
    for (const [cx, cy] of centers) {
      const fx = 32 - cx
      const fy = 32 - cy
      const b = 2 * (fx * dx + fy * dy)
      const c = fx * fx + fy * fy - radius * radius
      const disc = b * b - 4 * c
      if (disc < 0) continue
      const t = (-b + Math.sqrt(disc)) / 2
      if (t > best) best = t
    }
    pts.push([32 + dx * best, 32 + dy * best])
  }
  return smoothClosed(pts)
}

function arcPoints(x1: number, y1: number, rx: number, ry: number, phiDeg: number, large: number, sweep: number, x2: number, y2: number) {
  const phi = (phiDeg * Math.PI) / 180
  const cos = Math.cos(phi)
  const sin = Math.sin(phi)
  const dx = (x1 - x2) / 2
  const dy = (y1 - y2) / 2
  const x1p = cos * dx + sin * dy
  const y1p = -sin * dx + cos * dy
  const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
  if (lam > 1) {
    const grow = Math.sqrt(lam)
    rx *= grow
    ry *= grow
  }
  const sign = large === sweep ? -1 : 1
  const rx2 = rx * rx
  const ry2 = ry * ry
  let sq = (rx2 * ry2 - rx2 * y1p * y1p - ry2 * x1p * x1p) / (rx2 * y1p * y1p + ry2 * x1p * x1p)
  sq = Math.max(0, sq)
  const coef = sign * Math.sqrt(sq)
  const cxp = coef * ((rx * y1p) / ry)
  const cyp = coef * (-(ry * x1p) / rx)
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2
  const angle = (ux: number, uy: number, vx: number, vy: number) => {
    const dot = ux * vx + uy * vy
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy)
    let ang = Math.acos(Math.min(1, Math.max(-1, dot / (len || 1))))
    if (ux * vy - uy * vx < 0) ang = -ang
    return ang
  }
  const theta1 = angle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
  let delta = angle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
  if (!sweep && delta > 0) delta -= Math.PI * 2
  if (sweep && delta < 0) delta += Math.PI * 2
  const steps = Math.max(12, Math.ceil(Math.abs(delta) * 12))
  const pts: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const t = theta1 + (delta * i) / steps
    const ex = rx * Math.cos(t)
    const ey = ry * Math.sin(t)
    pts.push([cx + cos * ex - sin * ey, cy + sin * ex + cos * ey])
  }
  return pts
}

function pathBounds(d: string) {
  const tokens = d.match(/[MmLlHhVvQqCcAaZz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? []
  let i = 0
  let cmd = ""
  let x = 0
  let y = 0
  let startX = 0
  let startY = 0
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const mark = (px: number, py: number) => {
    minX = Math.min(minX, px)
    minY = Math.min(minY, py)
    maxX = Math.max(maxX, px)
    maxY = Math.max(maxY, py)
  }
  const num = () => Number(tokens[i++])
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++]
    if (cmd === "M" || cmd === "L") {
      x = num()
      y = num()
      if (cmd === "M") {
        startX = x
        startY = y
      }
      mark(x, y)
      if (cmd === "M") cmd = "L"
    } else if (cmd === "H") {
      x = num()
      mark(x, y)
    } else if (cmd === "V") {
      y = num()
      mark(x, y)
    } else if (cmd === "Q") {
      const c1x = num()
      const c1y = num()
      const x2 = num()
      const y2 = num()
      for (let t = 0; t <= 12; t++) {
        const u = t / 12
        const a = (1 - u) * (1 - u)
        const b = 2 * (1 - u) * u
        const c = u * u
        mark(a * x + b * c1x + c * x2, a * y + b * c1y + c * y2)
      }
      x = x2
      y = y2
    } else if (cmd === "C") {
      const c1x = num()
      const c1y = num()
      const c2x = num()
      const c2y = num()
      const x2 = num()
      const y2 = num()
      for (let t = 0; t <= 16; t++) {
        const u = t / 16
        const o = 1 - u
        mark(
          o * o * o * x + 3 * o * o * u * c1x + 3 * o * u * u * c2x + u * u * u * x2,
          o * o * o * y + 3 * o * o * u * c1y + 3 * o * u * u * c2y + u * u * u * y2,
        )
      }
      x = x2
      y = y2
    } else if (cmd === "A") {
      const rx = num()
      const ry = num()
      const rot = num()
      const large = num()
      const sweep = num()
      const x2 = num()
      const y2 = num()
      for (const pt of arcPoints(x, y, rx, ry, rot, large, sweep, x2, y2)) mark(pt[0], pt[1])
      x = x2
      y = y2
    } else if (cmd === "Z" || cmd === "z") {
      x = startX
      y = startY
    }
  }
  return { minX, minY, maxX, maxY }
}

function fitMetrics(d: string) {
  const box = pathBounds(d)
  const w = Math.max(box.maxX - box.minX, 0.001)
  const h = Math.max(box.maxY - box.minY, 0.001)
  const span = Math.max(w, h)
  const fullness = Math.min(w, h) / span
  const optical = 1 + (1 - fullness) * 0.5
  const scale = Math.min(62 / span, (58 * optical) / span)
  const cx = (box.minX + box.maxX) / 2
  const cy = (box.minY + box.maxY) / 2
  return { scale, cx, cy, w, h }
}

function star(points: number, inner: number, outer: number) {
  const pts: [number, number][] = []
  const total = points * 2
  for (let i = 0; i < total; i++) {
    const angle = (Math.PI * i) / points - Math.PI / 2
    const radius = i % 2 === 0 ? outer : inner
    pts.push([32 + Math.cos(angle) * radius, 32 + Math.sin(angle) * radius])
  }
  return roundPoly(pts, 3.2)
}

const SHAPES = {
  blob: { d: "M32 8 A24 24 0 1 1 31.99 8 Z", eye: 32, fit: "", eyeX: 32, eyeY: 32, anchorX: 0, anchorY: 0, top: 0, width: 0 },
  cloud: {
    d: unionCircles([[22, 30, 16], [42, 28, 17], [32, 40, 16]]),
    eye: 34,
    fit: "",
    eyeX: 32,
    eyeY: 34,
    anchorX: 0,
    anchorY: 0,
    top: 0,
    width: 0,
  },
  gem: { d: roundPoly([[32, 8], [56, 32], [32, 56], [8, 32]], 14), eye: 32, fit: "", eyeX: 32, eyeY: 32, anchorX: 0, anchorY: 0, top: 0, width: 0 },
  clover: { d: unionBlobs(4, 11, 15), eye: 32, fit: "", eyeX: 32, eyeY: 32, anchorX: 0, anchorY: 0, top: 0, width: 0 },
  bloom: { d: unionBlobs(5, 10, 14), eye: 33, fit: "", eyeX: 32, eyeY: 33, anchorX: 0, anchorY: 0, top: 0, width: 0 },
  heart: {
    d: "M32 54 C14 40 7 30 14 21 C19 15 27 16 32 23 C37 16 45 15 50 21 C57 30 50 40 32 54 Z",
    eye: 30,
    fit: "",
    eyeX: 32,
    eyeY: 30,
    anchorX: 0,
    anchorY: 0,
    top: 0,
    width: 0,
  },
  scallop: { d: unionBlobs(8, 9, 13), eye: 32, fit: "", eyeX: 32, eyeY: 32, anchorX: 0, anchorY: 0, top: 0, width: 0 },
  drop: { d: "M32 8 C32 8 52 28 52 40 A20 20 0 1 1 12 40 C12 28 32 8 32 8 Z", eye: 40, fit: "", eyeX: 32, eyeY: 40, anchorX: 0, anchorY: 0, top: 0, width: 0 },
  bean: {
    d: "M26 14 H38 A18 18 0 0 1 38 50 H26 A18 18 0 0 1 26 14 Z",
    eye: 32,
    fit: "",
    eyeX: 32,
    eyeY: 32,
    anchorX: 0,
    anchorY: 0,
    top: 0,
    width: 0,
  },
  peak: { d: roundPoly([[32, 8], [56, 54], [8, 54]], 8), eye: 40, fit: "", eyeX: 32, eyeY: 40, anchorX: 0, anchorY: 0, top: 0, width: 0 },
  shield: { d: roundPoly([[32, 9], [54, 28], [46, 54], [18, 54], [10, 28]], 8), eye: 36, fit: "", eyeX: 32, eyeY: 36, anchorX: 0, anchorY: 0, top: 0, width: 0 },
  burst: { d: star(6, 15, 25), eye: 32, fit: "", eyeX: 32, eyeY: 32, anchorX: 0, anchorY: 0, top: 0, width: 0 },
  hex: { d: roundPoly([[32, 7], [53, 19], [53, 45], [32, 57], [11, 45], [11, 19]], 4), eye: 32, fit: "", eyeX: 32, eyeY: 32, anchorX: 0, anchorY: 0, top: 0, width: 0 },
}

for (const shape of Object.values(SHAPES)) {
  const metrics = fitMetrics(shape.d)
  shape.fit = `translate(32 32) scale(${metrics.scale.toFixed(4)}) translate(${(-metrics.cx).toFixed(2)} ${(-metrics.cy).toFixed(2)})`
  shape.eyeX = (32 - metrics.cx) * metrics.scale + 32
  shape.eyeY = (shape.eye - metrics.cy) * metrics.scale + 32
  shape.top = (32 - (metrics.h * metrics.scale) / 2) / 64
  shape.width = (metrics.w * metrics.scale) / 64
  const cornerX = 32 + (metrics.w * metrics.scale) / 2
  const cornerY = 32 + (metrics.h * metrics.scale) / 2
  const vx = cornerX - 32
  const vy = cornerY - 32
  const len = Math.hypot(vx, vy) || 1
  const pull = 8
  shape.anchorX = ((cornerX - (vx / len) * pull) / 64) * 100
  shape.anchorY = ((cornerY - (vy / len) * pull) / 64) * 100
}

export function faceAnchor(id: string, color: string) {
  const saved = resolveFace(id)
  const shape = SHAPES[saved]
  return {
    x: shape.anchorX,
    y: shape.anchorY,
    delay: pace(`${saved}${color}`),
    top: shape.top,
    width: shape.width,
    eyes: (shape.eyeY - 5.6) / 64,
  }
}

function Eyes({ x, y, delay }: { x: number; y: number; delay: string }) {
  return (
    <g className="avatar-glance" style={{ animationDelay: delay }}>
      <g className="avatar-blink" style={{ animationDelay: delay }}>
        <rect x={x - 8.6} y={y - 5.6} width="5.4" height="11.2" rx="2.7" fill="white" />
        <rect x={x + 3.2} y={y - 5.6} width="5.4" height="11.2" rx="2.7" fill="white" />
      </g>
    </g>
  )
}

export function Face({ id, color, size, float = true }: { id: string; color: string; size: number; float?: boolean }) {
  const saved = resolveFace(id)
  const shape = SHAPES[saved]
  const delay = pace(`${saved}${color}`)
  return (
    <svg className={float ? "avatar-float" : undefined} width={size} height={size} viewBox="0 0 64 64" style={float ? { animationDelay: delay } : undefined} aria-hidden>
      <g transform={shape.fit}>
        <path d={shape.d} fill={color} stroke="white" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </g>
      <Eyes x={shape.eyeX} y={shape.eyeY} delay={delay} />
    </svg>
  )
}
