import type { ComponentType } from 'react'
import MagneticDockDemo from './magnetic-dock'
import SpatialVinylDemo from './spatial-vinyl'
import LoupeInspectorDemo from './loupe-inspector'
import ToolbarMorphDemo from './toolbar-morph'
import TactileDialDemo from './tactile-dial'

export type CraftCategory = 'all' | 'interaction' | 'motion' | 'visual'

export interface CraftDemo {
  id: string
  title: string
  date: string
  category: Exclude<CraftCategory, 'all'>
  /** Controls title/date contrast overlaid on top of the exhibit stage */
  surface: 'light' | 'dark'
  /** Height hint for the masonry gallery card */
  stageHeightClass: string
  summary: string
  packages: string[]
  component: ComponentType
}

/**
 * Single Source of Truth for all interactive exhibits.
 * Add a new folder under src/demos/<slug>/ and register one entry here.
 */
export const CRAFT_DEMOS: CraftDemo[] = [
  {
    id: 'spatial-vinyl',
    title: 'Spatial Vinyl Deck',
    date: 'December 2026',
    category: 'motion',
    surface: 'dark',
    stageHeightClass: 'h-[350px]',
    summary:
      'Cursor-driven 3D sleeve tilt paired with a spring-ejected spinning vinyl record and tactile scrub bar. Cover art generated with Gemini.',
    packages: ['motion', 'lucide-react'],
    component: SpatialVinylDemo,
  },
  {
    id: 'toolbar-morph',
    title: 'Toolbar Morph',
    date: 'December 2026',
    category: 'motion',
    surface: 'light',
    stageHeightClass: 'h-[290px]',
    summary:
      'Auto-measured container height morphing using react-use-measure and shared layoutId pill transitions with live spring sliders.',
    packages: ['motion', 'react-use-measure', 'sonner'],
    component: ToolbarMorphDemo,
  },
  {
    id: 'loupe-inspector',
    title: 'Optical Loupe',
    date: 'December 2026',
    category: 'visual',
    surface: 'light',
    stageHeightClass: 'h-[350px]',
    summary:
      'Precision circular magnifying lens with spring reveal, toggleable 2.2× / 3.2× magnification, and monospace coordinate telemetry.',
    packages: ['motion'],
    component: LoupeInspectorDemo,
  },
  {
    id: 'magnetic-dock',
    title: 'Magnetic Dock',
    date: 'December 2026',
    category: 'interaction',
    surface: 'light',
    stageHeightClass: 'h-[260px]',
    summary:
      'Gaussian mouse-proximity magnification using MotionValues and spring physics without React re-renders per frame.',
    packages: ['motion', 'lucide-react', 'sonner'],
    component: MagneticDockDemo,
  },
  {
    id: 'tactile-dial',
    title: 'Rotary Detent Dial',
    date: 'December 2026',
    category: 'interaction',
    surface: 'light',
    stageHeightClass: 'h-[320px]',
    summary:
      'Pointer-captured angular drag dial with subtle magnetic detent snapping at 0 / 25 / 50 / 75 / 100 and anodized studio backdrop.',
    packages: ['motion'],
    component: TactileDialDemo,
  },
]
