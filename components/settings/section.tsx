import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function SettingsSection({
  title,
  description,
  action,
  children,
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[18px] font-semibold tracking-tight">{title}</h2>
          {description ? <p className="mt-1 text-[14px] leading-6 text-[#717171]">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-4 overflow-hidden rounded-[16px] border border-[#EBEBEB]">{children}</div>
    </section>
  )
}

export function SettingsCard({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[16px] border border-[#EBEBEB] p-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}
