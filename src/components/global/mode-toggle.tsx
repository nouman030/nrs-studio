"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ModeToggle() {
  const { setTheme, resolvedTheme } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="Switch color theme"
          className="h-10 w-10 border-border bg-card text-foreground hover:bg-secondary"
        >
          <Sun
            className="h-4 w-4 rotate-0 scale-100 transition-transform duration-200 ease-atelier dark:-rotate-90 dark:scale-0"
            aria-hidden="true"
          />
          <Moon
            className="absolute h-4 w-4 rotate-90 scale-0 transition-transform duration-200 ease-atelier dark:rotate-0 dark:scale-100"
            aria-hidden="true"
          />
          <span className="sr-only">
            Switch color theme (currently {resolvedTheme || "light"})
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[8rem]">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          Light linen
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          Dark obsidian
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          System default
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
