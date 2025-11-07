import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Smart DOCX Template Filler',
  description: 'Fill DOCX templates with interactive forms',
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
