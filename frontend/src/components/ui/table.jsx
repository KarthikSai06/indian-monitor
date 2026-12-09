import { cn } from '@/lib/utils'

export function Table({ className, containerClassName, ...props }) {
  return (
    <div data-slot="table-container" className={cn('relative w-full overflow-x-auto rounded-xl border border-border', containerClassName)}>
      <table data-slot="table" className={cn('w-full caption-bottom text-left text-ui', className)} {...props} />
    </div>
  )
}

export function TableHeader({ className, ...props }) {
  return <thead data-slot="table-header" className={cn('bg-muted/60 text-caption text-muted-foreground [&_tr]:border-b [&_tr]:border-border', className)} {...props} />
}

export function TableBody({ className, ...props }) {
  return <tbody data-slot="table-body" className={cn('[&_tr:last-child]:border-0', className)} {...props} />
}

export function TableRow({ className, ...props }) {
  return <tr data-slot="table-row" className={cn('border-b border-border', className)} {...props} />
}

export function TableHead({ className, ...props }) {
  return <th data-slot="table-head" className={cn('px-4 py-2.5 text-left align-middle font-medium whitespace-nowrap', className)} {...props} />
}

export function TableCell({ className, ...props }) {
  return <td data-slot="table-cell" className={cn('px-4 py-3 align-top', className)} {...props} />
}
