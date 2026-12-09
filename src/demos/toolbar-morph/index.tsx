import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import useMeasure from 'react-use-measure'
import { Check, Copy, SlidersHorizontal, Sparkles, Terminal } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '../../lib/cn'

type TabId = 'prompt' | 'spring' | 'export'

const TABS: { id: TabId; label: string; icon: typeof Sparkles }[] = [
  { id: 'prompt', label: 'Vibe', icon: Sparkles },
  { id: 'spring', label: 'Spring', icon: SlidersHorizontal },
  { id: 'export', label: 'Code', icon: Terminal },
]

export default function ToolbarMorphDemo() {
  const [active, setActive] = useState<TabId | null>('spring')
  const [stiffness, setStiffness] = useState(380)
  const [damping, setDamping] = useState(28)
  const [copied, setCopied] = useState(false)
  const [ref, bounds] = useMeasure()

  const snippet = `transition={{ type: "spring", stiffness: ${stiffness}, damping: ${damping} }}`

  const handleCopy = () => {
    navigator.clipboard?.writeText(snippet).catch(() => {})
    setCopied(true)
    toast('Copied spring preset')
    window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <div className="bg-craft-dots flex h-full w-full flex-col items-center justify-center p-6">
      <motion.div
        animate={{ height: bounds.height > 0 ? bounds.height : 'auto' }}
        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        className="w-full max-w-[310px] overflow-hidden rounded-[12px] border border-[#e5e5e5] bg-white shadow-[0_6px_24px_rgba(0,0,0,0.06)]"
      >
        <div ref={ref} className="p-2">
          {/* Expandable panel */}
          <AnimatePresence mode="wait" initial={false}>
            {active && (
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 4, filter: 'blur(2px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -3, filter: 'blur(2px)' }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                className="mb-2 rounded-[8px] border border-[#ececec] bg-[#fafafa] p-3 text-[12px]"
              >
                {active === 'prompt' && (
                  <div className="space-y-1.5">
                    <div className="font-medium text-[#171717]">Morphing Surface</div>
                    <p className="leading-relaxed text-black/56">
                      Measured via{' '}
                      <code className="font-mono text-[11px] text-[#171717]">
                        react-use-measure
                      </code>{' '}
                      so height animates smoothly without layout jumps.
                    </p>
                  </div>
                )}

                {active === 'spring' && (
                  <div className="space-y-2.5">
                    <label className="flex items-center justify-between gap-3">
                      <span className="text-black/60">Stiffness</span>
                      <input
                        type="range"
                        min={160}
                        max={600}
                        value={stiffness}
                        onChange={(e) => setStiffness(Number(e.target.value))}
                        className="w-28 accent-[#171717]"
                      />
                      <span className="w-8 text-right font-mono text-[11px]">{stiffness}</span>
                    </label>
                    <label className="flex items-center justify-between gap-3">
                      <span className="text-black/60">Damping</span>
                      <input
                        type="range"
                        min={12}
                        max={48}
                        value={damping}
                        onChange={(e) => setDamping(Number(e.target.value))}
                        className="w-28 accent-[#171717]"
                      />
                      <span className="w-8 text-right font-mono text-[11px]">{damping}</span>
                    </label>
                  </div>
                )}

                {active === 'export' && (
                  <div className="flex items-center justify-between gap-2">
                    <code className="truncate font-mono text-[11px] text-[#171717]">{snippet}</code>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="shrink-0 rounded-md border border-[#e5e5e5] bg-white p-1.5 text-[#171717] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] [@media(hover:hover)]:hover:bg-[#f3f3f3]"
                      aria-label="Copy spring config"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact pill bar */}
          <div className="flex items-center gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isSelected = active === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActive(isSelected ? null : tab.id)}
                  className={cn(
                    'relative flex flex-1 items-center justify-center gap-1.5 rounded-[8px] px-2.5 py-2 text-[12px] font-medium transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]',
                    isSelected
                      ? 'text-[#171717]'
                      : 'text-black/55 [@media(hover:hover)]:hover:text-[#171717]'
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="toolbar-morph-pill"
                      transition={{ type: 'spring', stiffness, damping }}
                      className="absolute inset-0 rounded-[8px] bg-[#f3f3f3]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
