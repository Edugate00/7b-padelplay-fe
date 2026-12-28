import { Clock3, ReceiptText } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { useSalesTypes } from '@/hooks/use-sales-types'
import { formatClock, formatRelativeTime, formatRupiah } from '@/lib/format'
import type { HeldOrder } from '@/types/salesOrder'

interface PendingOrderCardProps {
  order: HeldOrder
  onSelect: (order: HeldOrder) => void
}

export function PendingOrderCard({ order, onSelect }: PendingOrderCardProps) {
  const { salesTypes } = useSalesTypes()
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const isDineIn =
    salesTypes.find((t) => t.salesType === order.salesType)?.salesGroup ===
    'DIN' || order.salesType === 'Dine In'
  const locationLabel =
    isDineIn && order.tableNumber
      ? `Table ${order.tableNumber}`
      : order.salesType

  return (
    <button
      type="button"
      onClick={() => onSelect(order)}
      className="group flex w-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-xs transition-all hover:border-input hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-foreground">
              {order.orderNumber}
            </span>
            <Badge
              variant="outline"
              className="border-primary/20 bg-primary/10 text-[10px] text-primary"
            >
              Held
            </Badge>
            {order.salesDocument ? (
              <Badge
                variant="secondary"
                className="text-[10px] font-mono tabular-nums"
              >
                SO {order.salesDocument}
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {locationLabel} · {order.destination}
          </p>
        </div>

        <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
          <Clock3 className="size-3" />
          {formatRelativeTime(order.heldAt)}
        </span>
      </div>

      <div className="flex items-end justify-between gap-3 border-t border-border/60 pt-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {order.customerName || 'Walk-in customer'}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
            <ReceiptText className="size-3" />
            {itemCount} item{itemCount === 1 ? '' : 's'} ·{' '}
            {formatClock(order.heldAt)}
          </p>
        </div>

        <span className="shrink-0 text-sm font-bold tabular-nums text-foreground">
          {formatRupiah(order.total)}
        </span>
      </div>
    </button>
  )
}
