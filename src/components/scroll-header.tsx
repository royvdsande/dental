'use client'
import {
  motion,
  type MotionStyle,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { useState, type ReactNode, type KeyboardEvent, type FocusEvent } from 'react'

export function ScrollHeader({
  children,
  close,
  simple,
}: {
  children: ReactNode
  close: () => void
  simple: boolean
}) {
  const { scrollY } = useScroll()
  const target = useTransform(scrollY, [0, 130], [0, 1])
  const spring = useSpring(target, { stiffness: 325, damping: 36, mass: 1, restDelta: 0.0005 })
  const reduced = useReducedMotion()
  const [compact, setCompact] = useState(false)
  useMotionValueEvent(reduced ? target : spring, 'change', (v) => setCompact(v > 0.84))
  function escape(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      close()
      event.currentTarget.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus()
    }
  }
  function blur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) close()
  }
  return (
    <div className="headerSpace">
      <motion.header
        className={'mast' + (simple ? ' simple' : '')}
        onKeyDown={escape}
        onBlur={blur}
        data-compact={compact}
        style={{ '--pull': reduced ? target : spring } as MotionStyle}
      >
        {children}
      </motion.header>
    </div>
  )
}
