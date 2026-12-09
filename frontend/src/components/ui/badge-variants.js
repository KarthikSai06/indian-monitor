import { cva } from 'class-variance-authority'

export const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        outline: 'border border-border font-normal text-muted-foreground [a&]:hover:bg-muted [a&]:hover:text-foreground',
        solid: 'bg-foreground text-background',
        new: 'bg-kind-new/13 text-kind-new',
        improved: 'bg-kind-improved/13 text-kind-improved',
        fixed: 'bg-kind-fixed/13 text-kind-fixed',
        removed: 'bg-kind-removed/13 text-kind-removed',
      },
      size: {
        sm: 'h-4 px-1.5 text-micro leading-none',
        default: 'h-5 px-2 text-micro',
        lg: 'h-6 px-2.5 text-micro',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'default',
    },
  },
)
