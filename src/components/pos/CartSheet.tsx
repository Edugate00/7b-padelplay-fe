import {
  CheckCircle2,
  CreditCard,
  Minus,
  PauseCircle,
  Plus,
  ShoppingBag,
  ShoppingBasket,
  Trash2,
} from 'lucide-react'

import { OrderDetailsForm } from '@/components/pos/OrderDetailsForm'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import type { CartItem } from '@/data/posData'
import type { SalesType } from '@/types/salesType'
import type { TableInformation } from '@/types/table'

interface CartSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cartItems: CartItem[]
  subtotal: number
  totalQty: number
  holdFeedback: string | null
  salesType: string
  salesTypes: SalesType[]
  onSalesTypeChange: (value: string) => void
  customerName: string
  onCustomerNameChange: (value: string) => void
  customerPhone: string
  onCustomerPhoneChange: (value: string) => void
  email: string
  onEmailChange: (value: string) => void
  tableNumber: string
  tables: TableInformation[]
  onTableNumberChange: (value: string) => void
  onClearCart: () => void
  onUpdateQty: (itemId: string, delta: number) => void
  onEditItem: (item: CartItem) => void
  onHoldOrder: () => void
  onCheckout: () => void
  isSubmitting: boolean
  isHolding?: boolean
}

export function CartSheet({
  open,
  onOpenChange,
  cartItems,
  subtotal,
  totalQty,
  holdFeedback,
  salesType,
  salesTypes,
  onSalesTypeChange,
  customerName,
  onCustomerNameChange,
  customerPhone,
  onCustomerPhoneChange,
  email,
  onEmailChange,
  tableNumber,
  tables,
  onTableNumberChange,
  onClearCart,
  onUpdateQty,
  onEditItem,
  onHoldOrder,
  onCheckout,
  isSubmitting,
  isHolding = false,
}: CartSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} modal={false}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative h-9 w-9 border-border text-foreground/80 hover:bg-muted"
        >
          <ShoppingBag className="w-4 h-4" />
          {totalQty > 0 && (
            <Badge className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1 justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
              {totalQty}
            </Badge>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        // Clicking the catalog/other modals does not close the sheet
        onInteractOutside={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        className="w-full max-w-full sm:w-80 sm:max-w-80 lg:w-96 lg:max-w-96 p-0 gap-0 bg-card flex flex-col select-none shadow-lg"
      >
        <SheetTitle className="sr-only">Active Order</SheetTitle>
        <SheetDescription className="sr-only">
          Order items, bill summary, and payment button.
        </SheetDescription>

        <div className="p-4 pr-12 border-b border-border/60 bg-muted/60 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-foreground">Active Order</h3>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={onClearCart}
              title="Clear Order"
              className="h-8 w-8 text-muted-foreground/70 hover:text-red-600 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div
          className={`flex-1 overflow-y-auto p-4 min-h-0 ${cartItems.length === 0 ? 'flex flex-col' : 'space-y-4'
            }`}
        >
          {cartItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground/70">
              <ShoppingBasket className="w-10 h-10 mb-2 text-muted-foreground/50" />
              <p className="text-sm font-semibold text-muted-foreground">
                Empty Cart
              </p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                Select an item to add to the cart.
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-muted/60 p-4">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <span className="text-sm font-semibold text-muted-foreground">
                    {cartItems.length} Item(s)
                  </span>
                  <span className="text-base font-bold tabular-nums text-primary">
                    Rp {subtotal.toLocaleString('en-US')}
                  </span>
                </div>

                <div className="divide-y divide-border/60">
                  {cartItems.map((item) => {
                    const modifiers = [
                      ...(item.options ?? []).map((o) => o.optionLabel),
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
                        onClick={() => onEditItem(item)}
                        title="Klik untuk edit item"
                        className="group/item flex items-center justify-between gap-3 py-3 -mx-2 px-2 rounded-lg cursor-pointer transition-colors hover:bg-card/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring last:pb-2"
                      >
                        <div className="min-w-0">
                          <h5 className="font-bold text-sm text-foreground leading-tight group-hover/item:text-primary transition-colors">
                            {item.name}
                          </h5>
                          <p className="text-[11px] text-muted-foreground tabular-nums mt-0.5">
                            Rp {item.price.toLocaleString('en-US')} x{' '}
                            {item.quantity}
                          </p>
                          {modifiers && (
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {modifiers}
                            </p>
                          )}
                          {item.notes && (
                            <p className="text-[11px] italic text-muted-foreground mt-0.5">
                              "{item.notes}"
                            </p>
                          )}
                        </div>

                        {/* Stepper: klik tombol tidak ikut membuka modal edit */}
                        <div
                          className="flex items-center gap-2 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="w-7 h-7 rounded-md bg-card border border-red-300 text-red-500 flex items-center justify-center hover:bg-red-50 active:scale-95 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center font-bold text-sm tabular-nums text-foreground">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="w-7 h-7 rounded-md bg-card border border-primary/50 text-primary flex items-center justify-center hover:bg-primary/10 active:scale-95 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <OrderDetailsForm
                salesType={salesType}
                salesTypes={salesTypes}
                onSalesTypeChange={onSalesTypeChange}
                customerName={customerName}
                onCustomerNameChange={onCustomerNameChange}
                customerPhone={customerPhone}
                onCustomerPhoneChange={onCustomerPhoneChange}
                email={email}
                onEmailChange={onEmailChange}
                tableNumber={tableNumber}
                tables={tables}
                onTableNumberChange={onTableNumberChange}
              />
            </>
          )}
        </div>

        <div className="p-4 bg-card border-t border-border space-y-3 shrink-0">
          <div className="space-y-1.5 text-xs text-muted-foreground font-medium">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums text-foreground">
                Rp {subtotal.toLocaleString('en-US')}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Restaurant Tax (10%)</span>
              <span className="tabular-nums text-foreground" />
            </div>
            <div className="flex items-baseline justify-between text-foreground font-bold">
              <span className="text-sm">Total Bill</span>
              <span className="text-xl tabular-nums">
                Rp {subtotal.toLocaleString('en-US')}
              </span>
            </div>
          </div>

          {holdFeedback ? (
            <div className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/10 px-3 py-2 text-[11px] font-semibold leading-snug text-primary">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
              <span>{holdFeedback}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              disabled={cartItems.length === 0 || isSubmitting || isHolding}
              className="h-12 text-xs font-semibold border-input hover:bg-muted gap-1 rounded-xl"
              onClick={onHoldOrder}
            >
              <PauseCircle className="w-4 h-4" />
              <span>{isHolding ? 'Saving...' : 'Hold (F4)'}</span>
            </Button>

            <Button
              disabled={cartItems.length === 0 || isSubmitting || isHolding}
              onClick={onCheckout}
              className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-bold h-12 rounded-xl shadow-md text-xs sm:text-sm flex items-center justify-center gap-1.5 px-2 transition-transform active:scale-[0.98]"
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {isSubmitting ? 'Creating order...' : 'Pay Now (F8)'}
              </span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
