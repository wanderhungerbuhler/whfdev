'use client'

import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { type ReactNode, useEffect, useRef, useState } from 'react'

type Direction = 'up' | 'left' | 'right' | 'fade'

const offset: Record<Direction, { x?: number; y?: number }> = {
  up: { y: 24 },
  left: { x: -24 },
  right: { x: 24 },
  fade: {},
}

// 'static' is the server-rendered state: content is visible without waiting
// for JavaScript. Only elements still below the fold after hydration are
// hidden and then animated in when they reach the viewport.
type Phase = 'static' | 'hidden' | 'shown'

export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.6,
  direction = 'up',
  as = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  duration?: number
  direction?: Direction
  as?: 'div' | 'section' | 'article' | 'li' | 'span'
}) {
  const shouldReduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>('static')

  useEffect(() => {
    const el = ref.current
    if (!el || shouldReduce) return
    if (el.getBoundingClientRect().top < window.innerHeight) return

    setPhase('hidden')
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPhase('shown')
          io.disconnect()
        }
      },
      { threshold: 0, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [shouldReduce])

  if (shouldReduce) {
    const Tag = as as 'div'
    return <Tag className={className}>{children}</Tag>
  }

  const variants: Variants = {
    hidden: { opacity: 0, ...offset[direction] },
    visible: { opacity: 1, x: 0, y: 0 },
  }

  const MotionTag = motion[as] as typeof motion.div

  return (
    <MotionTag
      ref={ref}
      className={className}
      initial={false}
      animate={phase === 'hidden' ? 'hidden' : 'visible'}
      transition={
        phase === 'shown'
          ? { duration, delay, ease: [0.2, 0.7, 0.2, 1] }
          : { duration: 0 }
      }
      variants={variants}
    >
      {children}
    </MotionTag>
  )
}
