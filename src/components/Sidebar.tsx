"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChart, IconDashboard, IconFlag, IconUser, IconUsers, IconWrench } from "@/components/icons";
import { TriadMark } from "@/components/LandingView";

type NavItem = { href: string; label: string; icon: React.ReactNode };

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: <IconDashboard className="h-4 w-4" /> },
  { href: "/missions", label: "Misi", icon: <IconFlag className="h-4 w-4" /> },
  { href: "/agents", label: "Agen", icon: <IconUsers className="h-4 w-4" /> },
  { href: "/tools", label: "Tools", icon: <IconWrench className="h-4 w-4" /> },
  { href: "/reports", label: "Laporan", icon: <IconChart className="h-4 w-4" /> },
  { href: "/profile", label: "Profil", icon: <IconUser className="h-4 w-4" /> },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-white md:flex">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-ink text-paper">
          <TriadMark className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">AgentBoard</p>
          <p className="text-[11px] text-stone-500">Konsol tim AI agent</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition ${
                active
                  ? "bg-accent-soft font-medium text-accent-ink"
                  : "text-stone-600 hover:bg-stone-100 hover:text-ink"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line px-5 py-4">
        <p className="text-[11px] text-stone-400">AgentBoard v1.0</p>
        <p className="text-[11px] text-stone-400">Portofolio: Mahdi Muhamad</p>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-line bg-white px-3 py-2 md:hidden">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm ${
              active ? "bg-accent-soft font-medium text-accent-ink" : "text-stone-600"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
