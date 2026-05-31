"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Calendar, Users, FileText, Settings,
  Stethoscope, Menu, X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard",    label: "Tableau de bord", short: "Accueil",      icon: LayoutDashboard },
  { href: "/appointments", label: "Rendez-vous",      short: "RDV",          icon: Calendar },
  { href: "/patients",     label: "Patients",         short: "Patients",     icon: Users },
  { href: "/billing",      label: "Facturation",      short: "Facturation",  icon: FileText },
  { href: "/settings",     label: "Paramètres",       short: "Paramètres",   icon: Settings },
];

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  return (
    <aside className="flex h-full w-64 flex-col border-r bg-white">
      <div className="flex h-16 items-center justify-between border-b px-6">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-6 w-6 text-blue-600" />
          <span className="font-bold text-gray-900">Clinic<span className="text-blue-600">Flow</span></span>
        </div>
        {onClose && (
          <button onClick={onClose} className="md:hidden p-1 rounded-md hover:bg-gray-100">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        )}
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t flex items-stretch">
      {navItems.map(({ href, short, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition-colors",
              active ? "text-blue-600" : "text-gray-500 hover:text-gray-900"
            )}
          >
            <Icon className={cn("h-5 w-5", active ? "text-blue-600" : "text-gray-400")} />
            <span>{short}</span>
            {active && <span className="absolute bottom-0 w-8 h-0.5 bg-blue-600 rounded-t-full" />}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden md:flex h-screen w-64 shrink-0">
        <SidebarContent />
      </div>

      {/* Mobile burger button — only shows when bottom nav needs supplemental menu */}
      <button
        onClick={() => setOpen(true)}
        className="fixed top-4 left-4 z-50 md:hidden flex items-center justify-center w-9 h-9 rounded-md bg-white border border-gray-200 shadow-sm"
        aria-label="Menu"
      >
        <Menu className="h-5 w-5 text-gray-600" />
      </button>

      {/* Mobile drawer overlay */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setOpen(false)} />
      )}

      {/* Mobile full drawer (used only when burger is tapped) */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 md:hidden h-full transition-transform duration-200 ease-in-out",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        <SidebarContent onClose={() => setOpen(false)} />
      </div>

      {/* Mobile bottom navigation bar */}
      <BottomNav />
    </>
  );
}
