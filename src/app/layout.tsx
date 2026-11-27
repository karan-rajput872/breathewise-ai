import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ProfileProvider } from "../lib/context/ProfileContext";
import { AirDataProvider } from "../lib/context/AirDataContext";
import { Navbar } from "../components/common/Navbar";
import { Footer } from "../components/common/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BreatheWise AI — Your Family's Intelligent Air-Quality Companion",
  description: "Transform atmospheric pollution data into personalized, actionable daily guidance for Indian and global households.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#080E21] text-slate-100 min-h-screen flex flex-col antialiased selection:bg-teal-500/30 selection:text-teal-200`}>
        <ProfileProvider>
          <AirDataProvider>
            <Navbar />
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {children}
            </main>
            <Footer />
          </AirDataProvider>
        </ProfileProvider>
      </body>
    </html>
  );
}
