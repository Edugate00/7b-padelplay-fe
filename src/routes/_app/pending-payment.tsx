import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  Clock3,
  Inbox,
  ReceiptText,
  Search,
  Wallet,
} from 'lucide-react'

import { PageShell } from '@/components/page-shell'
import { PendingOrderCard } from '@/components/pending-payment/PendingOrderCard'
import { PendingOrderSheet } from '@/components/pending-payment/PendingOrderSheet'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { formatDuration, formatRupiah } from '@/lib/format'
import { removeHeldOrder, useHeldOrders } from '@/lib/held-orders'
import type { HeldOrder } from '@/types/salesOrder'

export const Route = createFileRoute('/_app/pending-payment')({
  head: () => ({ meta: [{ title: 'Pending Payment · 7B Coffee POS' }] }),
  component: PendingPaymentPage,
})

function PendingPaymentPage() {
  const orders = useHeldOrders()
  const navigate = useNavigate()

  const [query, setQuery] = React.useState('')
  const [salesType, setSalesType] = React.useState('all')
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [now, setNow] = React.useState(() => Date.now())

  // Supaya label "x min ago" dan "Longest Wait" tetap segar.
  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const salesTypes = React.useMemo(
    () => Array.from(new Set(orders.map((order) => order.salesType))),
    [orders],
  )

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase()

    return orders.filter((order) => {
      if (salesType !== 'all' && order.salesType !== salesType) return false
      if (!needle) return true

      return [
        order.orderNumber,
        order.customerName,
        order.tableNumber,
        order.destination,
        order.salesType,
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
  }, [orders, query, salesType])

  const selectedOrder =
    orders.find((order) => order.id === selectedId) ?? null

  const pendingValue = orders.reduce((sum, order) => sum + order.total, 0)

  const oldestOrder = orders.reduce<HeldOrder | null>((oldest, order) => {
    if (!oldest) return order
    return new Date(order.heldAt) < new Date(oldest.heldAt) ? order : oldest
  }, null)

  const summary = [
    {
      label: 'Pending Orders',
      value: String(orders.length),
      hint: 'Held from the cashier',
      icon: ReceiptText,
    },
    {
      label: 'Pending Value',
      value: formatRupiah(pendingValue),
      hint: 'Total unpaid orders',
      icon: Wallet,
    },
    {
      label: 'Longest Wait',
      value: oldestOrder
        ? formatDuration(now - new Date(oldestOrder.heldAt).getTime())
        : '—',
      hint: oldestOrder ? oldestOrder.orderNumber : 'No pending order',
      icon: Clock3,
    },
  ]

  const handleResume = (order: HeldOrder) => {
    setSelectedId(null)
    void navigate({ to: '/', search: { resume: order.id } })
  }

  const handlePay = (order: HeldOrder) => {
    setSelectedId(null)
    void navigate({ to: '/', search: { resume: order.id, checkout: 1 } })
  }

  const handleDelete = (order: HeldOrder) => {
    const confirmed = window.confirm(
      `Delete pending order ${order.orderNumber}? This cannot be undone.`,
    )
    if (!confirmed) return

    removeHeldOrder(order.id)
    setSelectedId(null)
  }

  return (
    <PageShell
      title="Pending Payment"
      description="Held orders waiting to be resumed or paid."
      actions={
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 text-xs font-semibold"
          onClick={() => void navigate({ to: '/' })}
        >
          <ArrowLeft className="size-4" />
          Open Cashier
        </Button>
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {summary.map((item) => (
          <Card key={item.label} className="border-border shadow-xs">
            <CardContent className="flex items-center gap-3 p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground/80">
                <item.icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </p>
                <p className="truncate text-xl font-bold leading-tight tabular-nums">
                  {item.value}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {item.hint}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {orders.length === 0 ? (
        <Card className="border-dashed border-border shadow-none">
          <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Inbox className="size-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                No pending payments
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Hold an order from the cashier and it will appear here.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              className="mt-1"
              onClick={() => void navigate({ to: '/' })}
            >
              Open Cashier
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="border-border shadow-xs">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search order, customer, or table..."
                  className="h-9 pl-9 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['all', ...salesTypes].map((option) => (
                  <Button
                    key={option}
                    type="button"
                    size="sm"
                    variant={salesType === option ? 'default' : 'outline'}
                    onClick={() => setSalesType(option)}
                    className="h-8 text-xs font-semibold"
                  >
                    {option === 'all' ? 'All' : option}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {filtered.length === 0 ? (
            <Card className="border-dashed border-border shadow-none">
              <CardContent className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
                <p className="text-sm font-semibold text-foreground">
                  No matching orders
                </p>
                <p className="text-xs text-muted-foreground">
                  Try a different keyword or sales type.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-1"
                  onClick={() => {
                    setQuery('')
                    setSalesType('all')
                  }}
                >
                  Clear filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((order) => (
                <PendingOrderCard
                  key={order.id}
                  order={order}
                  onSelect={(selected) => setSelectedId(selected.id)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {selectedOrder ? (
        <PendingOrderSheet
          order={selectedOrder}
          open
          onOpenChange={(open) => {
            if (!open) setSelectedId(null)
          }}
          onResume={handleResume}
          onPay={handlePay}
          onDelete={handleDelete}
        />
      ) : null}
    </PageShell>
  )
}
