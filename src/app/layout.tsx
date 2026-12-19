import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ProfileProvider } from "../lib/context/ProfileContext";
import { AirDataProvider } from "../lib/context/AirDataContext";
import { ThemeProvider } from "../lib/context/ThemeContext";
import { Navbar } from "../components/common/Navbar";
import { Footer } from "../components/common/Footer";

const inter = Inter({ subsets: ["latin"] });

const THEME_INIT_SCRIPT = `(function(){try{var k='breathewise_theme_v1';var p=localStorage.getItem(k)||'system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;if(d){r.classList.add('dark');r.style.colorScheme='dark';}else{r.classList.remove('dark');r.style.colorScheme='light';}}catch(e){}})();`;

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${inter.className} bg-[var(--background)] text-[var(--foreground)] min-h-screen flex flex-col antialiased selection:bg-teal-100 selection:text-teal-900 dark:selection:bg-sky-900/60 dark:selection:text-sky-100 overflow-x-hidden transition-colors duration-200`}
      >
        <ThemeProvider>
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
        </ThemeProvider>
      </body>
    </html>
  );
}
