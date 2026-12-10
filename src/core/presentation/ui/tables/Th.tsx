import type { ThHTMLAttributes } from 'react'

import { cn } from '../../utils/cn'
import { ALIGN_CLASSES } from './Tc'
import type { CellAlign } from './Tc'

export interface ThProps
  extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: CellAlign
  width?: number
  /** Renders the drag handle that starts a column resize. */
  onResizeStart?: (event: React.MouseEvent<HTMLDivElement>) => void
}

/** A header cell of the shared data table, with an optional resize handle. */
export function Th({
  align = 'start',
  width,
  onResizeStart,
  className,
  children,
  ...rest
}: ThProps) {
  return (
    <th
      scope="col"
      style={width ? { width, minWidth: width } : undefined}
      className={cn(
        'relative select-none whitespace-nowrap border-b border-border bg-surface-muted/80 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground',
        ALIGN_CLASSES[align],
        className,
      )}
      {...rest}
    >
      <div className="flex items-center justify-between gap-2">{children}</div>
      {onResizeStart ? (
        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={onResizeStart}
          className="absolute inset-y-0 end-0 z-20 w-1.5 cursor-col-resize bg-transparent transition-colors hover:bg-primary/30"
        >
          <span className="absolute inset-y-1/4 end-0 w-px bg-border" />
        </div>
      ) : null}
    </th>
  )
}
