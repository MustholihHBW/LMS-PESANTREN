"use client";

import { useState } from "react";
import Link from "next/link";
import { GraduationCap, Menu } from "lucide-react";
import type { NavItem } from "@/lib/nav";
import { SidebarNav } from "./sidebar-nav";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type MobileNavProps = {
  items: NavItem[];
  roleLabel: string;
};

export function MobileNav({ items, roleLabel }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" className="md:hidden" />}
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Buka menu</span>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <SheetHeader className="flex h-16 flex-row items-center gap-2 border-b px-4">
          <GraduationCap className="h-6 w-6 text-primary" />
          <SheetTitle className="text-left text-sm">
            LMS Nuurussaadah
            <span className="block text-xs font-normal text-muted-foreground">
              {roleLabel}
            </span>
          </SheetTitle>
        </SheetHeader>
        <div className="p-3">
          <SidebarNav items={items} onNavigate={() => setOpen(false)} />
        </div>
        <div className="px-4 pt-2">
          <Link
            href="/profil"
            onClick={() => setOpen(false)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Pengaturan akun
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
