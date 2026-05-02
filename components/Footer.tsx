"use client";

import { usePathname } from "next/navigation";
import ContactForm from "./ContactForm";

export default function Footer() {
  const pathname = usePathname();
  const showContact = pathname === "/";

  return (
    <footer className="relative z-20 py-6">
      {showContact && (
        <div className="mx-auto max-w-5xl px-4 sm:px-8">
          <div className="crt-screen bg-[#030e1f]/80 p-6 sm:p-10">
            <div className="crt-content">
              <h2 className="glow-bright mb-1 text-2xl tracking-widest uppercase">
                {">"} Contact_Me
              </h2>
              <p className="mb-6 text-sm text-[var(--phosphor-dim)]">
                // transmit a message through the terminal
              </p>
              <ContactForm />
            </div>
          </div>
        </div>
      )}
      <p className="mt-6 text-center text-sm text-[var(--phosphor-dim)]">
        &copy; {new Date().getFullYear()} MANISH_KALLURI // ALL RIGHTS RESERVED
      </p>
    </footer>
  );
}
