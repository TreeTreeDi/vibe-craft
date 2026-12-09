import { useCallback, useEffect, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { CRAFT_DEMOS, type CraftDemo } from '../demos/registry'
import { cn } from '../lib/cn'

/** Edit your personal cover manifesto here (single source of truth). */
const MANIFESTO_LINES: { text: string; indent?: boolean }[] = [
  { text: 'Vibe Craft' },
  { text: 'is an interactive', indent: true },
  { text: 'frontend lab' },
  { text: 'built for motion,', indent: true },
  { text: 'tactile physics' },
  { text: 'and quiet details.', indent: true },
]

interface HomeReelProps {
  activeIndex: number
  onActiveIndexChange: (index: number) => void
  jumpRequest: { index: number; seq: number } | null
  onOpenCraft: () => void
  onInspectDemo: (demo: CraftDemo) => void
}

export function HomeReel({
  activeIndex,
  onActiveIndexChange,
  jumpRequest,
  onOpenCraft,
  onInspectDemo,
}: HomeReelProps) {
  const railRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()

  // Total boards: 1 cover + N demos + 1 archive portal
  const totalBoards = CRAFT_DEMOS.length + 2

  // Subtle magnetic crosshair inside the acid-yellow disc
  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)
  const discX = useSpring(cursorX, { stiffness: 120, damping: 20 })
  const discY = useSpring(cursorY, { stiffness: 120, damping: 20 })

  const scrollToBoard = useCallback(
    (index: number, instant = false) => {
      const rail = railRef.current
      if (!rail) return
      const clamped = Math.max(0, Math.min(totalBoards - 1, index))
      const target = rail.querySelector<HTMLElement>(`[data-board-index="${clamped}"]`)
      if (!target) return
      const left = target.offsetLeft - (rail.clientWidth - target.clientWidth) / 2
      rail.scrollTo({
        left: Math.max(0, left),
        behavior: instant || shouldReduceMotion ? 'auto' : 'smooth',
      })
      onActiveIndexChange(clamped)
    },
    [onActiveIndexChange, shouldReduceMotion, totalBoards]
  )

  useEffect(() => {
    if (!jumpRequest) return
    scrollToBoard(jumpRequest.index)
  }, [jumpRequest, scrollToBoard])

  // Map vertical mouse wheel to smooth horizontal rail scrolling
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault()
        rail.scrollLeft += e.deltaY
      }
    }

    rail.addEventListener('wheel', onWheel, { passive: false })
    return () => rail.removeEventListener('wheel', onWheel)
  }, [])

  // Keyboard navigation: instant jump (zero sluggish delay on keyboard actions)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        scrollToBoard(activeIndex + 1, true)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        scrollToBoard(activeIndex - 1, true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, scrollToBoard])

  // Track active board index as the rail scrolls
  const handleScroll = () => {
    const rail = railRef.current
    if (!rail) return
    const center = rail.scrollLeft + rail.clientWidth / 2
    let closestIdx = 0
    let closestDist = Infinity
    const nodes = rail.querySelectorAll<HTMLElement>('[data-board-index]')
    nodes.forEach((node) => {
      const idx = Number(node.dataset.boardIndex)
      const nodeCenter = node.offsetLeft + node.clientWidth / 2
      const dist = Math.abs(nodeCenter - center)
      if (dist < closestDist) {
        closestDist = dist
        closestIdx = idx
      }
    })
    if (closestIdx !== activeIndex) onActiveIndexChange(closestIdx)
  }

  return (
    <div className="flex min-h-[calc(100vh-104px)] flex-col justify-between pb-6">
      {/* Horizontal poster board rail */}
      <div
        ref={railRef}
        onScroll={handleScroll}
        className="flex flex-1 snap-x snap-mandatory items-center gap-7 overflow-x-auto px-[8vw] sm:px-[12vw] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Board 0: Swiss manifesto cover with acid-yellow disc */}
        <section
          data-board-index={0}
          className="flex w-[84vw] max-w-[1020px] shrink-0 snap-center flex-col"
        >
          <div className="mb-2 flex items-center justify-between text-[13px] text-[#6f6f6f]">
            <span>Manifesto · 00</span>
            <span className="font-mono text-[11px]">Scroll or ← →</span>
          </div>
          <div
            onMouseMove={(e) => {
              if (shouldReduceMotion) return
              const rect = e.currentTarget.getBoundingClientRect()
              const nx = (e.clientX - rect.left) / rect.width - 0.5
              const ny = (e.clientY - rect.top) / rect.height - 0.5
              cursorX.set(nx * 26)
              cursorY.set(ny * 20)
            }}
            onMouseLeave={() => {
              cursorX.set(0)
              cursorY.set(0)
            }}
            className="relative flex h-[64vh] min-h-[430px] max-h-[620px] w-full items-center overflow-hidden border border-[#e2e2e2] bg-white px-8 py-10 sm:px-14"
          >
            {/* Acid-yellow hero disc + crisp blue crosshair */}
            <motion.div
              style={{ x: discX, y: discY }}
              aria-hidden="true"
              className="pointer-events-none absolute right-[4%] top-1/2 flex h-[78%] aspect-square -translate-y-1/2 items-center justify-center rounded-full bg-[#ffff02]"
            >
              <span className="font-mono text-[18px] leading-none text-[#056ff7]">+</span>
            </motion.div>

            {/* Staggered display copy */}
            <h1 className="relative z-10 max-w-[88%] text-[clamp(2rem,5.2vw,4.5rem)] leading-[1.08] font-normal tracking-[-0.025em] text-black">
              {MANIFESTO_LINES.map((line, i) => (
                <span key={i} className={cn('block', line.indent && 'pl-[1.1em]')}>
                  {line.text}
                </span>
              ))}
            </h1>
          </div>
        </section>

        {/* Boards 1..N: Live interactive exhibit boards */}
        {CRAFT_DEMOS.map((demo, i) => {
          const DemoComponent = demo.component
          return (
            <section
              key={demo.id}
              data-board-index={i + 1}
              className="flex w-[84vw] max-w-[1020px] shrink-0 snap-center flex-col"
            >
              <div className="mb-2 flex items-center justify-between text-[13px] text-[#6f6f6f]">
                <span>
                  {demo.title} · {String(i + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => onInspectDemo(demo)}
                  className="inline-flex items-center gap-1 text-[#171717] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline active:scale-[0.97]"
                >
                  <span>Inspect</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="relative h-[64vh] min-h-[430px] max-h-[620px] w-full overflow-hidden border border-[#e2e2e2] bg-white">
                <DemoComponent />
              </div>
            </section>
          )
        })}

        {/* Final board: Enter full Craft Grid */}
        <section
          data-board-index={totalBoards - 1}
          className="flex w-[84vw] max-w-[1020px] shrink-0 snap-center flex-col"
        >
          <div className="mb-2 flex items-center justify-between text-[13px] text-[#6f6f6f]">
            <span>Archive · {String(totalBoards - 1).padStart(2, '0')}</span>
            <span className="font-mono text-[11px]">{CRAFT_DEMOS.length} exhibits</span>
          </div>
          <div className="relative flex h-[64vh] min-h-[430px] max-h-[620px] w-full flex-col items-center justify-center overflow-hidden border border-[#e2e2e2] bg-white text-black">
            <span className="select-none text-[clamp(4.5rem,14vw,11rem)] leading-none font-normal tracking-[-0.04em]">
              CRAFT
            </span>
            <button
              type="button"
              onClick={onOpenCraft}
              className="group mt-7 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e2e2e2] bg-[#f5f5f5] px-5 py-2.5 text-[13px] font-medium text-[#171717] transition-[background-color,border-color,transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] [@media(hover:hover)]:hover:border-[#171717] [@media(hover:hover)]:hover:bg-[#ffff02] [@media(hover:hover)]:hover:shadow-[0_2px_10px_rgba(0,0,0,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
            >
              <span>View all {CRAFT_DEMOS.length} exhibits in grid</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:translate-x-1" />
            </button>
          </div>
        </section>
      </div>

      {/* Quiet exhibition footer */}
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-4 text-[12px] text-[#6f6f6f]">
        <span className="font-mono text-[11px]">
          {String(activeIndex + 1).padStart(2, '0')} / {String(totalBoards).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={onOpenCraft}
          className="text-[12px] font-medium text-[#171717] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline active:scale-[0.97]"
        >
          Jump to Craft Grid →
        </button>
      </div>
    </div>
  )
}
