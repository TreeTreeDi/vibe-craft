import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { Compass, Folder, Layers, Sparkles, Terminal, Sliders } from 'lucide-react'
import { toast } from 'sonner'

const DOCK_ITEMS = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'layers', label: 'Layers', icon: Layers },
  { id: 'vibe', label: 'Vibe', icon: Sparkles },
  { id: 'terminal', label: 'Terminal', icon: Terminal },
  { id: 'tuning', label: 'Spring', icon: Sliders },
  { id: 'archive', label: 'Archive', icon: Folder },
] as const

function DockIcon({
  mouseX,
  label,
  Icon,
}: {
  mouseX: MotionValue<number>
  label: string
  Icon: (typeof DOCK_ITEMS)[number]['icon']
}) {
  const ref = useRef<HTMLButtonElement>(null)

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 }
    return val - bounds.x - bounds.width / 2
  })

  const sizeSync = useTransform(distance, [-110, 0, 110], [40, 62, 40])
  const size = useSpring(sizeSync, { mass: 0.12, stiffness: 260, damping: 18 })

  return (
    <motion.button
      ref={ref}
      type="button"
      style={{ width: size, height: size }}
      whileTap={{ scale: 0.9, y: 2 }}
      onClick={() =>
        toast(`Launched ${label}`, { description: 'Spring mass 0.12 · stiffness 260' })
      }
      aria-label={label}
      className="group relative flex items-center justify-center rounded-xl border border-[#e5e5e5] bg-white text-[#171717] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:border-[#d4d4d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
    >
      <span className="pointer-events-none absolute -top-8 left-1/2 origin-bottom -translate-x-1/2 translate-y-1 scale-95 whitespace-nowrap rounded-md bg-[#171717] px-2 py-0.5 text-[11px] font-medium text-[#ededed] opacity-0 transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100">
        {label}
      </span>
      <Icon className="h-[44%] w-[44%] stroke-[1.75]" />
    </motion.button>
  )
}

export default function MagneticDockDemo() {
  const mouseX = useMotionValue(Infinity)

  return (
    <div className="bg-craft-dots flex h-full w-full flex-col items-center justify-center px-6 py-12">
      <div
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="flex h-[62px] items-end gap-2 rounded-2xl border border-[#e8e8e8] bg-white/90 px-2.5 pb-2.5 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
      >
        {DOCK_ITEMS.map((item) => (
          <DockIcon key={item.id} mouseX={mouseX} label={item.label} Icon={item.icon} />
        ))}
      </div>
      <p className="mt-5 font-mono text-[11px] text-black/45">
        Move cursor across dock · click to trigger spring
      </p>
    </div>
  )
}
