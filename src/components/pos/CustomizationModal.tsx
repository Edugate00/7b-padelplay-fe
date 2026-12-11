// @/components/pos/CustomizationModal.tsx
import * as React from 'react'
import { Coffee, Minus, Plus, ShoppingCart } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { Product, CartItem } from '@/data/posData'
import type { SelectedOption } from '@/types/menu'
import { useMenuOptions } from '@/hooks/use-menu'

interface CustomizationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
  onAddToCart: (item: CartItem) => void
  // Dipakai saat mengedit item yang sudah ada di cart.
  initialOptions?: SelectedOption[]
  initialQuantity?: number
  isEditing?: boolean

}

// Grup dengan opsi lebih dari ini tampil sebagai dropdown (mis. Beans Type = 14 pilihan)
const DROPDOWN_THRESHOLD = 5

// Harga opsi hanya ditampilkan kalau > 0; kalau 0 tetap tampil seperti awal.
const formatOptionPrice = (price?: number) =>
  price && price > 0 ? `+ Rp ${price.toLocaleString('en-US')}` : null

export function CustomizationModal({
  open,
  onOpenChange,
  product,
  onAddToCart,
  initialOptions,
  initialQuantity,
  isEditing = false,
}: CustomizationModalProps) {
  // Opsi sekarang diambil dari endpoint terpisah saat modal dibuka.
  // `product.optionGroups` tetap dipakai sebagai fallback (mis. data lama).
  const { optionGroups, isLoading: isLoadingOptions, isError } = useMenuOptions(
    open ? product?.id : null,
  )
  const groups = React.useMemo(
    () =>
      optionGroups.length > 0
        ? optionGroups
        : product?.optionGroups ?? [],
    [optionGroups, product],
  )
  const [selected, setSelected] = React.useState<Record<string, string>>({})
  const [quantity, setQuantity] = React.useState(1)

  React.useEffect(() => {
    if (open) {
      // Saat edit, isi ulang pilihan & qty dari item cart. Saat tambah baru, reset.
      setQuantity(initialQuantity ?? 1)
      setSelected(
        (initialOptions ?? []).reduce<Record<string, string>>((acc, o) => {
          acc[o.groupId] = o.optionId
          return acc
        }, {}),
      )
    }
  }, [open, product?.id, initialOptions, initialQuantity])

  if (!product) return null

  const selectedOptions = groups.flatMap((g) => {
    const opt = g.options.find((o) => o.key === selected[g.groupId])
    return opt ? [opt] : []
  })

  // Harga tambahan dari opsi yang dipilih, mis. opsi +5.000.
  const optionsPrice = selectedOptions.reduce(
    (sum, o) => sum + (o.price ?? 0),
    0,
  )
  const unitPrice = product.price + optionsPrice

  const handleAdd = () => {
    const options = groups.flatMap((g) => {
      const opt = g.options.find((o) => o.key === selected[g.groupId])
      return opt
        ? [
          {
            groupId: g.groupId,
            groupLabel: g.groupLabel,
            optionId: opt.key,
            optionLabel: opt.label,
            price: opt.price ?? 0,
          },
        ]
        : []
    })

    onAddToCart({
      id: crypto.randomUUID(),
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
      options,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
        <DialogHeader className="bg-primary p-5 text-primary-foreground">
          <div className="flex items-center gap-3">
            <Coffee className="h-5 w-5" />
            <div className="">
              <DialogTitle className="text-lg font-bold">
                {product.name}
              </DialogTitle>
              <div className="text-sm font-medium">
                {product.id}
              </div>
            </div>
          </div>
          <DialogDescription className="sr-only">
            Pilih opsi untuk {product.name}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] space-y-5 overflow-y-auto p-5">
          {isLoadingOptions && (
            <p className="text-center text-xs text-muted-foreground">
              Loading options...
            </p>
          )}

          {!isLoadingOptions && isError && (
            <p className="text-center text-xs text-destructive">
              Failed to load options for this product
            </p>
          )}

          {!isLoadingOptions && !isError && groups.length === 0 && (
            <p className="text-center text-xs text-muted-foreground">
              There are no options for this product
            </p>
          )}

          {groups.map((g) => (
            <div key={g.groupId} className="space-y-2">
              <h4 className="text-xs font-semibold text-muted-foreground">
                {g.groupLabel}
              </h4>

              {g.options.length > DROPDOWN_THRESHOLD ? (
                <select
                  value={selected[g.groupId] ?? ''}
                  onChange={(e) =>
                    setSelected((p) => ({ ...p, [g.groupId]: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="" disabled>
                    -- Pilih {g.groupLabel} --
                  </option>
                  {g.options.map((o) => {
                    const priceLabel = formatOptionPrice(o.price)
                    return (
                      <option key={o.key} value={o.key}>
                        {o.label}
                        {priceLabel ? ` — ${priceLabel}` : ''}
                      </option>
                    )
                  })}
                </select>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {g.options.map((o) => {
                    const isSelected = selected[g.groupId] === o.key
                    const priceLabel = formatOptionPrice(o.price)
                    return (
                      <Button
                        key={o.key}
                        type="button"
                        size="sm"
                        variant={isSelected ? 'default' : 'outline'}
                        onClick={() =>
                          setSelected((p) => ({ ...p, [g.groupId]: o.key }))
                        }
                        className="rounded-xl gap-2"
                      >
                        <span>{o.label}</span>
                        {priceLabel && (
                          <span
                            className={`text-[11px] font-semibold tabular-nums ${isSelected
                              ? 'text-primary-foreground/80'
                              : 'text-muted-foreground'
                              }`}
                          >
                            {priceLabel}
                          </span>
                        )}
                      </Button>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/60 p-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-6 text-center font-bold tabular-nums">
              {quantity}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9"
              onClick={() => setQuantity((q) => q + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <span className="block font-bold tabular-nums">
                Rp {(unitPrice * quantity).toLocaleString('en-US')}
              </span>
            </div>
            <Button
              type="button"
              onClick={handleAdd}
              disabled={isLoadingOptions}
              className="gap-2"
            >
              <ShoppingCart className="h-4 w-4" />
              {isEditing ? 'Update Cart' : 'Add to Cart'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}