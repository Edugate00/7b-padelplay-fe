import { useSyncExternalStore } from 'react'

import type { HeldOrder } from '@/types/salesOrder'

const STORAGE_KEY = 'pos:held-orders:v1'

const EMPTY: HeldOrder[] = []
const listeners = new Set<() => void>()

let cache: HeldOrder[] | null = null

function isBrowser() {
  return typeof window !== 'undefined'
}

function isHeldOrder(value: unknown): value is HeldOrder {
  if (!value || typeof value !== 'object') return false

  const order = value as Partial<HeldOrder>
  return (
    typeof order.id === 'string' &&
    typeof order.orderNumber === 'string' &&
    typeof order.heldAt === 'string' &&
    Array.isArray(order.items)
  )
}

function readFromStorage(): HeldOrder[] {
  if (!isBrowser()) return EMPTY

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return EMPTY

    return parsed.filter(isHeldOrder)
  } catch (error) {
    console.warn('[held-orders] Failed to read localStorage', error)
    return EMPTY
  }
}

function getSnapshot(): HeldOrder[] {
  if (!isBrowser()) return EMPTY
  if (cache === null) cache = readFromStorage()
  return cache
}

function emit() {
  for (const listener of listeners) listener()
}

function persist(next: HeldOrder[]) {
  cache = next

  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch (error) {
      // Quota penuh / localStorage diblokir: data tetap hidup di memory.
      console.warn('[held-orders] Failed to write localStorage', error)
    }
  }

  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

if (isBrowser()) {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    cache = null
    emit()
  })
}

export function listHeldOrders(): HeldOrder[] {
  return getSnapshot()
}

export function getHeldOrder(id: string): HeldOrder | null {
  return getSnapshot().find((order) => order.id === id) ?? null
}

/** Insert baru atau update in-place kalau `id` sudah ada. */
export function saveHeldOrder(order: HeldOrder): HeldOrder {
  const next = [order, ...getSnapshot().filter((item) => item.id !== order.id)]
  persist(next)
  return order
}

export function removeHeldOrder(id: string): void {
  const current = getSnapshot()
  const next = current.filter((order) => order.id !== id)
  if (next.length === current.length) return
  persist(next)
}

export function nextHeldOrderNumber(): string {
  const now = new Date()
  const ymd = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('')

  const prefix = `HOLD-${ymd}-`
  const used = new Set(
    getSnapshot()
      .map((order) => order.orderNumber)
      .filter((number) => number.startsWith(prefix)),
  )

  let sequence = used.size + 1
  let candidate = `${prefix}${String(sequence).padStart(3, '0')}`

  while (used.has(candidate)) {
    sequence += 1
    candidate = `${prefix}${String(sequence).padStart(3, '0')}`
  }

  return candidate
}

export function useHeldOrders(): HeldOrder[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)
}
