import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { CRAFT_DEMOS, type CraftCategory, type CraftDemo } from './demos/registry'
import { CraftNav, type AppView } from './components/CraftNav'
import { ExhibitCard } from './components/ExhibitCard'
import { HomeReel } from './components/HomeReel'
import { PlaygroundModal } from './components/PlaygroundModal'
import { StylesGallery } from './components/StylesGallery'
import { DESIGN_STYLES, type StyleCategory } from './styles/catalog'
import { cn } from './lib/cn'

const CALM_EASE = [0.22, 1, 0.36, 1] as const

function readInitialView(): AppView {
  if (typeof window === 'undefined') return 'reel'
  const viewParam = new URLSearchParams(window.location.search).get('view')
  if (viewParam === 'styles' || viewParam === 'craft') return viewParam
  return 'reel'
}

export default function App() {
  const [view, setView] = useState<AppView>(readInitialView)
  const [craftVisited, setCraftVisited] = useState(false)
  const [category, setCategory] = useState<CraftCategory>('all')
  const [styleCategory, setStyleCategory] = useState<StyleCategory>('all')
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

  const styleCounts = useMemo<Record<StyleCategory, number>>(
    () => ({
      all: DESIGN_STYLES.length,
      editorial: DESIGN_STYLES.filter((s) => s.category === 'editorial').length,
      technical: DESIGN_STYLES.filter((s) => s.category === 'technical').length,
      '3d': DESIGN_STYLES.filter((s) => s.category === '3d').length,
    }),
    []
  )

  const visibleDemos = useMemo(
    () => (category === 'all' ? CRAFT_DEMOS : CRAFT_DEMOS.filter((d) => d.category === category)),
    [category]
  )

  const visibleStyles = useMemo(
    () =>
      styleCategory === 'all'
        ? DESIGN_STYLES
        : DESIGN_STYLES.filter((s) => s.category === styleCategory),
    [styleCategory]
  )

  const isReel = view === 'reel'
  const isCraft = view === 'craft'
  const isStyles = view === 'styles'

  return (
    <div className="relative min-h-screen text-[#171717]">
      <CraftNav
        view={view}
        onViewChange={handleViewChange}
        activeCategory={category}
        onCategoryChange={setCategory}
        counts={counts}
        activeStyleCategory={styleCategory}
        onStyleCategoryChange={setStyleCategory}
        styleCounts={styleCounts}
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
            aria-hidden={!isCraft}
            initial={{ opacity: 0, y: 10, scale: 0.992 }}
            animate={{
              opacity: isCraft ? 1 : 0,
              y: isCraft ? 0 : 8,
              scale: isCraft ? 1 : 0.992,
            }}
            transition={{
              duration: isCraft ? 0.3 : 0.22,
              ease: CALM_EASE,
            }}
            className={cn(
              isCraft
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
              <span>
                Vibe Craft · Interactive UI Lab ·{' '}
                <a
                  href="https://knowmyname.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-[#171717]"
                >
                  Blog ↗
                </a>
              </span>
              <span className="font-mono text-[11px]">
                {CRAFT_DEMOS.length} exhibits · Bun + Vite + Tailwind v4 + Motion
              </span>
            </footer>
          </motion.div>
        )}

        {/* Styles Gallery layer */}
        {isStyles && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, ease: CALM_EASE }}
            className="relative z-10"
          >
            <StylesGallery styles={visibleStyles} />
          </motion.div>
        )}
      </div>

      <PlaygroundModal demo={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
