import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import type { CraftDemo } from '../demos/registry'

interface PlaygroundModalProps {
  demo: CraftDemo | null
  onClose: () => void
}

export function PlaygroundModal({ demo, onClose }: PlaygroundModalProps) {
  useEffect(() => {
    if (!demo) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [demo, onClose])

  const DemoComponent = demo?.component

  return (
    <AnimatePresence>
      {demo && DemoComponent && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: { type: 'spring', stiffness: 420, damping: 32 },
            }}
            exit={{
              opacity: 0,
              scale: 0.97,
              y: 4,
              transition: { duration: 0.14, ease: [0.23, 1, 0.32, 1] },
            }}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[760px] flex-col overflow-hidden rounded-[14px] border border-[#e8e8e8] bg-white p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.16)]"
          >
            {/* Header strip */}
            <div className="flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-2.5 text-[13px]">
                <span className="font-medium text-[#171717]">{demo.title}</span>
                <span className="text-black/45">{demo.date}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close playground"
                className="rounded-md p-1.5 text-black/55 transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] [@media(hover:hover)]:hover:bg-[#f3f3f3] [@media(hover:hover)]:hover:text-[#171717]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Expanded interactive stage */}
            <div className="h-[440px] w-full overflow-hidden rounded-[8px] border border-[#e8e8e8]">
              <DemoComponent />
            </div>

            {/* Concise craft notes */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-3 text-[12px]">
              <p className="max-w-[500px] leading-relaxed text-black/60">{demo.summary}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {demo.packages.map((pkg) => (
                  <span
                    key={pkg}
                    className="rounded-md border border-[#e8e8e8] bg-[#f8f8f8] px-2 py-0.5 font-mono text-[11px] text-[#171717]"
                  >
                    {pkg}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
