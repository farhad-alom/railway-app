"use client"

import { useState } from "react"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

const stations = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Cumilla",
  "Rangpur",
  "Mymensingh",
  "Jessore",
]

export function Hero() {
  const [from, setFrom] = useState(stations[0])
  const [to, setTo] = useState(stations[1])
  const [date, setDate] = useState("")

  const swapStations = () => {
    setFrom(to)
    setTo(from)
  }

  const today = new Date().toISOString().split("T")[0]

  return (
    <section className="relative overflow-hidden bg-background">
      {/* Subtle Bangladesh railway illustration (decoration only) */}
      <div
        className="absolute right-[-10%] top-[-10%] w-[50%] max-w-[560px] opacity-20 md:opacity-30 pointer-events-none select-none"
        aria-hidden="true"
      >
        <svg width="100%" height="auto" viewBox="0 0 560 420" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Railway tracks receding into distance */}
          <path
            d="M 280 420 L 420 120 L 140 120 L 280 420"
            stroke="var(--color-railway)"
            strokeWidth="14"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            d="M 260 420 L 400 120 L 160 120 L 260 420"
            stroke="var(--color-railway)"
            strokeWidth="14"
            strokeLinecap="round"
            opacity="0.35"
          />
          {/* Sleepers */}
          {[40, 100, 160, 220, 280, 340].map((y) => (
            <path
              key={y}
              d={`M 200 ${y} L 360 ${y}`}
              stroke="var(--color-railway)"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.25"
            />
          ))}
          {/* Stylized train */}
          <path
            d="M 120 260 L 200 260 L 200 210 L 240 210 L 240 170 L 300 170 L 300 200 L 340 200 L 340 260 L 380 260 L 380 300 L 120 300 Z"
            fill="var(--color-railway)"
            opacity="0.55"
          />
          <circle cx="145" cy="305" r="10" fill="var(--color-railway-emerald)" opacity="0.45" />
          <circle cx="355" cy="305" r="10" fill="var(--color-railway-emerald)" opacity="0.45" />
          {/* Windows */}
          <rect x="208" y="182" width="12" height="10" fill="var(--color-railway-emerald)" opacity="0.6" rx="2" />
          <rect x="228" y="182" width="12" height="10" fill="var(--color-railway-emerald)" opacity="0.6" rx="2" />
          <rect x="248" y="182" width="12" height="10" fill="var(--color-railway-emerald)" opacity="0.6" rx="2" />
          <rect x="308" y="182" width="12" height="10" fill="var(--color-railway-emerald)" opacity="0.6" rx="2" />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-20 lg:py-28">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Content */}
          <div className="lg:pr-8">
            <div className="inline-flex items-center gap-2 rounded-lg bg-railway-surface px-3 py-1.5 text-xs font-medium text-railway border border-railway/30 mb-6">
              <span className="relative -top-px w-1.5 h-1.5 rounded-full bg-railway" aria-hidden="true" />
              Now booking across Bangladesh
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight leading-[1.05]">
              Your Journey, Just a Ticket Away.
            </h1>
            <p className="mt-5 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-md">
              Explore Bangladesh by train. Find routes, compare schedules, and
              book your seats with ease.
            </p>
            <div className="mt-8 flex flex-wrap gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-railway/40" aria-hidden="true" />
                Popular stations: Dhaka, Chattogram, Sylhet, Rajshahi
              </span>
            </div>
          </div>

          {/* Search card — main visual focus */}
          <div className="relative rounded-2xl border border-border bg-card p-6 lg:p-8 shadow-lg">
            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
                <div className="flex-1 min-w-0">
                  <label htmlFor="from" className="block text-xs font-medium text-foreground mb-1">
                    From
                  </label>
                  <div className="relative">
                    <input
                      id="from"
                      type="text"
                      value={from}
                      onChange={(e) => setFrom(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
                      placeholder="Dhaka"
                      spellCheck={false}
                    />
                    <datalist id="from-stations">
                      {stations.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={swapStations}
                  aria-label="Swap origin and destination"
                  title="Swap origin and destination"
                  className="flex-none shrink-0 self-end sm:self-center p-2.5 rounded-lg border border-input bg-background text-muted-foreground hover:bg-accent hover:text-foreground hover:border-railway/30 transition-all"
                >
                  <RefreshCw className="size-5" />
                </button>
                <div className="flex-1 min-w-0">
                  <label htmlFor="to" className="block text-xs font-medium text-foreground mb-1">
                    To
                  </label>
                  <div className="relative">
                    <input
                      id="to"
                      type="text"
                      value={to}
                      onChange={(e) => setTo(e.target.value)}
                      className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
                      placeholder="Chattogram"
                      spellCheck={false}
                    />
                    <datalist id="to-stations">
                      {stations.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-end">
                <div className="flex-1 min-w-0">
                  <label htmlFor="date" className="block text-xs font-medium text-foreground mb-1">
                    Journey date
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={today}
                    className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full sm:w-auto bg-railway text-railway-foreground text-sm font-medium py-3 hover:bg-railway/90 transition-all"
                >
                  Search Trains
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
