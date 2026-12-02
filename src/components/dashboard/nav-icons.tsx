"use client";

import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Timer,
  User,
  Users,
} from "lucide-react";
import type { NavIconName } from "@/lib/nav";

export const NAV_ICONS: Record<NavIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  book: BookOpen,
  users: Users,
  clipboard: ClipboardList,
  graduation: GraduationCap,
  file: FileText,
  user: User,
  timer: Timer,
};
