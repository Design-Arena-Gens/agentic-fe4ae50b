import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Epic Battlefield - Cinematic War Scene',
  description: 'Massive cinematic battlefield with ancient armies charging into epic combat',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
