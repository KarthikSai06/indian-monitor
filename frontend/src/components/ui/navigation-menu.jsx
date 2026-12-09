import { HugeiconsIcon } from '@hugeicons/react'
import { ChevronDownIcon } from '@hugeicons/core-free-icons'
import { NavigationMenu as NavigationMenuPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'
import { navigationMenuTriggerStyle } from './nav-styles'

export function NavigationMenu({ className, children, viewport = true, ...props }) {
  return (
    <NavigationMenuPrimitive.Root data-slot="navigation-menu" data-viewport={viewport} className={cn('relative', className)} {...props}>
      {children}
      {viewport && <NavigationMenuViewport />}
    </NavigationMenuPrimitive.Root>
  )
}

export function NavigationMenuList({ className, ...props }) {
  return <NavigationMenuPrimitive.List data-slot="navigation-menu-list" className={cn('relative flex list-none items-center', className)} {...props} />
}

export function NavigationMenuItem(props) {
  return <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" {...props} />
}

export function NavigationMenuTrigger({ className, children, ...props }) {
  return (
    <NavigationMenuPrimitive.Trigger data-slot="navigation-menu-trigger" className={cn(navigationMenuTriggerStyle(), 'group', className)} {...props}>
      {children}
      <HugeiconsIcon icon={ChevronDownIcon} aria-hidden className="size-3 opacity-60 group-data-[state=open]:rotate-180 motion-safe:transition-transform motion-safe:duration-200" />
    </NavigationMenuPrimitive.Trigger>
  )
}

export function NavigationMenuContent({ className, ...props }) {
  return <NavigationMenuPrimitive.Content data-slot="navigation-menu-content" className={cn('absolute top-0 left-0 w-max', className)} {...props} />
}

export function NavigationMenuViewport({ className, ...props }) {
  return (
    <div className="absolute top-full left-1/2 z-50 -translate-x-1/2 pt-2.5">
      <NavigationMenuPrimitive.Viewport
        data-slot="navigation-menu-viewport"
        className={cn(
          'relative h-(--radix-navigation-menu-viewport-height) w-(--radix-navigation-menu-viewport-width) origin-top overflow-hidden rounded-[18px] border border-border bg-popover text-popover-foreground shadow-[0_16px_48px_-12px_rgba(0,0,0,0.25),0_2px_6px_rgba(0,0,0,0.05)]',
          className,
        )}
        {...props}
      />
    </div>
  )
}

export function NavigationMenuLink(props) {
  return <NavigationMenuPrimitive.Link data-slot="navigation-menu-link" {...props} />
}
