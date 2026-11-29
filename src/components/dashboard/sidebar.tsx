import Link from "next/link";
import { GraduationCap } from "lucide-react";
import type { NavItem } from "@/lib/nav";
import { SidebarNav } from "./sidebar-nav";
import { Separator } from "@/components/ui/separator";

type SidebarProps = {
  items: NavItem[];
  roleLabel: string;
};

export function Sidebar({ items, roleLabel }: SidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-card md:flex md:flex-col">
      <div className="flex h-16 items-center gap-2 px-4">
        <GraduationCap className="h-6 w-6 text-primary" />
        <div>
          <p className="text-sm font-semibold leading-tight">LMS Nuurussaadah</p>
          <p className="text-xs text-muted-foreground leading-tight">
            {roleLabel}
          </p>
        </div>
      </div>
      <Separator />
      <div className="flex-1 overflow-y-auto p-3">
        <SidebarNav items={items} />
      </div>
      <Separator />
      <div className="p-4">
        <Link
          href="/profil"
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Pengaturan akun
        </Link>
      </div>
    </aside>
  );
}
