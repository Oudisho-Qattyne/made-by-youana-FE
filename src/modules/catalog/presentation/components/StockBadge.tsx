import { useLanguage } from '@core/infrastructure/i18n'
import { cn } from '@core/presentation/utils/cn'

export function StockBadge({
  stock,
  className,
}: {
  stock: number
  className?: string
}) {
  const { t } = useLanguage()
  const tone =
    stock <= 0
      ? 'border-danger/25 bg-danger-soft text-danger'
      : stock <= 3
        ? 'border-accent/30 bg-accent/10 text-accent'
        : 'border-success/25 bg-success/10 text-success'
  const label =
    stock <= 0
      ? t('catalog.stock.out')
      : stock <= 3
        ? t('catalog.stock.low', { count: stock })
        : t('catalog.stock.in')

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
        tone,
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}
