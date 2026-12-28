import { CreditCard, Trash2 } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatClock, formatRupiah } from '@/lib/format'
import type { HeldOrder } from '@/types/salesOrder'

interface PendingOrderSheetProps {
  order: HeldOrder
  open: boolean
  onOpenChange: (open: boolean) => void
  onPay: (order: HeldOrder) => void
  onDelete: (order: HeldOrder) => void
}

export function PendingOrderSheet({
  order,
  open,
  onOpenChange,
  onPay,
  onDelete,
}: PendingOrderSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 bg-card p-0 sm:max-w-md lg:max-w-lg"
      >
        <SheetHeader className="border-b border-border bg-muted/60 p-5 pr-12">
          <div className="flex flex-wrap items-center gap-2">
            <SheetTitle className="text-base font-bold">
              {order.orderNumber}
            </SheetTitle>
            <Badge
              variant="outline"
              className="border-primary/20 bg-primary/10 text-[10px] text-primary"
            >
              Held
            </Badge>
          </div>
          <SheetDescription className="text-xs">
            {order.salesType}
            {order.tableNumber ? ` · Table ${order.tableNumber}` : ''} · held at{' '}
            {formatClock(order.heldAt)}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="space-y-1.5 rounded-xl border border-border bg-muted/40 p-3 text-xs">
            {order.salesDocument ? (
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Sales Order</span>
                <span className="text-right font-mono font-semibold tabular-nums text-foreground">
                  {order.salesDocument}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Customer</span>
              <span className="text-right font-semibold text-foreground">
                {order.customerName || 'Walk-in'}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Held for</span>
              <span className="text-right font-semibold text-foreground">
                {order.destination}
              </span>
            </div>
            {order.note ? (
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Note</span>
                <span className="text-right font-semibold text-foreground">
                  {order.note}
                </span>
              </div>
            ) : null}
          </div>

          <div className="space-y-3">
            {order.items.map((item) => {
              const modifiers = [
                ...(item.options ?? []).map((option) => option.optionLabel),
                item.size,
                item.temperature,
                item.sugar ? `Sugar ${item.sugar}` : null,
                ...(item.toppings ?? []),
              ]
                .filter(Boolean)
                .join(', ')

              return (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {item.quantity}x {item.name}
                    </p>
                    {modifiers ? (
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {modifiers}
                      </p>
                    ) : null}
                    {item.notes ? (
                      <p className="mt-0.5 text-[11px] italic text-muted-foreground">
                        "{item.notes}"
                      </p>
                    ) : null}
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </div>
              )
            })}
          </div>

          <Separator />

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatRupiah(order.subtotal)}</span>
            </div>
            <div className="flex justify-between font-bold text-foreground">
              <span>Total</span>
              <span className="tabular-nums">{formatRupiah(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-border bg-card p-4">
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="h-12 w-12 shrink-0 rounded-xl"
              aria-label="Delete pending order"
              title="Delete pending order"
              onClick={() => onDelete(order)}
            >
              <Trash2 className="size-4" />
            </Button>
            <Button
              type="button"
              className="h-12 flex-1 gap-2 rounded-xl text-sm font-bold shadow-md"
              onClick={() => onPay(order)}
            >
              <CreditCard className="size-4" />
              Pay
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
