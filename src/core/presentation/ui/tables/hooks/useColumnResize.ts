import { useCallback, useRef, useState } from 'react'

import type { Direction } from '../../../../infrastructure/i18n'

export interface UseColumnResizeOptions {
  initialWidths: number[]
  minWidth?: number
}

export interface UseColumnResizeResult {
  columnWidths: number[]
  startResize: (
    index: number,
    startPointerX: number,
    startWidth: number,
    direction: Direction,
  ) => void
  isDragging: boolean
  /** True for the tick right after a drag, so a click does not also sort. */
  dragJustEnded: React.RefObject<boolean>
}

/**
 * Pointer-driven column resizing. RTL-aware: in Arabic the drag axis is
 * mirrored so the handle still feels attached to the pointer.
 */
export function useColumnResize({
  initialWidths,
  minWidth = 64,
}: UseColumnResizeOptions): UseColumnResizeResult {
  const [columnWidths, setColumnWidths] = useState<number[]>(initialWidths)
  const [isDragging, setIsDragging] = useState(false)
  const dragJustEnded = useRef(false)

  const startResize = useCallback(
    (
      index: number,
      startPointerX: number,
      startWidth: number,
      direction: Direction,
    ) => {
      setIsDragging(true)
      dragJustEnded.current = false

      const handleMove = (event: MouseEvent) => {
        const delta =
          direction === 'rtl'
            ? startPointerX - event.clientX
            : event.clientX - startPointerX
        setColumnWidths((current) => {
          const next = current.length === initialWidths.length
            ? [...current]
            : [...initialWidths]
          next[index] = Math.max(minWidth, Math.round(startWidth + delta))
          return next
        })
      }

      const handleEnd = () => {
        document.removeEventListener('mousemove', handleMove)
        document.removeEventListener('mouseup', handleEnd)
        document.body.classList.remove('select-none', 'cursor-col-resize')
        setIsDragging(false)
        dragJustEnded.current = true
        window.setTimeout(() => {
          dragJustEnded.current = false
        }, 0)
      }

      document.addEventListener('mousemove', handleMove)
      document.addEventListener('mouseup', handleEnd)
      document.body.classList.add('select-none', 'cursor-col-resize')
    },
    [initialWidths, minWidth],
  )

  return { columnWidths, startResize, isDragging, dragJustEnded }
}
