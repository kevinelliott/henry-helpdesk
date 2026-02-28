import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Henry Helpdesk — Support That Doesn't Cost a Fortune",
  description: "Customer support ticketing software for growing teams. Starting at $0/mo.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <style>{`
          *, *::before, *::after { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; }
          .font-mono, code, pre { font-family: ui-monospace, 'SF Mono', 'Cascadia Code', monospace; }
        `}</style>
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
