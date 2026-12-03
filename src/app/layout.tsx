import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ProfileProvider } from "../lib/context/ProfileContext";
import { AirDataProvider } from "../lib/context/AirDataContext";
import { Navbar } from "../components/common/Navbar";
import { Footer } from "../components/common/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BreatheWise AI — Planetary Environmental Intelligence & Mission Control",
  description: "High-precision planetary environmental telemetry, CPCB 8-pollutant chemistry, 3D atmospheric dynamics, and personalized household exposure intelligence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#050a1b] text-slate-100 min-h-screen flex flex-col antialiased selection:bg-sky-500/30 selection:text-sky-200 relative overflow-x-hidden`}>
        {/* Deep Midnight Navy Space Backdrop with Controlled Ambient Indigo & Cyan Lighting */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_65%_15%,rgba(37,99,235,0.16),rgba(5,10,27,0)_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_15%_10%,rgba(99,102,241,0.12),rgba(5,10,27,0)_65%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_80%_90%,rgba(14,165,233,0.08),rgba(5,10,27,0)_60%)]" />
          {/* Subtle Vertical & Orbital Coordinate Grid */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'linear-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
              backgroundSize: '56px 56px'
            }}
          />
        </div>

        <ProfileProvider>
          <AirDataProvider>
            <div className="relative z-10 flex flex-col min-h-screen">
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-sky-400 focus:text-slate-950 focus:font-bold focus:rounded-xl shadow-2xl focus:outline-none focus:ring-2 focus:ring-sky-300 transition-all"
              >
                Skip to main content
              </a>
              <Navbar />
              <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 focus:outline-none">
                {children}
              </main>
              <Footer />
            </div>
          </AirDataProvider>
        </ProfileProvider>
      </body>
    </html>
  );
}
