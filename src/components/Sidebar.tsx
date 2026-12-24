
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const navigation = [
    {
      name: "Overview",
      icon: "◈",
      href: "/",
    },
    {
      name: "My Habits",
      icon: "☑",
      href: "/",
    },
    {
      name: "My Garden",
      icon: "♧",
      href: "/",
    },
    {
      name: "Statistics",
      icon: "▤",
      href: "/history",
    },
    {
      name: "History",
      icon: "📖",
      href: "/history",
    },
  ];

  return (
    <aside className="w-full border-b border-[#e7ebdf] bg-white p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:p-6">
      {/* Logo */}
      <Link href="/" className="group block">
        <h1 className="text-2xl font-bold tracking-tight text-[#315b40] transition-colors group-hover:text-[#557c50]">
          🌿 Evergreen
        </h1>

        <p className="mb-7 mt-2 text-xs text-[#92998b] md:mb-10">
          Grow a little every day.
        </p>
      </Link>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="space-y-2">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#a0a797]">
          Menu
        </p>

        {navigation.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-[#eaf2e8] text-[#315b40] shadow-sm"
                  : "text-[#78816f] hover:bg-[#f5f7f2] hover:text-[#315b40]"
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg text-base transition-colors ${
                  active
                    ? "bg-white text-[#557c50]"
                    : "text-[#92998b] group-hover:text-[#557c50]"
                }`}
              >
                {item.icon}
              </span>

              {item.name}

              {active && (
                <span className="ml-auto h-2 w-2 rounded-full bg-[#648b68]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Encouragement card */}
      <div className="mt-8 rounded-2xl border border-[#e4ebdd] bg-gradient-to-br from-[#f4f8f0] to-[#eaf2e8] p-4 md:mt-12">
        <span className="text-2xl">🌱</span>

        <p className="mt-3 text-sm font-semibold text-[#405b3c]">
          Keep growing!
        </p>

        <p className="mt-1 text-xs leading-relaxed text-[#829078]">
          Small steps create beautiful things. Keep nurturing your habits.
        </p>
      </div>

      {/* Footer */}
      <p className="mt-8 text-center text-xs text-[#a0a797]">
        Made to grow with you 🌿
      </p>
    </aside>
  );
}
