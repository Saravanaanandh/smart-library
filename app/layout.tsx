import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'SmartLib - Intelligent Library Management System',
  description: 'A comprehensive library management system with student book requests, librarian management, and admin analytics',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/main.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/main.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/main.png',
        type: 'image/svg+xml',
      },
    ],
    apple: '/main.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className="font-sans antialiased bg-gray-50">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
