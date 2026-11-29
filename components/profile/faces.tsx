export const FACE_IDS = ["smile", "wink", "calm", "grin", "star", "spark"] as const
export type FaceId = (typeof FACE_IDS)[number]

export const FACE_COLORS = ["#FF385C", "#7C5CFF", "#008A5B", "#E08A00", "#2B7FFF", "#C2410C", "#222222"]

export function Face({ id, color, size }: { id: string; color: string; size: number }) {
  const stroke = "white"
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="32" fill={color} />
      {id === "wink" ? (
        <path d="M20 28c2-3 6-3 8 0" stroke={stroke} strokeWidth="3" strokeLinecap="round" fill="none" />
      ) : (
        <circle cx="24" cy="28" r="3" fill={stroke} />
      )}
      {id === "calm" ? <path d="M40 28h8" stroke={stroke} strokeWidth="3" strokeLinecap="round" /> : <circle cx="42" cy="28" r="3" fill={stroke} />}
      {id === "grin" ? (
        <path d="M20 36c4 10 20 10 24 0" stroke={stroke} strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : id === "spark" ? (
        <path d="M32 36l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill={stroke} />
      ) : id === "star" ? (
        <path d="M32 34l2.2 4.6 5 .7-3.6 3.5.9 5.1L32 45.4 27.5 48l.9-5.1-3.6-3.5 5-.7z" fill={stroke} />
      ) : (
        <path d="M22 38c3 5 17 5 20 0" stroke={stroke} strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
    </svg>
  )
}
