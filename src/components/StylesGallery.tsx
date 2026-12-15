import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, Sparkles, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '../lib/cn'
import type { DesignStyleItem } from '../styles/catalog'

interface StylesGalleryProps {
  styles: DesignStyleItem[]
}

function copyText(text: string, label: string) {
  void navigator.clipboard?.writeText(text)
  toast.success(`已复制 ${label}`)
}

/**
 * Concentric Style Specimen Gallery (validated from prototype/styles-gallery Variant A):
 * - 12px outer radius · 4px inset · 8px inner stage matching ExhibitCard.
 * - Interactive Pantone swatch strip + concise style intro + recipe modal with multi-specimen switcher.
 */
export function StylesGallery({ styles }: StylesGalleryProps) {
  const [inspecting, setInspecting] = useState<DesignStyleItem | null>(null)
  const [specimenIdx, setSpecimenIdx] = useState(0)

  useEffect(() => {
    setSpecimenIdx(0)
  }, [inspecting?.id])

  useEffect(() => {
    if (!inspecting) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspecting(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [inspecting])

  const activeSpecimen = inspecting?.specimens[specimenIdx] ?? inspecting?.specimens[0]

  return (
    <>
      <main className="mx-auto max-w-[1440px] px-4 pb-20 pt-2 sm:px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {styles.map((style) => (
            <article
              key={style.id}
              className="group flex flex-col rounded-[12px] border border-[#e8e8e8] bg-white p-[4px] transition-colors duration-200 [@media(hover:hover)]:hover:border-[#d2d2d2]"
            >
              {/* 16:10 Specimen Stage */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[#f6f6f6]">
                <img
                  src={style.specimens[0]?.src}
                  alt={style.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:scale-[1.02]"
                />
                {style.specimens.length > 1 && (
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-black/55 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-xs">
                    {style.specimens.length} specimens
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    copyText(style.promptRecipe, `${style.name} Prompt`)
                  }}
                  className="absolute right-2.5 top-2.5 flex cursor-pointer items-center gap-1 rounded-[6px] bg-white/92 px-2 py-1 text-[11px] font-medium text-[#171717] opacity-0 shadow-xs backdrop-blur-xs transition-opacity duration-150 group-hover:opacity-100 [@media(hover:hover)]:hover:bg-white"
                >
                  <Copy className="h-3 w-3" />
                  Prompt
                </button>
              </div>

              {/* Pantone Swatch Strip */}
              <div className="mt-[4px] flex h-[10px] w-full overflow-hidden rounded-[4px] border border-black/5">
                {style.palette.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={`${swatch.role} ${swatch.hex}（点击复制）`}
                    onClick={() => copyText(swatch.hex, `${swatch.role} ${swatch.hex}`)}
                    style={{ backgroundColor: swatch.hex }}
                    className="h-full flex-1 cursor-pointer transition-opacity [@media(hover:hover)]:hover:opacity-80"
                  />
                ))}
              </div>

              {/* Style Title + Intro */}
              <div className="flex flex-1 flex-col px-2.5 pb-2 pt-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[14px] font-medium text-[#171717]">{style.name}</h3>
                  <button
                    type="button"
                    onClick={() => copyText(style.id, `代号 ${style.id}`)}
                    title="点击复制 Agent 风格代号"
                    className="cursor-pointer font-mono text-[11px] text-black/45 transition-colors [@media(hover:hover)]:hover:text-[#171717]"
                  >
                    {style.id}
                  </button>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-[1.6] text-black/62">{style.intro}</p>
                <div className="mt-2.5 text-[11px] text-black/45">{style.bestFor}</div>
              </div>

              {/* Tactile Action Strip */}
              <button
                type="button"
                onClick={() => setInspecting(style)}
                className="mt-1 flex h-[36px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#f3f3f3] text-[13px] font-medium text-[#171717] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] [@media(hover:hover)]:hover:bg-[#ebebeb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
              >
                <span>Inspect Recipe</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-black/50" />
              </button>
            </article>
          ))}
        </div>
      </main>

      <footer className="mx-auto flex max-w-[1440px] items-center justify-between border-t border-[#e8e8e8] px-6 py-5 text-[12px] text-black/50">
        <span>
          Vibe Craft · Style Specimen &amp; Agent Dictionary ·{' '}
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
          {styles.length} styles · public/styles/catalog.json
        </span>
      </footer>

      {/* Style Recipe Modal */}
      <AnimatePresence>
        {inspecting && activeSpecimen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setInspecting(null)}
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
              className="flex max-h-[90vh] w-full max-w-[820px] flex-col overflow-y-auto rounded-[14px] border border-[#e8e8e8] bg-white p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.16)]"
            >
              <div className="flex items-center justify-between px-3 py-2">
                <div className="flex items-center gap-2.5 text-[13px]">
                  <span className="font-medium text-[#171717]">{inspecting.name}</span>
                  <span className="font-mono text-[11px] text-black/45">{inspecting.id}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setInspecting(null)}
                  aria-label="Close style recipe"
                  className="cursor-pointer rounded-md p-1.5 text-black/55 transition-[background-color,color,transform] duration-150 active:scale-[0.95] [@media(hover:hover)]:hover:bg-[#f3f3f3] [@media(hover:hover)]:hover:text-[#171717]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-[#e8e8e8] bg-[#f7f7f7]">
                <img
                  src={activeSpecimen.src}
                  alt={activeSpecimen.label}
                  className="h-full w-full object-cover"
                />
              </div>

              {inspecting.specimens.length > 1 && (
                <div className="mt-2 flex items-center gap-1.5 px-1">
                  {inspecting.specimens.map((sp, i) => (
                    <button
                      key={sp.label}
                      type="button"
                      onClick={() => setSpecimenIdx(i)}
                      className={cn(
                        'cursor-pointer rounded-[6px] border px-2.5 py-1 text-[11px] font-medium transition-colors',
                        i === specimenIdx
                          ? 'border-[#171717] bg-[#171717] text-white'
                          : 'border-[#e8e8e8] bg-[#f8f8f8] text-black/65 [@media(hover:hover)]:hover:border-[#cfcfcf]'
                      )}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-4 px-3 py-3.5 text-[12.5px]">
                <p className="leading-relaxed text-black/75">{inspecting.intro}</p>

                <div className="flex flex-wrap gap-2">
                  {inspecting.palette.map((s) => (
                    <button
                      key={s.hex}
                      type="button"
                      onClick={() => copyText(s.hex, `${s.role} ${s.hex}`)}
                      className="flex cursor-pointer items-center gap-2 rounded-[7px] border border-[#e8e8e8] bg-[#fafafa] px-2.5 py-1.5 text-[11px] transition-colors [@media(hover:hover)]:hover:border-[#cfcfcf]"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-[4px] border border-black/10"
                        style={{ backgroundColor: s.hex }}
                      />
                      <span className="font-medium text-[#171717]">{s.role}</span>
                      <span className="font-mono text-black/45">{s.hex}</span>
                    </button>
                  ))}
                </div>

                <ul className="space-y-1 text-black/65">
                  {inspecting.principles.map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-black/45" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => copyText(inspecting.promptRecipe, 'Prompt 配方')}
                    className="flex cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#171717] px-3 py-1.5 text-[12px] font-medium text-white [@media(hover:hover)]:hover:bg-black/85"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Prompt Recipe
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(`@vibe-craft/styles#${inspecting.id}`, 'Agent 风格引用')
                    }
                    className="flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#e0e0e0] bg-[#f8f8f8] px-3 py-1.5 font-mono text-[11.5px] text-[#171717] [@media(hover:hover)]:hover:bg-[#efefef]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-black/55" />
                    @vibe-craft/styles#{inspecting.id}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
