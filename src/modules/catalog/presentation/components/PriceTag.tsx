import { formatMoney } from '@core/domain/money'
import { useLanguage } from '@core/infrastructure/i18n'
import { cn } from '@core/presentation/utils/cn'

export function PriceTag({
  amount,
  className,
}: {
  amount: number
  className?: string
}) {
  const { language } = useLanguage()
  return (
    <span className={cn('font-display text-lg text-foreground', className)}>
      {formatMoney(amount, { language })}
    </span>
  )
}
