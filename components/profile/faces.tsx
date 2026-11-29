export const FACE_IDS = ["smile", "wink", "calm", "grin", "star", "spark"] as const
export type FaceId = (typeof FACE_IDS)[number]

export const FACE_COLORS = ["#FF385C", "#7C5CFF", "#008A5B", "#E08A00", "#2B7FFF", "#C2410C", "#222222"]

const ALT: Record<string, FaceId> = {
  smile: "grin",
  wink: "grin",
  calm: "smile",
  grin: "smile",
  star: "smile",
  spark: "grin",
}

function pace(seed: string) {
  let hash = 0
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return `${(hash % 28) / 10}s`
}

function Eyes({ id }: { id: string }) {
  const stroke = "white"
  return (
    <>
      {id === "wink" ? (
        <path d="M20 28c2-3 6-3 8 0" stroke={stroke} strokeWidth="3" strokeLinecap="round" fill="none" />
      ) : (
        <ellipse cx="24" cy="28" rx="3.2" ry="3.4" fill={stroke} />
      )}
      {id === "calm" ? (
        <path d="M40 28h8" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
      ) : (
        <ellipse cx="42" cy="28" rx="3.2" ry="3.4" fill={stroke} />
      )}
    </>
  )
}

function Mouth({ id }: { id: string }) {
  const stroke = "white"
  if (id === "grin") return <path d="M20 36c4 10 20 10 24 0" stroke={stroke} strokeWidth="3" fill="none" strokeLinecap="round" />
  if (id === "spark") return <path d="M32 36l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill={stroke} />
  if (id === "star") return <path d="M32 34l2.2 4.6 5 .7-3.6 3.5.9 5.1L32 45.4 27.5 48l.9-5.1-3.6-3.5 5-.7z" fill={stroke} />
  if (id === "calm") return <path d="M24 40h16" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
  return <path d="M22 38c3 5 17 5 20 0" stroke={stroke} strokeWidth="3" fill="none" strokeLinecap="round" />
}

export function Face({ id, color, size }: { id: string; color: string; size: number }) {
  const saved = FACE_IDS.includes(id as FaceId) ? id : "smile"
  const delay = pace(`${saved}${color}`)
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <style>{`
        .face-eyes { transform-box: fill-box; transform-origin: center; animation: face-blink 4.6s ease-in-out infinite; }
        .face-base { animation: face-base 6.8s ease-in-out infinite; }
        .face-alt { animation: face-alt 6.8s ease-in-out infinite; }
        @keyframes face-blink {
          0%, 78%, 100% { transform: scaleY(1); }
          84%, 88% { transform: scaleY(0.08); }
        }
        @keyframes face-base {
          0%, 68%, 100% { opacity: 1; }
          76%, 90% { opacity: 0; }
        }
        @keyframes face-alt {
          0%, 68%, 100% { opacity: 0; }
          76%, 90% { opacity: 1; }
        }
      `}</style>
      <circle cx="32" cy="32" r="32" fill={color} />
      <g className="face-eyes" style={{ animationDelay: delay }}>
        <Eyes id={saved} />
      </g>
      <g className="face-base" style={{ animationDelay: delay }}>
        <Mouth id={saved} />
      </g>
      <g className="face-alt" style={{ animationDelay: delay }}>
        <Mouth id={ALT[saved] || "grin"} />
      </g>
    </svg>
  )
}
