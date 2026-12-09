import { forwardRef } from 'react'
import { GlassButton } from '../liquid-glass/glass-button'
import { GlassInput } from '../liquid-glass/glass-input'
import { cn } from '@/lib/utils'

const surfaceKeys = new Set([
  'background',
  'backgroundColor',
  'backgroundImage',
  'border',
  'borderColor',
  'boxShadow',
  'backdropFilter',
  'WebkitBackdropFilter',
  'transition',
])

function layoutStyle(style = {}) {
  return Object.fromEntries(Object.entries(style).filter(([key]) => !surfaceKeys.has(key)))
}

export const AppButton = forwardRef(function AppButton(
  { className = '', style, variant, size = 'md', title, children, ...props },
  ref,
) {
  const primary = variant === 'primary' || className.includes('btn-primary')
  const square = style?.width && style.width === style.height
  const cleanClass = className.replace(/\bbtn-primary\b/g, '')
  const layout = layoutStyle(style)
  delete layout.borderRadius
  delete layout.padding
  delete layout.paddingTop
  delete layout.paddingBottom
  if (primary) delete layout.color

  return (
    <GlassButton
      ref={ref}
      size={size}
      title={title}
      aria-label={props['aria-label'] || title}
      material={primary ? 'tinted' : 'clear'}
      className={cn(
        'bm-button',
        primary && 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900',
        square && 'w-10 !px-0',
        cleanClass,
      )}
      style={layout}
      {...props}
    >
      {children}
    </GlassButton>
  )
})

export function MotionButton({ initial, animate, exit, transition, whileHover, whileTap, ...props }) {
  void initial
  void animate
  void exit
  void transition
  void whileHover
  void whileTap
  return <AppButton {...props} />
}

/**
 * Plain surface card per Liquid Glass rules: layout containers stay plain neutral
 * surfaces (`bg-surface`, `border-border`) rather than forcing WebGL glass over flat panels.
 */
export const AppCard = forwardRef(function AppCard({ className = '', style, ...props }, ref) {
  const cleanClass = className.replace(/\bcard(?:-static)?\b/g, '')
  return (
    <div
      ref={ref}
      className={cn('bm-glass-card rounded-2xl border border-border bg-surface text-foreground', cleanClass)}
      style={layoutStyle(style)}
      {...props}
    />
  )
})

export function MotionCard({ className = '', style, initial, animate, exit, transition, ...props }) {
  const cleanClass = className.replace(/\bcard(?:-static)?\b/g, '')
  return (
    <motion.div
      initial={initial}
      animate={animate}
      exit={exit}
      transition={transition}
      className={cn('bm-glass-card rounded-2xl border border-border bg-surface text-foreground', cleanClass)}
      style={layoutStyle(style)}
      {...props}
    />
  )
}

export const AppInput = forwardRef(function AppInput({ style, className = '', placeholder, clearable = false, ...props }, ref) {
  const layout = {}
  for (const key of ['width', 'maxWidth', 'minWidth', 'flex', 'flexGrow', 'margin', 'marginTop', 'marginBottom']) {
    if (style?.[key] !== undefined) layout[key] = style[key]
  }
  return (
    <div className="bm-input-layout" style={layout}>
      <GlassInput
        ref={ref}
        className={`w-full ${className}`}
        placeholder={placeholder}
        aria-label={props['aria-label'] || placeholder}
        clearable={clearable}
        {...props}
      />
    </div>
  )
})

export function MotionInput(props) {
  return <AppInput {...props} />
}
