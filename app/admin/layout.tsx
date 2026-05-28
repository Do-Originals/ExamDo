import Link from "next/link";
import { BarChart3, FileText, GraduationCap, LayoutDashboard } from "lucide-react";
import { DoLogo } from "@/components/brand/DoLogo";
import { SignOutButton } from "@/components/SignOutButton";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/students", label: "Students", icon: GraduationCap },
  { href: "/admin/exams", label: "Exams", icon: FileText },
  { href: "/admin/sessions/latest", label: "Reports", icon: BarChart3 },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <aside className="fixed left-0 top-0 hidden h-screen w-72 border-r border-white/10 bg-[rgba(10,10,15,0.88)] p-5 backdrop-blur-xl lg:block">
        <DoLogo href="/admin/dashboard" />
        <nav className="mt-8 grid gap-2">
          {navItems.slice(0, 3).map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-white/[0.05] hover:text-white">
                <Icon className="size-4" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[rgba(10,10,15,0.82)] px-5 py-4 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="lg:hidden">
              <DoLogo href="/admin/dashboard" />
            </div>
            <nav className="hidden gap-2 md:flex lg:hidden">
              {navItems.slice(0, 3).map((item) => (
                <Link key={item.href} href={item.href} className="rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-white/[0.05]">
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="ml-auto">
              <SignOutButton />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-7">{children}</main>
      </div>
    </div>
  );
}
