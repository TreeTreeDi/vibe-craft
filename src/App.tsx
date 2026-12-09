import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { CRAFT_DEMOS, type CraftCategory, type CraftDemo } from './demos/registry'
import { CraftNav, type AppView } from './components/CraftNav'
import { ExhibitCard } from './components/ExhibitCard'
import { HomeReel } from './components/HomeReel'
import { PlaygroundModal } from './components/PlaygroundModal'
import { cn } from './lib/cn'

const CALM_EASE = [0.22, 1, 0.36, 1] as const

export default function App() {
  const [view, setView] = useState<AppView>('reel')
  const [craftVisited, setCraftVisited] = useState(false)
  const [category, setCategory] = useState<CraftCategory>('all')
  const [selected, setSelected] = useState<CraftDemo | null>(null)
  const [reelIndex, setReelIndex] = useState(0)
  const [reelJump, setReelJump] = useState<{ index: number; seq: number } | null>(null)

  const reelTotal = CRAFT_DEMOS.length + 2

  // Sync document root & browser theme-color so macOS overscroll matches the active view
  useEffect(() => {
    document.documentElement.dataset.view = view
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (themeMeta) {
      themeMeta.content = view === 'reel' ? '#EDEDED' : '#FCFCFC'
    }
  }, [view])

  // Pre-warm Craft view once the browser is idle so even the very first click animates at 60fps
  useEffect(() => {
    if (craftVisited) return
    const warm = () => setCraftVisited(true)
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm, { timeout: 600 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = window.setTimeout(warm, 400)
    return () => window.clearTimeout(timer)
  }, [craftVisited])

  const handleViewChange = (next: AppView) => {
    if (next === view) return
    if (next === 'craft') setCraftVisited(true)
    setView(next)
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }

  const handleSelectReelBoard = (index: number) => {
    setReelJump((prev) => ({ index, seq: (prev?.seq ?? 0) + 1 }))
  }

  const counts = useMemo<Record<CraftCategory, number>>(
    () => ({
      all: CRAFT_DEMOS.length,
      interaction: CRAFT_DEMOS.filter((d) => d.category === 'interaction').length,
      motion: CRAFT_DEMOS.filter((d) => d.category === 'motion').length,
      visual: CRAFT_DEMOS.filter((d) => d.category === 'visual').length,
    }),
    []
  )

  const visibleDemos = useMemo(
    () => (category === 'all' ? CRAFT_DEMOS : CRAFT_DEMOS.filter((d) => d.category === category)),
    [category]
  )

  const isReel = view === 'reel'

  return (
    <div className="relative min-h-screen text-[#171717]">
      <CraftNav
        view={view}
        onViewChange={handleViewChange}
        activeCategory={category}
        onCategoryChange={setCategory}
        counts={counts}
        reelIndex={reelIndex}
        reelTotal={reelTotal}
        onSelectReelBoard={handleSelectReelBoard}
      />

      {/* Overlapping crossfade stage — zero display:none snap, zero DOM teardown */}
      <div className="relative min-h-[calc(100vh-104px)] overflow-x-clip">
        {/* Reel layer */}
        <motion.div
          aria-hidden={!isReel}
          initial={false}
          animate={{
            opacity: isReel ? 1 : 0,
            y: isReel ? 0 : -6,
            scale: isReel ? 1 : 0.992,
          }}
          transition={{
            duration: isReel ? 0.3 : 0.22,
            ease: CALM_EASE,
          }}
          className={cn(
            isReel
              ? 'relative z-10'
              : 'pointer-events-none absolute inset-x-0 top-0 z-0 max-h-[calc(100vh-104px)] overflow-hidden'
          )}
        >
          <HomeReel
            activeIndex={reelIndex}
            onActiveIndexChange={setReelIndex}
            jumpRequest={reelJump}
            onOpenCraft={() => handleViewChange('craft')}
            onInspectDemo={setSelected}
          />
        </motion.div>

        {/* Craft layer — lazily mounted on first visit, then kept warm */}
        {craftVisited && (
          <motion.div
            aria-hidden={isReel}
            initial={{ opacity: 0, y: 10, scale: 0.992 }}
            animate={{
              opacity: isReel ? 0 : 1,
              y: isReel ? 8 : 0,
              scale: isReel ? 0.992 : 1,
            }}
            transition={{
              duration: isReel ? 0.22 : 0.3,
              ease: CALM_EASE,
            }}
            className={cn(
              !isReel
                ? 'relative z-10'
                : 'pointer-events-none absolute inset-x-0 top-0 z-0 max-h-[calc(100vh-104px)] overflow-hidden'
            )}
          >
            <main className="mx-auto max-w-[1440px] px-4 pb-20 pt-2 sm:px-6">
              <div className="columns-1 gap-4 md:columns-2 xl:columns-3">
                {visibleDemos.map((demo) => (
                  <ExhibitCard key={demo.id} demo={demo} onInspect={setSelected} />
                ))}
              </div>
            </main>

            <footer className="mx-auto flex max-w-[1440px] items-center justify-between border-t border-[#e8e8e8] px-6 py-5 text-[12px] text-black/50">
              <span>Vibe Craft · Interactive UI Lab</span>
              <span className="font-mono text-[11px]">
                {CRAFT_DEMOS.length} exhibits · Bun + Vite + Tailwind v4 + Motion
              </span>
            </footer>
          </motion.div>
        )}
      </div>

      <PlaygroundModal demo={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
