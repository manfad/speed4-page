import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"

import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

import "./globals.css"

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
})

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "Speed4 — record every change your coding agents make",
  description:
    "Speed4 turns every changed agent turn into an anchor you can inspect, compare, or restore—without creating commits or polluting your Git history.",
  metadataBase: new URL("https://github.com/manfad/speed4"),
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={cn("dark antialiased", sans.variable, mono.variable)}
      suppressHydrationWarning
    >
      <body className="min-h-svh bg-background font-sans text-foreground">
        <ThemeProvider
          forcedTheme="dark"
          enableSystem={false}
          defaultTheme="dark"
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
