import { useRef, useState } from 'react'
import { motion } from 'motion/react'

const DETENTS = [0, 25, 50, 75, 100]

export default function TactileDialDemo() {
  const [value, setValue] = useState(50)
  const [dragging, setDragging] = useState(false)
  const knobRef = useRef<HTMLDivElement>(null)

  const angle = -135 + (value / 100) * 270

  const updateFromPointer = (clientX: number, clientY: number) => {
    const rect = knobRef.current?.getBoundingClientRect()
    if (!rect) return
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const deg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90
    let normalized = deg
    if (normalized > 180) normalized -= 360
    const clamped = Math.max(-135, Math.min(135, normalized))
    const rawPct = Math.round(((clamped + 135) / 270) * 100)
    // Gentle magnetic snap near detents
    const snapped = DETENTS.find((d) => Math.abs(d - rawPct) <= 3) ?? rawPct
    setValue(snapped)
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#f4f4f4] p-6">
      {/* Subtle studio material backdrop */}
      <img
        src="./assets/object-dial.jpg"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-18 mix-blend-multiply"
      />

      <div className="relative z-10 flex flex-col items-center">
        {/* Rotary dial */}
        <div
          ref={knobRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            setDragging(true)
            updateFromPointer(e.clientX, e.clientY)
          }}
          onPointerMove={(e) => {
            if (!dragging) return
            updateFromPointer(e.clientX, e.clientY)
          }}
          onPointerUp={() => setDragging(false)}
          className="relative flex h-36 w-36 cursor-grab touch-none items-center justify-center rounded-full select-none active:cursor-grabbing"
        >
          {/* Detent tick marks */}
          {Array.from({ length: 13 }).map((_, idx) => {
            const tickAngle = -135 + idx * 22.5
            const isMajor = idx % 3 === 0
            return (
              <span
                key={idx}
                style={{ transform: `rotate(${tickAngle}deg) translateY(-66px)` }}
                className={
                  isMajor
                    ? 'absolute h-2.5 w-[1.5px] rounded-full bg-[#171717]/65'
                    : 'absolute h-1.5 w-[1px] rounded-full bg-[#171717]/25'
                }
              />
            )
          })}

          {/* Brushed aluminum dial body */}
          <motion.div
            animate={{ rotate: angle }}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="relative flex h-24 w-24 items-center justify-center rounded-full border border-black/10 bg-gradient-to-b from-white to-[#e6e6e6] shadow-[0_8px_20px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.9)]"
          >
            {/* Indicator dot */}
            <span className="absolute top-3 h-2.5 w-2.5 rounded-full bg-[#ff4d00] shadow-[0_0_6px_rgba(255,77,0,0.5)]" />
            <div className="h-12 w-12 rounded-full border border-black/6 bg-[#f2f2f2]/80" />
          </motion.div>
        </div>

        {/* Detent quick pills */}
        <div className="mt-4 flex items-center gap-1 rounded-lg border border-[#e5e5e5] bg-white/90 p-1 backdrop-blur-sm">
          {DETENTS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setValue(d)}
              className={`rounded-md px-2 py-1 font-mono text-[11px] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] ${
                value === d
                  ? 'bg-[#171717] text-[#ffff02]'
                  : 'text-black/55 [@media(hover:hover)]:hover:bg-[#f3f3f3] [@media(hover:hover)]:hover:text-[#171717]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
