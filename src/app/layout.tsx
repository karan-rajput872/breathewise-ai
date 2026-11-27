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
      <body className={`${inter.className} bg-[#030712] text-slate-100 min-h-screen flex flex-col antialiased selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-x-hidden`}>
        {/* Deep Space Background with Atmospheric Scatter Gradients */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(14,116,144,0.18),rgba(2,6,23,0)_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_80%_120%,rgba(16,185,129,0.08),rgba(2,6,23,0)_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(99,102,241,0.06),transparent_50%)]" />
          {/* Subtle Orbital Coordinate Grid Scanlines */}
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage: 'linear-gradient(rgba(56, 189, 248, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.4) 1px, transparent 1px)',
              backgroundSize: '64px 64px'
            }}
          />
        </div>

        <ProfileProvider>
          <AirDataProvider>
            <div className="relative z-10 flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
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
