import type { ReactNode } from "react"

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
