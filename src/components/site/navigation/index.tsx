'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Menu, X } from 'lucide-react'
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs'
import { ModeToggle } from '@/components/global/mode-toggle'
import { Button } from '@/components/ui/button'

const navItems = [
  { label: 'Workspace', href: '#workspace' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    if (!isMenuOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isMenuOpen])

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex min-h-[44px] items-center gap-2.5 rounded-md pr-2 text-foreground transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card shadow-sm">
            <Image
              src="/assets/nrs.svg"
              width={22}
              height={22}
              alt=""
              className="h-5 w-5"
              priority
            />
          </span>
          <span className="text-base font-semibold tracking-tight">
            NRS Studio
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-[44px] items-center rounded-md px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-secondary/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <SignedOut>
            <Button
              variant="ghost"
              size="default"
              asChild
              className="hidden sm:inline-flex"
            >
              <Link href="/agency/sign-in">Sign in</Link>
            </Button>
            <Button
              size="default"
              asChild
              className="hidden sm:inline-flex"
            >
              <Link href="/agency/sign-up">
                Start free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </SignedOut>

          <SignedIn>
            <Button
              size="default"
              asChild
              className="hidden shrink-0 sm:inline-flex"
            >
              <Link href="/agency">Open workspace</Link>
            </Button>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center">
              <UserButton
                appearance={{
                  elements: {
                    rootBox: 'flex items-center justify-center',
                    avatarBox: 'h-9 w-9',
                  },
                }}
              />
            </div>
          </SignedIn>

          <ModeToggle />

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-site-menu"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5 transition-transform duration-200 ease-atelier" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5 transition-transform duration-200 ease-atelier" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-site-menu"
          className="min-h-[calc(100dvh-4rem)] border-t border-border bg-background md:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl flex-col justify-between px-4 py-6"
          >
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex min-h-[48px] items-center justify-between rounded-md border border-transparent px-3 text-base font-medium text-foreground transition-colors hover:border-border hover:bg-card"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 space-y-3 border-t border-border pt-6">
              <SignedOut>
                <Button variant="outline" size="lg" asChild className="flex w-full">
                  <Link href="/agency/sign-in" onClick={() => setIsMenuOpen(false)}>
                    <span>Sign in</span>
                  </Link>
                </Button>
                <Button size="lg" asChild className="w-full">
                  <Link href="/agency/sign-up" onClick={() => setIsMenuOpen(false)}>
                    Start free
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </SignedOut>
              <SignedIn>
                <Button size="lg" asChild className="w-full">
                  <Link href="/agency" onClick={() => setIsMenuOpen(false)}>
                    Open workspace
                  </Link>
                </Button>
              </SignedIn>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navigation
