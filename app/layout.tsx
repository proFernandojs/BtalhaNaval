import type { Metadata, Viewport } from 'next'
import { Orbitron, Inter } from 'next/font/google'

import './globals.css'

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Batalha Naval Online',
  description: 'Jogo de Batalha Naval multiplayer online. Desafie seus amigos em batalhas epicas no oceano!',
}

export const viewport: Viewport = {
  themeColor: '#0a1628',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${orbitron.variable} ${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  )
}
