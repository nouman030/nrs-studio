'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs'
import { ModeToggle } from '@/components/global/mode-toggle'

const navItems = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
]

const buttonBase =
  'inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/65">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Image
            src="/assets/nrs.svg"
            width={32}
            height={32}
            alt=""
            className="h-8 w-8"
            priority
          />
          <span className="text-base font-semibold tracking-tight">
            NRS Studio
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <SignedOut>
            <Link
              href="/agency/sign-in"
              className={`${buttonBase} hidden text-foreground hover:bg-muted sm:inline-flex`}
            >
              Sign in
            </Link>
            <Link
              href="/agency/sign-up"
              className={`${buttonBase} hidden bg-primary text-primary-foreground hover:bg-primary/90 sm:inline-flex`}
            >
              Get started
            </Link>
          </SignedOut>
          <SignedIn>
            <Link
              href="/agency"
              className={`${buttonBase} hidden bg-primary text-primary-foreground hover:bg-primary/90 sm:inline-flex`}
            >
              Dashboard
            </Link>
            <UserButton />
          </SignedIn>

          <ModeToggle />

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-border bg-background md:hidden"
        >
          <nav aria-label="Mobile" className="mx-auto max-w-6xl px-4 py-4">
            <ul className="flex flex-col gap-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className="block rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
              <SignedOut>
                <Link
                  href="/agency/sign-in"
                  onClick={() => setIsMenuOpen(false)}
                  className={`${buttonBase} w-full border border-border text-foreground hover:bg-muted`}
                >
                  Sign in
                </Link>
                <Link
                  href="/agency/sign-up"
                  onClick={() => setIsMenuOpen(false)}
                  className={`${buttonBase} w-full bg-primary text-primary-foreground hover:bg-primary/90`}
                >
                  Get started
                </Link>
              </SignedOut>
              <SignedIn>
                <Link
                  href="/agency"
                  onClick={() => setIsMenuOpen(false)}
                  className={`${buttonBase} w-full bg-primary text-primary-foreground hover:bg-primary/90`}
                >
                  Open dashboard
                </Link>
              </SignedIn>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navigation
