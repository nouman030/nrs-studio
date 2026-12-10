import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { ClerkProvider } from '@clerk/nextjs'
import { ThemeProvider } from '@/providers/theme-provider'
import React from 'react'
import ModalProvider from '@/providers/modal-provider'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as SonnerToaster } from '@/components/ui/sonner'

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
  display: 'swap',
})

const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F4EE' },
    { media: '(prefers-color-scheme: dark)', color: '#121110' },
  ],
  colorScheme: 'light dark',
}

export const metadata: Metadata = {
  title: {
    default: 'NRS Studio | Agency & Client Workspace',
    template: '%s | NRS Studio',
  },
  description:
    'Manage client subaccounts, build subdomain funnels, track INR sales pipelines, and control team permissions from one workspace.',
  openGraph: {
    title: 'NRS Studio | Agency & Client Workspace',
    description:
      'Isolate client subaccounts, build subdomain funnels, track INR pipelines, and manage team permissions from one workspace.',
    type: 'website',
    siteName: 'NRS Studio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NRS Studio | Agency & Client Workspace',
    description:
      'Client subaccounts, funnel builder, INR pipelines, and team access control in one agency platform.',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon0.svg', type: 'image/svg+xml' },
      { url: '/icon1.png', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className="font-sans antialiased bg-background text-foreground">
        <ClerkProvider
          appearance={{
            variables: {
              colorPrimary: '#1E3A8A',
            },
            elements: {
              formButtonPrimary:
                'bg-primary text-primary-foreground hover:bg-primary/90 shadow-none',
              formFieldRow: 'min-w-0',
              formField: 'min-w-0 flex-1',
              formFieldInput: '!min-w-0 !w-full',
            },
          }}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <ModalProvider>
              {children}
              <Toaster />
              <SonnerToaster />
            </ModalProvider>
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  )
}
