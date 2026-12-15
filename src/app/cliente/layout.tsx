import '@/styles/global.css'

import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import type { Metadata, Viewport } from 'next'

export const viewport: Viewport = {
  themeColor: '#FAF9F6',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'Área do cliente · WHFDEV',
  description: 'Área privada do cliente WHFDEV.',
  // Página privada (token no endereço): fora dos motores de busca e sem
  // enviar o endereço a outros sites.
  robots: { index: false, follow: false, nocache: true },
  referrer: 'no-referrer',
}

export default function ClientAreaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="pt-PT"
      className={`${GeistSans.variable} ${GeistMono.variable} theme-light bg-canvas`}
    >
      <body className="min-h-screen bg-canvas text-ink antialiased">
        {children}
      </body>
    </html>
  )
}
