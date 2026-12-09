import { Slot } from 'radix-ui'
import { cn } from '@/lib/utils'
import { badgeVariants } from './badge-variants'

export function Badge({
  className,
  variant = 'outline',
  size = 'default',
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot.Root : 'span'
  return <Comp data-slot="badge" data-variant={variant} className={cn(badgeVariants({ variant, size }), className)} {...props} />
}
