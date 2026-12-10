import type { TableHTMLAttributes } from 'react'

import { cn } from '../../utils/cn'

/** The table element of the shared data table. */
export function Tb({
  className,
  children,
  ...rest
}: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <table
      className={cn('w-full border-collapse text-sm', className)}
      {...rest}
    >
      {children}
    </table>
  )
}
