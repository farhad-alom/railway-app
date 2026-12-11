"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Menu, X, Train } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Find Trains", href: "/search" },
  { name: "My Bookings", href: "/dashboard/passenger" },
]

export function Navbar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav
      className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm supports-[backdrop-filter]:bg-background/60"
      aria-label="Main navigation"
    >
      <div className="flex items-center justify-between gap-4 px-4 h-16">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <Train className="size-6 text-railway" aria-hidden="true" />
          <span className="font-semibold text-foreground tracking-tight">
            Railway Booking
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                "relative px-3 py-2 transition-colors",
                pathname === link.href
                  ? "text-railway"
                  : "text-muted-foreground hover:text-railway",
              )}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/auth/login"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-railway"
          >
            Login
          </Link>
          <Button className="bg-railway text-railway-foreground hover:bg-railway/90">
            Get Started
          </Button>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label="Toggle main menu"
        >
          {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Mobile menu panel */}
      <div
        id="mobile-menu"
        className={cn(
          "md:hidden border-t border-border bg-background overflow-hidden transition-all duration-300 ease-out",
          isOpen ? "max-h-96 opacity-100 mt-0" : "max-h-0 opacity-0 mt-1",
        )}
      >
        <div className="px-4 py-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium block transition-colors",
                pathname === link.href
                  ? "bg-railway/10 text-railway"
                  : "text-foreground hover:bg-accent hover:text-accent-foreground",
              )}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.name}
            </Link>
          ))}
          <div className="border-t border-border pt-4 mt-4 space-y-3">
            <Link
              href="/auth/login"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors block"
            >
              Login
            </Link>
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="block"
            >
              <Button className="w-full bg-railway text-railway-foreground hover:bg-railway/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
