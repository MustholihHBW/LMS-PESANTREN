import type { Role } from "@prisma/client";

export type NavIconName =
  | "dashboard"
  | "book"
  | "users"
  | "clipboard"
  | "graduation"
  | "file"
  | "user"
  | "timer";

export type NavItem = {
  title: string;
  href: string;
  icon: NavIconName;
};

export const NAV_ITEMS: Record<Role, NavItem[]> = {
  ADMIN: [
    { title: "Dashboard", href: "/admin", icon: "dashboard" },
    { title: "Pengguna", href: "/admin/pengguna", icon: "users" },
    { title: "Kelas", href: "/admin/kelas", icon: "book" },
    { title: "Rekap Nilai", href: "/admin/nilai", icon: "graduation" },
  ],
  GURU: [
    { title: "Dashboard", href: "/guru", icon: "dashboard" },
    { title: "Kelas Diampu", href: "/guru/kelas", icon: "book" },
    { title: "Materi", href: "/guru/materi", icon: "file" },
    { title: "Tugas", href: "/guru/tugas", icon: "clipboard" },
    { title: "Kuis", href: "/guru/kuis", icon: "graduation" },
  ],
  SISWA: [
    { title: "Dashboard", href: "/siswa", icon: "dashboard" },
    { title: "Kelas Saya", href: "/siswa/kelas", icon: "book" },
    { title: "Tugas", href: "/siswa/tugas", icon: "clipboard" },
    { title: "Kuis", href: "/siswa/kuis", icon: "timer" },
    { title: "Nilai", href: "/siswa/nilai", icon: "graduation" },
  ],
};

export const SHARED_NAV: NavItem[] = [
  { title: "Profil", href: "/profil", icon: "user" },
];
