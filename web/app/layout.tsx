import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import Link from "next/link"
import { BuiltBy } from "@/components/built-by"

import { ModeToggle } from "@/components/mode-toggle"
import { ThemeProvider } from "@/components/theme-provider"
import "./globals.css"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Diabetes Risk: Diabetes Risk Checker",
  description:
    "Check your estimated risk of diabetes or prediabetes in two minutes, see what drives it, and get practical steps to lower it.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-background font-sans text-foreground antialiased`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
              <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
                <Link href="/" className="text-lg font-semibold tracking-tight">
                  Dia<span className="text-primary">Risk</span>
                </Link>
                <nav className="flex items-center gap-1 sm:gap-2">
                  
                  <Link
                    href="/about"
                    className="rounded-md px-2 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:px-3"
                  >
                    <span className="sm:hidden">About</span>
                    <span className="hidden sm:inline">About App</span>
                  </Link>
                  <ModeToggle />
                </nav>
              </div>
            </header>

            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>

             <footer className="border-t">
              <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                 <BuiltBy variant="inline" className="shrink-0" />
                <p>
                  Diabetes Risk is a screening aid, not a diagnosis. Only a blood test can confirm diabetes or
                  prediabetes. Your answers are processed to calculate your result and are never stored.
                </p>
              
              </div>
            </footer>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}