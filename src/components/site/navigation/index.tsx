'use client'

<<<<<<< HEAD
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
=======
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
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setIsMenuOpen(false)}
<<<<<<< HEAD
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
=======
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
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
          <span className="text-base font-semibold tracking-tight">
            NRS Studio
          </span>
        </Link>

<<<<<<< HEAD
        <nav aria-label="Primary" className="hidden md:block">
=======
        <nav aria-label="Main" className="hidden md:block">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
<<<<<<< HEAD
                  className="inline-flex min-h-[44px] items-center rounded-md px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-secondary/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
=======
                  className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <SignedOut>
<<<<<<< HEAD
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
              className="hidden sm:inline-flex"
            >
              <Link href="/agency">Open workspace</Link>
            </Button>
=======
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
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            <UserButton />
          </SignedIn>

          <ModeToggle />

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
<<<<<<< HEAD
            aria-controls="mobile-site-menu"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5 transition-transform duration-200 ease-atelier" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5 transition-transform duration-200 ease-atelier" aria-hidden="true" />
=======
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            )}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
<<<<<<< HEAD
          id="mobile-site-menu"
          className="min-h-[calc(100dvh-4rem)] border-t border-border bg-background md:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl flex-col justify-between px-4 py-6"
          >
            <ul className="space-y-1">
=======
          id="mobile-menu"
          className="border-t border-border bg-background md:hidden"
        >
          <nav aria-label="Mobile" className="mx-auto max-w-6xl px-4 py-4">
            <ul className="flex flex-col gap-1">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
<<<<<<< HEAD
                    className="flex min-h-[48px] items-center justify-between rounded-md border border-transparent px-3 text-base font-medium text-foreground transition-colors hover:border-border hover:bg-card"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
=======
                    className="block rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {item.label}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                  </a>
                </li>
              ))}
            </ul>
<<<<<<< HEAD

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
=======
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
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              </SignedIn>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navigation
