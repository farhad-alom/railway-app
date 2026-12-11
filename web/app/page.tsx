import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"

export default function Page() {
  return (
    <>
      <Navbar />
      <main className="w-full">
        <Hero />
      </main>
    </>
  )
}
