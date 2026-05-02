"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/resume", label: "Resume" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="relative z-40 py-4 sm:py-6">
      <nav className="mx-auto flex max-w-5xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link
          href="/"
          className="glow-bright shrink-0 text-xl tracking-widest sm:text-2xl"
        >
          MANISH_KALLURI
        </Link>
        <div className="flex flex-wrap gap-2">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`panel-btn !px-3 !py-2 text-base sm:!px-6 sm:!py-2.5 sm:text-lg ${
                pathname === href ? "active" : ""
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
