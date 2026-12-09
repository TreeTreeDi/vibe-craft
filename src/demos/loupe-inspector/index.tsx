import { useRef, useState } from 'react'
import { motion } from 'motion/react'

export default function LoupeInspectorDemo() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState<2.2 | 3.2>(2.2)
  const [pos, setPos] = useState<{
    x: number
    y: number
    px: number
    py: number
    active: boolean
  }>({
    x: 52,
    y: 48,
    px: 165,
    py: 120,
    active: false,
  })

  const lensSize = 112

  const handleMove = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const relX = Math.max(0, Math.min(rect.width, clientX - rect.left))
    const relY = Math.max(0, Math.min(rect.height, clientY - rect.top))
    const xPct = (relX / rect.width) * 100
    const yPct = (relY / rect.height) * 100
    setPos({ x: xPct, y: yPct, px: relX, py: relY, active: true })
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#f6f6f6] px-5 pt-11 pb-4">
      <div
        ref={containerRef}
        onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
        onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
        onClick={() => setZoom((z) => (z === 2.2 ? 3.2 : 2.2))}
        className="relative aspect-[4/3] w-full max-w-[330px] cursor-crosshair overflow-hidden rounded-[8px] border border-[#e5e5e5] bg-white select-none"
      >
        <img
          src="./assets/loupe-architecture.jpg"
          alt="Modernist Pavilion Architectural Macro"
          decoding="async"
          className="h-full w-full object-cover"
          draggable={false}
        />

        {/* GPU-composited magnifying optical lens (translate3d + >=0.9 scale) */}
        <motion.div
          animate={{
            opacity: pos.active ? 1 : 0,
            scale: pos.active ? 1 : 0.9,
          }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          style={{
            width: lensSize,
            height: lensSize,
            x: pos.px - lensSize / 2,
            y: pos.py - lensSize / 2,
            backgroundImage: 'url(./assets/loupe-architecture.jpg)',
            backgroundRepeat: 'no-repeat',
            backgroundSize: `${zoom * 100}%`,
            backgroundPosition: `${pos.x}% ${pos.y}%`,
          }}
          className="pointer-events-none absolute top-0 left-0 rounded-full border border-white/80 shadow-[0_12px_32px_rgba(0,0,0,0.28),inset_0_0_0_1px_rgba(0,0,0,0.18)]"
        >
          <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/40" />
          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ffff02] bg-[#ffff02]/30" />
        </motion.div>

        {/* Corner telemetry pill */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-md bg-black/72 px-2 py-1 font-mono text-[10px] text-white backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ffff02]" />
          <span>{zoom.toFixed(1)}×</span>
          <span className="text-white/60">
            X:{Math.round(pos.x).toString().padStart(2, '0')} Y:
            {Math.round(pos.y).toString().padStart(2, '0')}
          </span>
        </div>
      </div>

      <p className="mt-3 font-mono text-[11px] text-black/45">
        Hover to inspect · click to toggle {zoom === 2.2 ? '3.2×' : '2.2×'}
      </p>
    </div>
  )
}
