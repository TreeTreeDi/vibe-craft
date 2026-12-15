import { AnimatePresence, motion } from 'motion/react'
import { cn } from '../lib/cn'
import type { CraftCategory } from '../demos/registry'
import type { StyleCategory } from '../styles/catalog'

export type AppView = 'reel' | 'craft' | 'styles'

const VIEW_ITEMS: { id: AppView; label: string }[] = [
  { id: 'reel', label: 'Reel' },
  { id: 'craft', label: 'Craft' },
  { id: 'styles', label: 'Styles' },
]

const CATEGORY_ITEMS: { id: CraftCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'interaction', label: 'Interaction' },
  { id: 'motion', label: 'Motion' },
  { id: 'visual', label: 'Visual' },
]

const STYLE_CATEGORY_ITEMS: { id: StyleCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'technical', label: 'Technical' },
  { id: '3d', label: '3D' },
]

const CALM_EASE = [0.22, 1, 0.36, 1] as const

interface CraftNavProps {
  view: AppView
  onViewChange: (view: AppView) => void
  activeCategory: CraftCategory
  onCategoryChange: (category: CraftCategory) => void
  counts: Record<CraftCategory, number>
  activeStyleCategory: StyleCategory
  onStyleCategoryChange: (category: StyleCategory) => void
  styleCounts: Record<StyleCategory, number>
  reelIndex: number
  reelTotal: number
  onSelectReelBoard: (index: number) => void
}

/**
 * Centered top geometric navigation bar:
 * - Primary Reel || Craft stays permanently anchored in center.
 * - #ffff02 active highlight glides across the divider with an unhurried spring.
 * - Secondary 34px slot has invariant height so Reel ticks and Craft categories
 *   crossfade smoothly in place with zero vertical layout shift (CLS = 0).
 */
export function CraftNav({
  view,
  onViewChange,
  activeCategory,
  onCategoryChange,
  counts,
  activeStyleCategory,
  onStyleCategoryChange,
  styleCounts,
  reelIndex,
  reelTotal,
  onSelectReelBoard,
}: CraftNavProps) {
  return (
    <header className="relative z-20 flex flex-col items-center pt-6 pb-3">
      {/* Subtle cross-link back to personal blog */}
      <a
        href="https://knowmyname.vercel.app"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute right-4 top-6 hidden items-center gap-1 text-[11px] font-medium text-[#171717]/50 transition-colors duration-200 hover:text-[#171717] sm:inline-flex sm:right-6"
      >
        <span>Blog</span>
        <span aria-hidden="true">↗</span>
      </a>

      {/* Primary view switcher — anchored center */}
      <nav aria-label="Primary view" className="flex items-center gap-2">
        {VIEW_ITEMS.map((item, idx) => {
          const isActive = view === item.id
          return (
            <div key={item.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onViewChange(item.id)}
                aria-pressed={isActive}
                className={cn(
                  'relative flex h-[22px] cursor-pointer items-center justify-center rounded-[3px] border px-2.5 text-[11px] font-medium transition-[border-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]',
                  isActive
                    ? 'border-transparent text-[#171717]'
                    : 'border-[#8f8f8f]/65 text-[#171717]/70 [@media(hover:hover)]:hover:border-[#171717] [@media(hover:hover)]:hover:text-[#171717]'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="primary-view-pill"
                    transition={{ type: 'spring', duration: 0.42, bounce: 0.06 }}
                    className="absolute inset-0 rounded-[2px] border border-[#ffff02] bg-[#ffff02]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>

              {idx < VIEW_ITEMS.length - 1 && (
                <div className="flex items-center gap-[5px]" aria-hidden="true">
                  <span className="h-[14px] w-[1px] bg-[#8f8f8f]/55" />
                  <span className="h-[14px] w-[1px] bg-[#8f8f8f]/35" />
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Fixed-height secondary slot — zero vertical jump between Reel ticks and Craft filters */}
      <div className="relative mt-3 h-[34px] w-full">
        <AnimatePresence initial={false}>
          {view === 'reel' ? (
            <motion.div
              key="reel-ticks"
              role="tablist"
              aria-label="Exhibition boards"
              initial={{ opacity: 0, y: 3, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -3, scale: 0.98 }}
              transition={{ duration: 0.26, ease: CALM_EASE }}
              className="absolute inset-0 flex items-center justify-center gap-[7px]"
            >
              {Array.from({ length: reelTotal }).map((_, idx) => {
                const isCurrent = idx === reelIndex
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Board ${idx + 1}`}
                    onClick={() => onSelectReelBoard(idx)}
                    className="group flex h-5 cursor-pointer items-center justify-center px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
                  >
                    <span
                      className={cn(
                        'block transition-[width,background-color,border-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isCurrent
                          ? 'h-[12px] w-[24px] border border-[#171717] bg-transparent'
                          : 'h-[12px] w-[1px] bg-[#8f8f8f] [@media(hover:hover)]:group-hover:bg-[#171717]'
                      )}
                    />
                  </button>
                )
              })}
            </motion.div>
          ) : view === 'craft' ? (
            <motion.nav
              key="craft-categories"
              aria-label="Craft category filter"
              initial={{ opacity: 0, y: 3, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -3, scale: 0.98 }}
              transition={{ duration: 0.26, ease: CALM_EASE }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="flex items-center gap-1 rounded-[8px] border border-[#e8e8e8] bg-white/90 p-1">
                {CATEGORY_ITEMS.map((item) => {
                  const isSelected = activeCategory === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onCategoryChange(item.id)}
                      title={`${item.label} (${counts[item.id]})`}
                      aria-pressed={isSelected}
                      className={cn(
                        'relative flex h-[24px] cursor-pointer items-center justify-center rounded-[5px] px-2.5 text-[11px] font-medium transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]',
                        isSelected
                          ? 'text-[#ededed]'
                          : 'text-[#171717]/60 [@media(hover:hover)]:hover:text-[#171717]'
                      )}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="craft-category-pill"
                          transition={{ type: 'spring', duration: 0.36, bounce: 0.06 }}
                          className="absolute inset-0 rounded-[5px] bg-[#171717]"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </motion.nav>
          ) : (
            <motion.nav
              key="style-categories"
              aria-label="Style category filter"
              initial={{ opacity: 0, y: 3, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -3, scale: 0.98 }}
              transition={{ duration: 0.26, ease: CALM_EASE }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="flex items-center gap-1 rounded-[8px] border border-[#e8e8e8] bg-white/90 p-1">
                {STYLE_CATEGORY_ITEMS.map((item) => {
                  const isSelected = activeStyleCategory === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onStyleCategoryChange(item.id)}
                      title={`${item.label} (${styleCounts[item.id]})`}
                      aria-pressed={isSelected}
                      className={cn(
                        'relative flex h-[24px] cursor-pointer items-center justify-center rounded-[5px] px-2.5 text-[11px] font-medium transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]',
                        isSelected
                          ? 'text-[#ededed]'
                          : 'text-[#171717]/60 [@media(hover:hover)]:hover:text-[#171717]'
                      )}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="style-category-pill"
                          transition={{ type: 'spring', duration: 0.36, bounce: 0.06 }}
                          className="absolute inset-0 rounded-[5px] bg-[#171717]"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
