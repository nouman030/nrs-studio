import type { Metadata } from "next";
import "./globals.css";
import { Play } from "next/font/google";
import { ClerkProvider } from '@clerk/nextjs'

import { ThemeProvider } from "@/providers/theme-provider";
import React from 'react';
import ModalProvider from "@/providers/modal-provider";
import { Toaster } from "@/components/ui/toaster";

const font = Play({ subsets: ['latin'], weight: '400' });

export const metadata: Metadata = {
  title: {
    default: 'NRS Studio — All-in-one agency platform',
    template: '%s | NRS Studio',
  },
  description:
    'Run your whole agency from one workspace: client sub-accounts, funnels, sales pipelines, contacts and team permissions.',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon0.svg', type: 'image/svg+xml' },
      { url: '/icon1.png', type: 'image/png' }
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
    <html lang="en" suppressHydrationWarning>
      <body className={font.className}>
        <ClerkProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <ModalProvider>
              {children}
              <Toaster />
            </ModalProvider>
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
