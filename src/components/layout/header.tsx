"use client";

import { logout } from "@/lib/actions/auth";
import { Stethoscope, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header({ cabinetName }: { cabinetName: string }) {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6 pl-16 md:pl-6">
      <div />
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <Stethoscope className="h-4 w-4 text-blue-600" />
          <span>{cabinetName}</span>
        </div>
        <form action={logout}>
          <Button type="submit" variant="ghost" size="icon" title="Se déconnecter">
            <LogOut className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </header>
  );
}
