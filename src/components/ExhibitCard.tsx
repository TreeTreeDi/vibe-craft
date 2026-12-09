import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '../lib/cn'
import type { CraftDemo } from '../demos/registry'

interface ExhibitCardProps {
  demo: CraftDemo
  onInspect: (demo: CraftDemo) => void
}

/**
 * Concentric craft exhibit card:
 * - 1px #e8e8e8 hairline · 12px outer radius · 4px inset · 8px inner radius.
 * - Viewport-gated activation via IntersectionObserver so large galleries only mount visible demos.
 */
export function ExhibitCard({ demo, onInspect }: ExhibitCardProps) {
  const DemoComponent = demo.component
  const isDark = demo.surface === 'dark'
  const stageRef = useRef<HTMLDivElement>(null)
  const [activated, setActivated] = useState(false)

  useEffect(() => {
    if (activated) return
    const node = stageRef.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setActivated(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActivated(true)
          observer.disconnect()
        }
      },
      { rootMargin: '120px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [activated])

  return (
    <article className="mb-4 break-inside-avoid rounded-[12px] border border-[#e8e8e8] bg-white p-[4px] transition-colors duration-200 [@media(hover:hover)]:hover:border-[#d6d6d6]">
      {/* Live interactive stage (viewport-gated) */}
      <div
        ref={stageRef}
        className={cn(
          'relative w-full overflow-hidden rounded-[8px]',
          demo.stageHeightClass,
          isDark ? 'bg-[#0d0d0e]' : 'bg-[#f8f8f8]'
        )}
      >
        {/* Overlaid exhibit title & date (exact 13px compact chrome) */}
        <div
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-3.5 pt-2.5 text-[13px] leading-[2.15]',
            isDark ? 'text-[#ededed]' : 'text-[#171717]'
          )}
        >
          <span className="font-normal">{demo.title}</span>
          <span className={isDark ? 'text-white/59' : 'text-black/56'}>{demo.date}</span>
        </div>

        {activated ? (
          <DemoComponent />
        ) : (
          <div
            aria-hidden="true"
            className={cn(
              'h-full w-full',
              isDark ? 'bg-craft-dots-dark bg-[#0d0d0e]' : 'bg-craft-dots bg-[#f8f8f8]'
            )}
          />
        )}
      </div>

      {/* Tactile action strip */}
      <button
        type="button"
        onClick={() => onInspect(demo)}
        className="mt-[4px] flex h-[38px] w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#f3f3f3] text-[14px] font-medium text-[#171717] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] [@media(hover:hover)]:hover:bg-[#efefef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
      >
        <span>Open Playground</span>
        <ArrowUpRight className="h-3.5 w-3.5 text-black/50" />
      </button>
    </article>
  )
}
