import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@0xd33p/ui/styles.css'
import './globals.css'

// oxlint-disable-next-line react/only-export-components
export const metadata: Metadata = {
  title: 'TDB UI · Next fixture',
  description: 'Next App Router consumer of @0xd33p/ui.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light">
      <body className="tdb-root">{children}</body>
    </html>
  )
}
