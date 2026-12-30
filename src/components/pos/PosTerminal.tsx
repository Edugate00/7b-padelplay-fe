import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'

import { CartSheet } from '@/components/pos/CartSheet'
import { CustomizationModal } from '@/components/pos/CustomizationModal'
import { CheckoutModal } from '@/components/pos/CheckoutModal'
import { ProductCatalog } from '@/components/pos/ProductCatalog'
import { SuccessModal } from '@/components/pos/SuccessModal'
import type { Product, CartItem } from '@/data/posData'
import { SidebarInset, SidebarTrigger } from '#/components/ui/sidebar'
import { useCreateSalesOrder, getApiErrorMessage } from '#/hooks/use-create-sales-order'
import { menuOptionsQuery, splitOptionGroups, useMenu } from '#/hooks/use-menu'
import { useSalesTypes } from '#/hooks/use-sales-types'
import { useTables } from '#/hooks/use-tables'
import type { SelectedOption } from '#/types/menu'
import { toCreateSalesOrderBody } from '@/lib/sales-order'
import { useQueryClient } from '@tanstack/react-query'
import {
  getHeldOrder,
  nextHeldOrderNumber,
  removeHeldOrder,
  saveHeldOrder,
} from '@/lib/held-orders'
import type { HeldOrder } from '@/types/salesOrder'
import { toast } from 'sonner'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog'
import { paymentApi, salesOrderApi } from '#/hooks/api'

export function PosTerminal() {
  const { products, categories, isLoading } = useMenu()
  const { salesTypes } = useSalesTypes()
  const { tables } = useTables()
  const navigate = useNavigate()
  const { resume, checkout } = useSearch({ from: '/_app/' })

  // Order Details
  const [tableNumber, setTableNumber] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [email, setEmail] = useState('')
  const [salesType, setSalesType] = useState('')
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false)


  const createOrder = useCreateSalesOrder()
  const submittingRef = useRef(false)
  const [submittingAction, setSubmittingAction] = useState<
    'hold' | 'checkout' | null
  >(null)

  const createdOrderRef = useRef<string | null>(null)

  // Cart Items
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  // Order pending yang sedang di-resume dari halaman Pending Payment.
  const [resumedOrderId, setResumedOrderId] = useState<string | null>(null)
  const [holdFeedback, setHoldFeedback] = useState<string | null>(null)
  const resumeHandledRef = useRef<string | null>(null)

  // Modals / sheet state
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [customizingProduct, setCustomizingProduct] =
    useState<Product | null>(null)
  const [isCustomizationOpen, setIsCustomizationOpen] = useState(false)
  // Item cart yang sedang diedit (null = mode tambah item baru).
  const [editingItem, setEditingItem] = useState<CartItem | null>(null)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isSuccessOpen, setIsSuccessOpen] = useState(false)
  const [lastPaymentInfo, setLastPaymentInfo] = useState<{
    method: string
    amountPaid: number
    change: number
  } | null>(null)

  // Nomor dokumen penjualan yang dihasilkan saat checkout, tetap ditampilkan
  // di popup sampai transaksi baru dimulai.
  const [salesDocument, setSalesDocument] = useState<string | null>(null)

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems],
  )

  const totalQty = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  )

  // Resume order yang diklik dari halaman Pending Payment.
  useEffect(() => {
    if (!resume) {
      resumeHandledRef.current = null
      return
    }
    if (resumeHandledRef.current === resume) return

    resumeHandledRef.current = resume
    const order = getHeldOrder(resume)

    if (!order) {
      setHoldFeedback('Pending order was not found. It may have been removed.')
      void navigate({ to: '/', search: {}, replace: true })
      return
    }

    setCartItems(order.items)
    setTableNumber(order.tableNumber)
    setCustomerName(order.customerName)
    setCustomerPhone(order.customerPhone ?? '')
    setEmail(order.email ?? '')
    setSalesType(order.salesType)
    setSalesDocument(order.salesDocument ?? null)
    createdOrderRef.current = order.orderSignature ?? null
    setResumedOrderId(order.id)
    setHoldFeedback(
      `${order.salesDocument ? `SO ${order.salesDocument}` : order.orderNumber} resumed from Pending Payment.`,
    )

    setIsCartOpen(checkout !== 1)
    if (checkout === 1) setIsCheckoutOpen(true)

    // Bersihkan query supaya refresh tidak mengulang resume.
    void navigate({ to: '/', search: {}, replace: true })
  }, [resume, checkout, navigate])

  // Feedback hold hilang otomatis.
  useEffect(() => {
    if (!holdFeedback) return
    const timer = window.setTimeout(() => setHoldFeedback(null), 5000)
    return () => window.clearTimeout(timer)
  }, [holdFeedback])

  // Default ke sales type pertama begitu master selesai dimuat.
  useEffect(() => {
    if (!salesType && salesTypes.length > 0) setSalesType(salesTypes[0].salesType)
  }, [salesType, salesTypes])

  const selectedSalesGroup = salesTypes.find(
    (t) => t.salesType === salesType,
  )?.salesGroup

  const queryClient = useQueryClient()


  const handleOpenCustomization = async (product: Product) => {
    setEditingItem(null)

    try {
      const data = await queryClient.fetchQuery(menuOptionsQuery(product.id))
      const { optionGroups, fixedOptions } = splitOptionGroups(data)

      if (optionGroups.length === 0) {
        handleAddToCart({
          id: crypto.randomUUID(),
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          options: [],
          fixedOptions,
        })
        return
      }

      setCustomizingProduct(product)
      setIsCustomizationOpen(true)
    } catch {
      setHoldFeedback(`Failed to load options for ${product.name}. Please try again.`)
      setIsCartOpen(true)
    }
  }

  // Buka modal lagi dengan pilihan & qty tersimpan supaya item bisa diedit.
  const handleEditCartItem = (item: CartItem) => {
    const product = products.find((p) => p.id === item.productId)
    if (!product) return
    setEditingItem(item)
    setCustomizingProduct(product)
    setIsCustomizationOpen(true)
  }

  const handleCustomizationOpenChange = (open: boolean) => {
    setIsCustomizationOpen(open)
    if (!open) setEditingItem(null)
  }

  const optionKey = (o?: SelectedOption[]) =>
    (o ?? []).map((x) => `${x.groupId}:${x.optionId}`).sort().join('|')

  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      // Mode edit: timpa item yang sedang diedit, jangan tambah baris baru.
      if (editingItem) {
        return prev.map((i) =>
          i.id === editingItem.id ? { ...newItem, id: editingItem.id } : i,
        )
      }

      const existing = prev.find(
        (i) =>
          i.productId === newItem.productId &&
          optionKey(i.options) === optionKey(newItem.options) &&
          i.notes === newItem.notes,
      )
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i,
        )
      }
      return [...prev, newItem]
    })
    setEditingItem(null)
    setIsCartOpen(true)
  }

  const handleUpdateQty = (itemId: string, delta: number) => {
    setCartItems(
      (prev) =>
        prev
          .map((item) => {
            if (item.id !== itemId) return item
            const newQty = item.quantity + delta
            return newQty > 0 ? { ...item, quantity: newQty } : null
          })
          .filter(Boolean) as CartItem[],
    )
  }

  const clearCart = () => {
    setCartItems([])
    setResumedOrderId(null)
    setSalesDocument(null)
    createdOrderRef.current = null
    setIsClearConfirmOpen(false)
  }


  const handleClearCart = () => {
    if (cartItems.length > 0) {
      setIsClearConfirmOpen(true)
      return
    }
    clearCart()
  }
  const ensureSalesOrder = useCallback(
    async (action: 'hold' | 'checkout') => {
      if (submittingRef.current || cartItems.length === 0) return null

      if (!selectedSalesGroup) {
        setHoldFeedback('Please select a sales type.')
        setIsCartOpen(true)
        return null
      }

      const body = toCreateSalesOrderBody({
        tableNumber,
        salesGroup: selectedSalesGroup,
        customerName,
        customerPhone,
        email,
        items: cartItems,
      })
      const signature = JSON.stringify(body)

      if (createdOrderRef.current === signature && salesDocument) {
        return { salesDocument, signature }
      }

      submittingRef.current = true
      setSubmittingAction(action)
      setIsCartOpen(true)
      try {
        const result = await createOrder.mutateAsync(body)
        createdOrderRef.current = signature
        setSalesDocument(result.salesDocument)
        return { salesDocument: result.salesDocument, signature }
      } catch (error) {
        toast.error('Failed to create order', {
          description: getApiErrorMessage(error),
        })
        return null
      } finally {
        submittingRef.current = false
        setSubmittingAction(null)
      }
    },
    [
      cartItems,
      tableNumber,
      selectedSalesGroup,
      customerName,
      customerPhone,
      email,
      salesDocument,
      createOrder.mutateAsync,
    ],
  )

  const handleOpenCheckout = useCallback(async () => {
    const created = await ensureSalesOrder('checkout')
    if (!created) return

    setIsCartOpen(false)
    setIsCheckoutOpen(true)
  }, [ensureSalesOrder])
  const handlePaymentSuccess = (paymentInfo: {
    method: string
    amountPaid: number
    change: number
  }) => {
    if (resumedOrderId) {
      removeHeldOrder(resumedOrderId)
      setResumedOrderId(null)
    }

    setLastPaymentInfo(paymentInfo)
    setIsSuccessOpen(true)

    createdOrderRef.current = null
    createOrder.reset()
  }

  const handleNewTransaction = () => {
    setCartItems([])
    setTableNumber('')
    setCustomerName('')
    setCustomerPhone('')
    setEmail('')
    setSalesType(salesTypes[0]?.salesType ?? '')
    setResumedOrderId(null)
    setHoldFeedback(null)
    setSalesDocument(null)


    createdOrderRef.current = null
    createOrder.reset()
  }

  const handleHoldOrder = useCallback(async () => {
    if (submittingRef.current || cartItems.length === 0) return

    const created = await ensureSalesOrder('hold')
    if (!created) return

    try {
      await paymentApi.holdOrder(created.salesDocument)
    } catch (error) {
      toast.error('Failed to hold order', { description: getApiErrorMessage(error) })
      return
    }

    // Tanpa modal: label tujuan diambil dari data order yang sudah diisi.
    const destination =
      customerName.trim() ||
      (selectedSalesGroup === 'DIN' && tableNumber
        ? `Table ${tableNumber}`
        : salesType)

    const existing = resumedOrderId ? getHeldOrder(resumedOrderId) : null
    const order: HeldOrder = {
      id: existing?.id ?? crypto.randomUUID(),
      orderNumber: existing?.orderNumber ?? nextHeldOrderNumber(),
      salesDocument: created.salesDocument,
      orderSignature: created.signature,
      status: 'HELD',
      destination,
      tableNumber,
      customerName,
      customerPhone,
      email,
      salesType,
      items: cartItems,
      subtotal,
      total: subtotal,
      heldAt: new Date().toISOString(),
    }

    saveHeldOrder(order)

    setIsCartOpen(false)
    setResumedOrderId(null)
    setCartItems([])
    setTableNumber('')
    setCustomerName('')
    setCustomerPhone('')
    setEmail('')
    setSalesDocument(null)
    createdOrderRef.current = null
    createOrder.reset()
    setHoldFeedback(
      `SO ${created.salesDocument} (${order.orderNumber}) saved to Pending Payment.`,
    )
    toast.success(`SO ${created.salesDocument} saved to open-bills`)
  }, [
    cartItems,
    createOrder.reset,
    customerName,
    customerPhone,
    email,
    ensureSalesOrder,
    resumedOrderId,
    salesType,
    selectedSalesGroup,
    subtotal,
    tableNumber,
  ])

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        document.getElementById('pos-search-input')?.focus()
      }
      if (e.key === 'F8' && cartItems.length > 0) {
        e.preventDefault()
        handleOpenCheckout()
      }
      if (e.key === 'F4' && cartItems.length > 0) {
        e.preventDefault()
        handleHoldOrder()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [cartItems.length, handleHoldOrder, handleOpenCheckout])

  return (
    <>
      <AlertDialog open={isClearConfirmOpen} onOpenChange={setIsClearConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all items?</AlertDialogTitle>
            <AlertDialogDescription>
              All items in this order will be removed from the cart.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={clearCart}>Clear</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <SidebarInset
        className={`min-w-0 h-full overflow-hidden transition-[margin] duration-300 ease-in-out ${isCartOpen ? 'sm:mr-80 lg:mr-96' : 'mr-0'
          }`}
      >
        {/* TOP STATUS BAR */}
        <header className="h-14 bg-card border-b border-border px-3 sm:px-6 flex items-center justify-between shrink-0 shadow-xs z-20 gap-2">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
          </div>

          <div className="flex items-center gap-2 sm:gap-4 text-xs shrink-0">
            <CartSheet
              open={isCartOpen}
              onOpenChange={setIsCartOpen}
              cartItems={cartItems}
              subtotal={subtotal}
              totalQty={totalQty}
              holdFeedback={holdFeedback}
              salesType={salesType}
              salesTypes={salesTypes}
              onSalesTypeChange={setSalesType}
              customerName={customerName}
              onCustomerNameChange={setCustomerName}
              customerPhone={customerPhone}
              onCustomerPhoneChange={setCustomerPhone}
              email={email}
              onEmailChange={setEmail}
              tableNumber={tableNumber}
              tables={tables}
              isSubmitting={submittingAction === 'checkout'}
              isHolding={submittingAction === 'hold'}
              onTableNumberChange={setTableNumber}
              onClearCart={handleClearCart}
              onUpdateQty={handleUpdateQty}
              onEditItem={handleEditCartItem}
              onHoldOrder={handleHoldOrder}
              onCheckout={handleOpenCheckout}
            />
          </div>
        </header>

        <ProductCatalog
          products={products}
          categories={categories}
          isLoading={isLoading}
          cartItems={cartItems}
          onSelectProduct={handleOpenCustomization}
        />

        <CustomizationModal
          open={isCustomizationOpen}
          onOpenChange={handleCustomizationOpenChange}
          product={customizingProduct}
          onAddToCart={handleAddToCart}
          initialOptions={editingItem?.options}
          initialQuantity={editingItem?.quantity}
          isEditing={!!editingItem}
        />

        <CheckoutModal
          open={isCheckoutOpen}
          onOpenChange={setIsCheckoutOpen}
          items={cartItems}
          subtotal={subtotal}
          total={subtotal}
          tableNumber={tableNumber}
          customerName={customerName}
          salesDocument={salesDocument}
          onPaymentSuccess={handlePaymentSuccess}
        />

        <SuccessModal
          open={isSuccessOpen}
          onOpenChange={setIsSuccessOpen}
          items={cartItems}
          subtotal={subtotal}
          total={subtotal}
          paymentInfo={lastPaymentInfo}
          tableNumber={tableNumber}
          onNewTransaction={handleNewTransaction}
        />
      </SidebarInset>
    </>
  )
}
