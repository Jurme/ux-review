import { Award, Crown, Flag, Gem, Medal, Play, Sparkles, Star, Trophy, Zap } from "lucide-react"
import { Face } from "@/components/profile/faces"
import { LEVELS } from "@/lib/progress"
import { cn } from "@/lib/utils"

export const LEVEL_ICONS = [Star, Sparkles, Award, Trophy, Gem, Flag, Medal, Crown, Zap, Star]

export function iconForLevel(level: number) {
  return LEVEL_ICONS[level - 1] ?? Star
}
const WAVE = [68, 78, 62, 46, 30, 20, 34, 48, 64, 76]

const UNITS = [
  { section: 1, unit: 1, title: "First reviews" },
  { section: 1, unit: 2, title: "A sharper eye" },
  { section: 2, unit: 1, title: "Lead the critique" },
  { section: 2, unit: 2, title: "Mastery" },
]

function unitIndex(level: number) {
  if (level <= 3) return 0
  if (level <= 6) return 1
  if (level <= 9) return 2
  return 3
}

export function LevelPath({
  total,
  level,
  face,
  color,
}: {
  total: number
  level: number
  face: string
  color: string
}) {
  const unit = UNITS[unitIndex(level)]
  return (
    <div className="relative mx-auto mt-8 w-full max-w-[440px] pb-8">
      <div className="rounded-2xl bg-[#58CC02] px-4 py-3 text-white shadow-[0_8px_0_#46A302]">
        <p className="text-[12px] font-extrabold tracking-[0.08em]">SECTION {unit.section}, UNIT {unit.unit}</p>
        <h2 className="mt-0.5 text-[22px] font-extrabold leading-7">{unit.title}</h2>
      </div>
      <ol className="relative mt-6">
        {LEVELS.map((step, index) => {
          const reached = total >= step.need
          const current = step.level === level
          const Icon = iconForLevel(step.level)
          const showBridge = index > 0 && index % 3 === 0
          const bridge = UNITS[unitIndex(step.level)]
          return (
            <li key={step.level}>
              {showBridge ? (
                <div className="my-6 flex items-center gap-3 px-2">
                  <span className="h-px flex-1 bg-[#E5E5E5]" />
                  <span className="text-[13px] font-extrabold tracking-wide text-[#AFAFAF] uppercase">{bridge.title}</span>
                  <span className="h-px flex-1 bg-[#E5E5E5]" />
                </div>
              ) : null}
              <div className={cn("relative", current ? "h-[180px]" : "h-[136px]")} style={{ marginLeft: `${WAVE[index] ?? 50}%` }}>
                {current ? (
                  <span className="absolute top-0 left-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-[#FF4B9A] bg-white px-3 py-1 text-[12px] font-extrabold tracking-wide text-[#FF4B9A] shadow-[0_2px_0_#FF4B9A]">
                    You're here
                    <span className="absolute top-full left-1/2 -translate-x-1/2 border-x-[7px] border-t-[8px] border-x-transparent border-t-[#FF4B9A]" />
                  </span>
                ) : null}
                {current ? (
                  <span className="absolute top-12 -left-[128px] hidden sm:block" aria-hidden>
                    <Face id={face} color={color} size={76} />
                  </span>
                ) : null}
                <span
                  className={cn(
                    "absolute grid size-[76px] -translate-x-1/2 place-items-center rounded-full border-b-4",
                    current ? "top-12" : "top-0",
                    current
                      ? "border-[#D0126A] bg-[#FF4B9A] text-white shadow-[0_8px_0_rgba(255,75,154,0.25)]"
                      : reached
                        ? "border-[#46A302] bg-[#58CC02] text-white"
                        : "border-[#D6D6D6] bg-[#E5E5E5] text-[#B0B0B0]",
                  )}
                  aria-label={`Level ${step.level}, ${step.title}, ${step.need} peer reviews${current ? ", current" : reached ? ", reached" : ", locked"}`}
                >
                  {current ? <Play className="size-8 fill-white" /> : <Icon className="size-8" strokeWidth={2.25} />}
                </span>
                <span className={cn("absolute left-0 w-28 -translate-x-1/2 text-center text-[12px] font-extrabold", current ? "top-[136px] text-[#222]" : "top-[88px] text-[#AFAFAF]")}>
                  {step.title}
                  <span className="mt-0.5 block text-[11px] font-bold">{step.need === 0 ? "Start" : `${step.need} reviews`}</span>
                </span>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
