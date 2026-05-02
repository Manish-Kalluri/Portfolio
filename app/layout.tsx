import type { Metadata } from "next";
import { VT323 } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidgetClient from "@/components/ChatWidgetClient";

const vt323 = VT323({ weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Manish Kalluri | Portfolio",
  description:
    "Personal portfolio of Manish Kalluri — Cloud Architecture, Web Development, and Distance Running.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${vt323.className} flex min-h-screen flex-col`}>
        {/* Background glow layer */}
        <div className="crt-backdrop" />

        {/* Scanline overlay — fixed across entire viewport */}
        <div className="crt-scanlines" />

        {/* Main page structure */}
        <div className="relative z-20 flex min-h-screen flex-col">
          <Header />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-8">
            <div className="crt-screen bg-[#030e1f]/80 p-6 sm:p-10">
              <div className="crt-content">{children}</div>
            </div>
          </main>
          <Footer />
        </div>
        {/* Chat last in <body>: paints above crt-scanlines (z-30) and main (z-20) */}
        <ChatWidgetClient />
      </body>
    </html>
  );
}
