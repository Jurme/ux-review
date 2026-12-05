"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import { toast } from "sonner"
import {
  Archive,
  Bell,
  CalendarDays,
  CircleHelp,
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
import { leaveWorkspace, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import { tap } from "@/lib/presentation"

function FilledNavIcon({ name }: { name: "dashboard" | "reviews" | "calendar" | "leaderboard" | "profile" | "archive" | "settings" | "notifications" }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      {name === "dashboard" ? (
        <>
          <rect width="7" height="9" x="3" y="3" rx="1.5" fill="currentColor" />
          <rect width="7" height="5" x="14" y="3" rx="1.5" fill="currentColor" />
          <rect width="7" height="9" x="14" y="12" rx="1.5" fill="currentColor" />
          <rect width="7" height="5" x="3" y="16" rx="1.5" fill="currentColor" />
        </>
      ) : null}
      {name === "reviews" ? (
        <>
          <path fill="currentColor" d="M3 7.1A2.1 2.1 0 0 1 5.1 5h3.2c.46 0 .9.2 1.2.54l.58.66c.2.23.5.36.8.36H19a2.1 2.1 0 0 1 2.1 2.1V9H8.7a2 2 0 0 0-1.82 1.16L5.1 13.7 3.7 18.2V7.1Z" />
          <path fill="currentColor" d="M2.7 18.4 5.5 12.1a1.6 1.6 0 0 1 1.48-.96H20.2a1.5 1.5 0 0 1 1.44 1.94l-1.42 4.85A1.6 1.6 0 0 1 18.68 19.2H4.2a1.55 1.55 0 0 1-1.5-1.8Z" />
        </>
      ) : null}
      {name === "calendar" ? (
        <>
          <path fill="currentColor" d="M8 2.4h1.7a.9.9 0 0 1 .9.9V5H7.1V3.3a.9.9 0 0 1 .9-.9Zm6.4 0H16a.9.9 0 0 1 .9.9V5h-3.4V3.3a.9.9 0 0 1 .9-.9Z" />
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M4 6.6h16a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.6a2 2 0 0 1 2-2Zm.4 4.3h15.2V9.6H4.4v1.3ZM6.7 13.2a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Zm3.7 0a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Zm3.7 0a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Zm-7.4 3.6a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Zm3.7 0a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Zm3.7 0a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Z"
          />
        </>
      ) : null}
      {name === "leaderboard" ? (
        <>
          <path fill="currentColor" d="M8 2.6h8v7.1a4 4 0 0 1-8 0V2.6Z" />
          <path fill="currentColor" d="M8 4.4H5.2A2.2 2.2 0 0 0 3 6.6v.3A3.1 3.1 0 0 0 6.1 10H8V4.4Zm8 0h2.8A2.2 2.2 0 0 1 21 6.6v.3A3.1 3.1 0 0 1 17.9 10H16V4.4Z" />
          <path fill="currentColor" d="M10.3 14.6h3.4V17h-3.4Zm-2.1 3.2h7.6c.6 0 1 .5 1 1.1v1.3H7.2v-1.3c0-.6.4-1.1 1-1.1Z" />
        </>
      ) : null}
      {name === "profile" ? (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4.2a3.15 3.15 0 1 1 0 6.3 3.15 3.15 0 0 1 0-6.3ZM7.15 17.05a5.2 5.2 0 0 1 9.7 0 8.15 8.15 0 0 1-9.7 0Z"
        />
      ) : null}
      {name === "archive" ? (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M3.2 4.3A1.3 1.3 0 0 1 4.5 3h15a1.3 1.3 0 0 1 1.3 1.3v3.1H3.2V4.3ZM4.4 8.7h15.2V19a2 2 0 0 1-2 2H6.4a2 2 0 0 1-2-2V8.7Zm5.7 3.1h3.8a.9.9 0 0 1 0 1.8h-3.8a.9.9 0 0 1 0-1.8Z"
        />
      ) : null}
      {name === "settings" ? (
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
        />
      ) : null}
      {name === "notifications" ? (
        <>
          <path fill="currentColor" d="M12 3a5.8 5.8 0 0 0-5.8 5.8c0 4.15-1.28 5.5-2.5 6.78A1 1 0 0 0 4.4 17.2h15.2a1 1 0 0 0 .72-1.66c-1.22-1.28-2.5-2.63-2.5-6.74A5.8 5.8 0 0 0 12 3Z" />
          <path fill="currentColor" d="M9.7 18.2a2.3 2.3 0 0 0 4.6 0H9.7Z" />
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
    { href: "/settings", label: "Settings", icon: Settings, glyph: "settings" },
  ] as const

  return (
    <div className={cn("flex h-full flex-col py-4", collapsed ? "px-2" : "px-3")}>
      <div className={cn("flex items-center", collapsed ? "justify-center" : "justify-between px-1")}>
        {collapsed ? (
          onToggle ? (
            <button type="button" className={cn("grid size-9 place-items-center rounded-full hover:bg-black/5", tap)} aria-label="Expand sidebar" onClick={onToggle}>
              <PanelLeft className="size-4" />
            </button>
          ) : (
            <Link href="/dashboard" onClick={onNavigate} title="UX Review">
              <Mark />
            </Link>
          )
        ) : (
          <>
            <Link href="/dashboard" className="flex items-center gap-2" onClick={onNavigate} title="UX Review">
              <Mark />
              <span className="text-[15px] font-semibold tracking-tight">UX Review</span>
            </Link>
            {onToggle ? (
              <button type="button" className={cn("grid size-9 place-items-center rounded-full hover:bg-black/5", tap)} aria-label="Collapse sidebar" onClick={onToggle}>
                <PanelLeft className="size-4" />
              </button>
            ) : null}
          </>
        )}
      </div>
      <nav className="mt-6 flex-1 space-y-1" aria-label="Primary">
        {items.map((item) => {
          const Icon = item.icon
          const active = isActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "flex h-11 items-center gap-3 rounded-xl text-[14px] font-medium",
                collapsed ? "justify-center" : "px-3",
                tap,
                active ? "bg-white text-[#222] shadow-[0_1px_4px_rgba(0,0,0,0.06)]" : "text-[#222] hover:bg-white/70",
              )}
            >
              {active ? <FilledNavIcon name={item.glyph} /> : <Icon className="size-[18px]" strokeWidth={1.75} />}
              {collapsed ? null : item.label}
            </Link>
          )
        })}
      </nav>
      <div className="space-y-1">
        <Link
          href="/notifications"
          title="Notifications"
          aria-current={pathname.startsWith("/notifications") ? "page" : undefined}
          onClick={onNavigate}
          className={cn(
            "flex h-11 items-center gap-3 rounded-xl text-[14px] font-medium",
            collapsed ? "justify-center" : "px-3",
            tap,
            pathname.startsWith("/notifications") ? "bg-white text-[#222] shadow-[0_1px_4px_rgba(0,0,0,0.06)]" : "hover:bg-white/70",
          )}
        >
          <span className="relative">
            {pathname.startsWith("/notifications") ? <FilledNavIcon name="notifications" /> : <Bell className="size-[18px]" strokeWidth={1.75} />}
            {unread > 0 ? <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-[#FF385C]" /> : null}
          </span>
          {collapsed ? null : "Notifications"}
        </Link>
        <button
          type="button"
          title="Help"
          className={cn("flex h-11 w-full items-center gap-3 rounded-xl text-[14px] font-medium hover:bg-white/70", collapsed ? "justify-center" : "px-3", tap)}
          onClick={() => toast("Help is coming soon.")}
        >
          <CircleHelp className="size-[18px]" strokeWidth={1.75} />
          {collapsed ? null : "Help"}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger className={cn("flex h-12 w-full items-center gap-3 rounded-xl text-left hover:bg-white/70", collapsed ? "justify-center" : "px-2", tap)}>
            <Avatar user={user} size={40} />
            {collapsed ? null : (
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-medium">{user.name.split(" ")[0]}</span>
                <span className="block truncate text-[12px] text-[#717171]">{studio.name}</span>
              </span>
            )}
          </DropdownMenuTrigger>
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
  )
}
