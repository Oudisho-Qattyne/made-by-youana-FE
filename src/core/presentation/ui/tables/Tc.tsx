import type { TdHTMLAttributes } from 'react'

import { cn } from '../../utils/cn'

export type CellAlign = 'start' | 'center' | 'end'

export const ALIGN_CLASSES: Record<CellAlign, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
}

export interface TcProps
  extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: CellAlign
}

/** A body cell of the shared data table. */
export function Tc({
  align = 'start',
  className,
  children,
  ...rest
}: TcProps) {
  return (
    <td
      className={cn(
        'border-b border-border/70 px-4 py-3 align-middle text-foreground',
        ALIGN_CLASSES[align],
        className,
      )}
      {...rest}
    >
      {children}
    </td>
  )
}
