import { useMemo, useState } from 'react'
import { Coffee, Loader2, Search } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { CartItem, Product } from '@/data/posData'

interface ProductCatalogProps {
  products: Product[]
  categories: { id: string; name: string }[]
  isLoading: boolean
  cartItems: CartItem[]
  onSelectProduct: (product: Product) => void
}

export function ProductCatalog({
  products,
  categories,
  isLoading,
  cartItems,
  onSelectProduct,
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredProducts = useMemo(() => {
    const needle = searchQuery.toLowerCase()

    return products.filter((item) => {
      const matchCategory =
        selectedCategory === 'all' ||
        (item.categories ?? []).includes(selectedCategory)
      return matchCategory && item.name.toLowerCase().includes(needle)
    })
  }, [products, selectedCategory, searchQuery])

  return (
    <div className="flex-1 flex flex-col bg-muted/60 overflow-hidden p-5 min-w-0">
      <div className="flex items-center gap-3 shrink-0 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground/70" />
          <Input
            id="pos-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search menu..."
            className="pl-10 h-11 bg-card text-sm rounded-xl border-border shadow-xs focus-visible:ring-ring"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 pb-3">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id
          return (
            <Button
              key={cat.id}
              type="button"
              variant={isSelected ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-xl h-9 px-4 text-xs font-semibold whitespace-nowrap shadow-xs ${
                isSelected
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-foreground/80 border-border hover:bg-muted'
              }`}
            >
              <span>{cat.name}</span>
            </Button>
          )
        })}
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-4 pb-6">
            {filteredProducts.map((product) => {
              const totalCountInCart = cartItems
                .filter((i) => i.productId === product.id)
                .reduce((sum, i) => sum + i.quantity, 0)

              return (
                <Card
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="group p-4 bg-card border-border shadow-xs hover:shadow-md hover:border-input transition-all cursor-pointer flex flex-col justify-between rounded-2xl"
                >
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-11 h-11 rounded-xl bg-muted flex items-center justify-center text-foreground group-hover:scale-105 transition-transform">
                        <Coffee className="w-5 h-5 text-foreground/90" />
                      </div>
                      {totalCountInCart > 0 && (
                        <Badge className="bg-primary text-primary-foreground text-[11px] px-2 py-0.5 font-bold">
                          {totalCountInCart} in cart
                        </Badge>
                      )}
                    </div>

                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                      {product.category}
                    </span>
                    <h4 className="font-bold text-sm text-foreground group-hover:text-primary mt-0.5">
                      {product.name}
                    </h4>
                  </div>

                  <div className="pt-3 mt-3 border-t border-border/60 flex items-center justify-between">
                    <span className="font-bold text-sm tabular-nums text-foreground">
                      Rp {product.price.toLocaleString('en-US')}
                    </span>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
