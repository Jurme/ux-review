"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  Archive,
  Bell,
  BookOpen,
  CalendarDays,
  CircleUser,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  PanelLeft,
  Settings,
  Trophy,
} from "lucide-react"
import { Avatar, Mark } from "@/components/common"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { leaveWorkspace, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import { tap } from "@/lib/presentation"

function SidebarTooltip({
  label,
  side = "right",
  enabled = true,
  children,
}: {
  label: string
  side?: "top" | "right" | "bottom" | "left"
  enabled?: boolean
  children: React.ReactElement
}) {
  if (!enabled) return children
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side} sideOffset={10}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

function FilledNavIcon({ name }: { name: "dashboard" | "reviews" | "calendar" | "leaderboard" | "profile" | "archive" | "knowledge" | "settings" | "notifications" }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px] overflow-visible" fill="currentColor" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      {name === "dashboard" ? (
        <>
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </>
      ) : null}
      {name === "reviews" ? (
        <path d="M6 14l1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2Z" />
      ) : null}
      {name === "calendar" ? (
        <g stroke="none">
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M2.125 5.125a3 3 0 0 1 3-3h13.75a3 3 0 0 1 3 3v13.75a3 3 0 0 1-3 3H5.125a3 3 0 0 1-3-3V5.125Zm1.9 3h15.95v1.75H4.025V8.125ZM7.125 13a.875.875 0 1 0 1.75 0 .875.875 0 0 0-1.75 0Zm4 0a.875.875 0 1 0 1.75 0 .875.875 0 0 0-1.75 0Zm4 0a.875.875 0 1 0 1.75 0 .875.875 0 0 0-1.75 0ZM7.125 17a.875.875 0 1 0 1.75 0 .875.875 0 0 0-1.75 0Zm4 0a.875.875 0 1 0 1.75 0 .875.875 0 0 0-1.75 0Zm4 0a.875.875 0 1 0 1.75 0 .875.875 0 0 0-1.75 0Z"
          />
          <rect x="7.125" y="1.125" width="1.75" height="5.1" rx="0.5" fill="currentColor" />
          <rect x="15.125" y="1.125" width="1.75" height="5.1" rx="0.5" fill="currentColor" />
        </g>
      ) : null}
      {name === "leaderboard" ? (
        <g stroke="none">
          <path fill="currentColor" d="M5.125 1.125h13.75v7.85a6.875 6.875 0 0 1-13.75 0V1.125Z" />
          <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3" />
          <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3" />
          <path fill="currentColor" d="M9.125 14.8h5.75v2.1c.75.3 1.55 1.05 1.7 2H7.4c.15-.95.95-1.7 1.7-2v-2.1Z" />
          <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" d="M4 22h16" />
        </g>
      ) : null}
      {name === "profile" ? (
        <path
          fillRule="evenodd"
          d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm-5 12.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662a10 10 0 0 1-10 0Z"
        />
      ) : null}
      {name === "archive" ? (
        <>
          <rect x="2" y="3" width="20" height="5" rx="1" />
          <path stroke="none" fillRule="evenodd" d="M3.125 8h17.75V19a2.875 2.875 0 0 1-2.875 2.875H6A2.875 2.875 0 0 1 3.125 19V8Zm6.875 3.125h4v1.75h-4v-1.75Z" />
        </>
      ) : null}
      {name === "knowledge" ? (
        <path
          stroke="none"
          fillRule="evenodd"
          d="M2.5 5.25A2.75 2.75 0 0 1 5.25 2.5h4.25c1.05 0 1.98.58 2.5 1.44A2.9 2.9 0 0 1 14.5 2.5h4.25a2.75 2.75 0 0 1 2.75 2.75v12.5a2 2 0 0 1-2 2H14.5c-.76 0-1.45.34-1.91.94a.75.75 0 0 1-1.18 0 2.4 2.4 0 0 0-1.91-.94H4.5a2 2 0 0 1-2-2V5.25Zm8.75 12.66V5.4c0-.69-.56-1.25-1.25-1.25H5.25c-.61 0-1.1.49-1.1 1.1v12.5c0 .2.16.35.35.35h5c.63 0 1.24.16 1.75.46V17.91Z"
        />
      ) : null}
      {name === "settings" ? (
        <path
          fillRule="evenodd"
          d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
        />
      ) : null}
      {name === "notifications" ? (
        <>
          <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326Z" />
          <path d="M10.268 21a2 2 0 0 0 3.464 0" fill="none" />
        </>
      ) : null}
    </svg>
  )
}

function isActive(pathname: string, href: string) {
  if (href === "/reviews") return pathname === "/reviews" || (pathname.startsWith("/reviews/") && !pathname.startsWith("/reviews/new"))
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Sidebar({
  collapsed,
  onToggle,
  onNavigate,
}: {
  collapsed?: boolean
  onToggle?: () => void
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, workspace: studio, unread } = useWorkspace()
  if (!user || !studio) return null

  const items = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, glyph: "dashboard" },
    { href: "/reviews", label: "All reviews", icon: FolderOpen, glyph: "reviews" },
    { href: "/calendar", label: "Calendar", icon: CalendarDays, glyph: "calendar" },
    { href: "/teams", label: "Leaderboard", icon: Trophy, glyph: "leaderboard" },
    { href: `/people/${user.id}`, label: "Profile", icon: CircleUser, glyph: "profile" },
    { href: "/archive", label: "Archive", icon: Archive, glyph: "archive" },
    { href: "/knowledge", label: "Knowledge", icon: BookOpen, glyph: "knowledge" },
    { href: "/settings", label: "Settings", icon: Settings, glyph: "settings" },
  ] as const

  return (
    <TooltipProvider delay={120}>
    <div className={cn("flex h-full flex-col py-4", collapsed ? "px-2" : "px-3")}>
      <div className={cn("flex items-center", collapsed ? "justify-center" : "justify-between px-1")}>
        {collapsed ? (
          onToggle ? (
            <SidebarTooltip label="Expand" side="right">
              <button type="button" className={cn("grid size-9 place-items-center rounded-full text-[#717171] hover:bg-black/5 hover:text-[var(--foreground)]", tap)} aria-label="Expand sidebar" onClick={onToggle}>
                <PanelLeft className="size-4" />
              </button>
            </SidebarTooltip>
          ) : (
            <SidebarTooltip label="UX Review" side="right">
              <Link href="/dashboard" onClick={onNavigate} aria-label="UX Review">
                <Mark />
              </Link>
            </SidebarTooltip>
          )
        ) : (
          <>
            <Link href="/dashboard" className="flex items-center gap-2" onClick={onNavigate}>
              <Mark />
              <span className="text-[15px] font-semibold tracking-tight">UX Review</span>
            </Link>
            {onToggle ? (
              <SidebarTooltip label="Collapse" side="bottom">
                <button type="button" className={cn("grid size-9 place-items-center rounded-full text-[#717171] hover:bg-black/5 hover:text-[var(--foreground)]", tap)} aria-label="Collapse sidebar" onClick={onToggle}>
                  <PanelLeft className="size-4" />
                </button>
              </SidebarTooltip>
            ) : null}
          </>
        )}
      </div>
      <nav className="mt-6 flex-1 space-y-1" aria-label="Primary">
        {items.map((item) => {
          const Icon = item.icon
          const active = isActive(pathname, item.href)
          return (
            <SidebarTooltip key={item.href} label={item.label} side="right" enabled={Boolean(collapsed)}>
              <Link
                href={item.href}
                aria-label={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-xl text-[14px] font-medium",
                  collapsed ? "justify-center" : "px-3",
                  tap,
                  active
                    ? "bg-white text-[#222] shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
                    : "text-[#717171] hover:bg-white/70 hover:text-[var(--foreground)]",
                )}
              >
                {active ? (
                  <FilledNavIcon name={item.glyph} />
                ) : (
                  <Icon className="size-[18px] opacity-85" strokeWidth={1.65} />
                )}
                {collapsed ? null : item.label}
              </Link>
            </SidebarTooltip>
          )
        })}
      </nav>
      <div className="space-y-1">
        <SidebarTooltip label="Notifications" side="right" enabled={Boolean(collapsed)}>
          <Link
            href="/notifications"
            aria-label={collapsed ? "Notifications" : undefined}
            aria-current={pathname.startsWith("/notifications") ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "flex h-11 items-center gap-3 rounded-xl text-[14px] font-medium",
              collapsed ? "justify-center" : "px-3",
              tap,
              pathname.startsWith("/notifications")
                ? "bg-white text-[#222] shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
                : "text-[#717171] hover:bg-white/70 hover:text-[var(--foreground)]",
            )}
          >
            <span className="relative">
              {pathname.startsWith("/notifications") ? (
                <FilledNavIcon name="notifications" />
              ) : (
                <Bell className="size-[18px] opacity-85" strokeWidth={1.65} />
              )}
              {unread > 0 ? <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-[#FF385C]" /> : null}
            </span>
            {collapsed ? null : "Notifications"}
          </Link>
        </SidebarTooltip>
        <DropdownMenu>
          <SidebarTooltip label={user.name} side="right" enabled={Boolean(collapsed)}>
            <DropdownMenuTrigger aria-label={collapsed ? user.name : undefined} className={cn("flex h-12 w-full items-center gap-3 rounded-xl text-left hover:bg-white/70", collapsed ? "justify-center" : "px-2", tap)}>
              <Avatar user={user} size={40} />
              {collapsed ? null : (
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-medium">{user.name.split(" ")[0]}</span>
                  <span className="block truncate text-[12px] text-[#717171]">{studio.name}</span>
                </span>
              )}
            </DropdownMenuTrigger>
          </SidebarTooltip>
          <DropdownMenuContent align="start" side="top" className="!w-max">
            <DropdownMenuGroup>
              <DropdownMenuItem className="cursor-pointer" onClick={() => { onNavigate?.(); router.push(`/people/${user.id}`) }}>
                <CircleUser className="size-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer" onClick={() => { onNavigate?.(); router.push("/settings") }}>
                <Settings className="size-4" />
                Account and preferences
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => { leaveWorkspace(); void signOut({ callbackUrl: "/login" }) }}
              >
                <LogOut className="size-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
    </TooltipProvider>
  )
}
