import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ProfileProvider } from "../lib/context/ProfileContext";
import { AirDataProvider } from "../lib/context/AirDataContext";
import { Navbar } from "../components/common/Navbar";
import { Footer } from "../components/common/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BreatheWise AI — Your Family’s Intelligent Air-Quality Companion",
  description:
    "Clear local air-quality readings, plain-language family guidance, indoor air planning, and transparent environmental data sources.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} bg-[#faf9f6] text-slate-900 min-h-screen flex flex-col antialiased selection:bg-teal-100 selection:text-teal-900 overflow-x-hidden`}
      >
        <ProfileProvider>
          <AirDataProvider>
            <div className="flex flex-col min-h-screen">
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-teal-700 focus:text-white focus:font-semibold focus:rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
              >
                Skip to main content
              </a>
              <Navbar />
              <main
                id="main-content"
                tabIndex={-1}
                className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 focus:outline-none"
              >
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
