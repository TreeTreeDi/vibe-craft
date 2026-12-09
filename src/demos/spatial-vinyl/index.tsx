import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { Pause, Play, RotateCcw } from 'lucide-react'

export default function SpatialVinylDemo() {
  const [playing, setPlaying] = useState(true)
  const [progress, setProgress] = useState(34)
  const shouldReduceMotion = useReducedMotion()

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(useTransform(y, [-80, 80], [9, -9]), {
    stiffness: 240,
    damping: 22,
  })
  const rotateY = useSpring(useTransform(x, [-80, 80], [-9, 9]), {
    stiffness: 240,
    damping: 22,
  })

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : +(p + 0.4).toFixed(1)))
    }, 120)
    return () => window.clearInterval(timer)
  }, [playing])

  return (
    <div className="bg-craft-dots-dark flex h-full w-full flex-col items-center justify-center bg-[#0d0d0e] px-6 py-10 text-[#ededed]">
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          x.set(e.clientX - rect.left - rect.width / 2)
          y.set(e.clientY - rect.top - rect.height / 2)
        }}
        onMouseLeave={() => {
          x.set(0)
          y.set(0)
        }}
        className="relative flex items-center justify-center"
        style={{ perspective: 900 }}
      >
        {/* Sliding vinyl record */}
        <motion.div
          animate={{
            x: playing ? 56 : 16,
            rotate: playing && !shouldReduceMotion ? 360 : 0,
          }}
          transition={{
            x: { type: 'spring', stiffness: 220, damping: 24 },
            rotate:
              playing && !shouldReduceMotion
                ? { repeat: Infinity, duration: 7.5, ease: 'linear' }
                : { duration: 0.25, ease: [0.23, 1, 0.32, 1] },
          }}
          className="absolute right-0 h-[146px] w-[146px] rounded-full border border-white/10 bg-[#141416] shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
          style={{
            backgroundImage:
              'repeating-radial-gradient(circle at center, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 5px)',
          }}
        >
          <div className="absolute inset-0 m-auto h-11 w-11 rounded-full border border-white/20 bg-[#ffff02] flex items-center justify-center">
            <div className="h-2.5 w-2.5 rounded-full bg-[#0d0d0e]" />
          </div>
        </motion.div>

        {/* Sleeve with 3D tilt */}
        <motion.div
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          onClick={() => setPlaying((p) => !p)}
          className="relative z-10 h-[164px] w-[164px] cursor-pointer overflow-hidden rounded-[10px] border border-white/15 bg-[#18181b] shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
        >
          <img
            src="./assets/vinyl-cover.jpg"
            alt="Ambient Prism Vinyl Cover"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/15" />
        </motion.div>
      </div>

      {/* Tactile playback bar */}
      <div className="mt-7 flex w-full max-w-[260px] flex-col gap-2.5">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-[#ededed]">Prism Study 01</span>
          <span className="font-mono text-[11px] text-white/50">
            {playing ? '33 RPM' : 'PAUSED'}
          </span>
        </div>

        <button
          type="button"
          aria-label="Seek track"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
            setProgress(+pct.toFixed(1))
          }}
          className="group relative h-2 w-full cursor-pointer overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full w-full origin-left rounded-full bg-[#ffff02] transition-transform duration-100 ease-linear"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </button>

        <div className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/8 px-3 py-1.5 text-[12px] font-medium text-[#ededed] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] [@media(hover:hover)]:hover:bg-white/14"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => setProgress(0)}
            aria-label="Reset track"
            className="rounded-lg border border-white/10 p-1.5 text-white/60 transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] [@media(hover:hover)]:hover:bg-white/10 [@media(hover:hover)]:hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
