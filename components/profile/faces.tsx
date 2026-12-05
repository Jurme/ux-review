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

const SHAPES: Record<FaceId, { d: string; eye: number }> = {
  blob: { d: "M32 8 A24 24 0 1 1 31.99 8 Z", eye: 32 },
  cloud: {
    d: "M18 40 C8 40 6 30 14 26 C10 15 24 12 32 21 C36 11 50 13 51 24 C60 22 62 34 54 40 C55 50 42 54 32 47 C22 54 12 50 18 40 Z",
    eye: 34,
  },
  gem: { d: roundPoly([[32, 8], [56, 32], [32, 56], [8, 32]], 14), eye: 32 },
  clover: { d: unionBlobs(4, 11, 15), eye: 32 },
  bloom: { d: unionBlobs(5, 10, 14), eye: 33 },
  heart: {
    d: "M32 54 C14 40 7 30 14 21 C19 15 27 16 32 23 C37 16 45 15 50 21 C57 30 50 40 32 54 Z",
    eye: 30,
  },
  scallop: { d: unionBlobs(8, 9, 13), eye: 32 },
  drop: { d: "M32 8 C32 8 52 28 52 40 A20 20 0 1 1 12 40 C12 28 32 8 32 8 Z", eye: 40 },
  bean: {
    d: "M22 20 H42 A12 12 0 0 1 54 32 A12 12 0 0 1 42 44 H22 A12 12 0 0 1 10 32 A12 12 0 0 1 22 20 Z",
    eye: 32,
  },
  peak: { d: roundPoly([[32, 8], [56, 54], [8, 54]], 8), eye: 40 },
  shield: { d: roundPoly([[32, 9], [54, 28], [46, 54], [18, 54], [10, 28]], 8), eye: 36 },
  burst: { d: star(6, 15, 25), eye: 32 },
  hex: { d: roundPoly([[32, 7], [53, 19], [53, 45], [32, 57], [11, 45], [11, 19]], 4), eye: 32 },
}

function Eyes({ y, delay }: { y: number; delay: string }) {
  return (
    <g className="avatar-glance" style={{ animationDelay: delay }}>
      <g className="avatar-blink" style={{ animationDelay: delay }}>
        <rect x="23.4" y={y - 5.6} width="5.4" height="11.2" rx="2.7" fill="white" />
        <rect x="35.2" y={y - 5.6} width="5.4" height="11.2" rx="2.7" fill="white" />
      </g>
    </g>
  )
}

export function Face({ id, color, size }: { id: string; color: string; size: number }) {
  const saved = resolveFace(id)
  const shape = SHAPES[saved]
  const delay = pace(`${saved}${color}`)
  return (
    <svg className="avatar-float" width={size} height={size} viewBox="0 0 64 64" style={{ animationDelay: delay }} aria-hidden>
      <path d={shape.d} fill={color} stroke="white" strokeWidth="3" strokeLinejoin="round" />
      <Eyes y={shape.eye} delay={delay} />
    </svg>
  )
}
