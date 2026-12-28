import { Check, ChevronDown, UserSearch } from 'lucide-react'
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PhoneInput } from '@/components/ui/phone-input'
import type { SalesType } from '@/types/salesType'
import type { TableInformation } from '@/types/table'

const fieldLabel = 'text-xs font-semibold text-muted-foreground'
const fieldControl = 'h-10 rounded-xl bg-card border-border text-sm shadow-xs'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className={fieldLabel}>{label}</label>
      {children}
    </div>
  )
}

interface TableSelectProps {
  value: string
  tables: TableInformation[]
  onChange: (value: string) => void
}

const TableSelect = memo(function TableSelect({
  value,
  tables,
  onChange,
}: TableSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
        setSearch('')
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const selectedTable = useMemo(
    () => tables.find((t) => t.tableCode === value),
    [tables, value],
  )

  const filteredTables = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return tables
    return tables.filter(
      (t) =>
        t.tableInformation.toLowerCase().includes(q) ||
        t.tableCode.toLowerCase().includes(q),
    )
  }, [tables, search])

  const handleSelect = (nextValue: string) => {
    onChange(nextValue)
    setOpen(false)
    setSearch('')
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`${fieldControl} flex w-full items-center justify-between gap-2 border px-3 text-left outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50`}
      >
        <span
          className={
            selectedTable
              ? 'truncate text-foreground'
              : 'truncate text-muted-foreground'
          }
        >
          {selectedTable
            ? `${selectedTable.tableInformation} (${selectedTable.tableCode})`
            : 'Select table'}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-muted-foreground ${open ? 'rotate-180' : ''
            }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select table"
          className="absolute left-0 top-full z-50 mt-1.5 w-full overflow-hidden rounded-xl border border-border bg-card shadow-md"
        >
          <div className="border-b border-border p-1.5">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search table..."
              className="w-full rounded-lg bg-muted/50 px-2.5 py-1.5 text-xs outline-none placeholder:text-muted-foreground"
              autoFocus
            />
          </div>

          <div className="max-h-52 overflow-y-auto p-1">
            {!search.trim() && (
              <button
                type="button"
                role="option"
                aria-selected={value === ''}
                onClick={() => handleSelect('')}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-accent hover:text-accent-foreground ${value === ''
                  ? 'bg-accent/60 font-semibold text-muted-foreground'
                  : 'text-muted-foreground'
                  }`}
              >
                <span>Select table</span>
                {value === '' && <Check className="size-3.5 shrink-0" />}
              </button>
            )}

            {filteredTables.map((table) => {
              const isSelected = table.tableCode === value
              return (
                <button
                  key={table.tableCode}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(table.tableCode)}
                  style={{
                    contentVisibility: 'auto',
                    containIntrinsicSize: '0 32px',
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-accent hover:text-accent-foreground ${isSelected ? 'bg-accent/60 font-semibold' : ''
                    }`}
                >
                  <span className="truncate">
                    {table.tableInformation}{' '}
                    <span className="tabular-nums text-muted-foreground">
                      ({table.tableCode})
                    </span>
                  </span>
                  {isSelected && <Check className="size-3.5 shrink-0" />}
                </button>
              )
            })}

            {filteredTables.length === 0 && (
              <p className="px-2.5 py-3 text-center text-xs text-muted-foreground">
                No table found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
})

interface OrderDetailsFormProps {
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
}

export function OrderDetailsForm({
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
}: OrderDetailsFormProps) {
  return (
    <div className="space-y-3 border-t border-border pt-4">
      <Field label="Sales type">
        <div className="flex flex-wrap gap-1.5">
          {salesTypes.map((t) => {
            const label = t.salesType
            const isSelected = salesType === label
            return (
              <Badge
                key={t.salesGroup}
                role="button"
                tabIndex={0}
                variant={isSelected ? 'default' : 'outline'}
                onClick={() => onSalesTypeChange(label)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSalesTypeChange(label)
                  }
                }}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${isSelected
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-foreground/80 border-border hover:bg-muted'
                  }`}
              >
                {label}
              </Badge>
            )
          })}
        </div>
      </Field>

      <Field label="Customer Name">
        <div className="relative">
          <UserSearch className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/70" />
          <Input
            value={customerName}
            onChange={(e) => onCustomerNameChange(e.target.value)}
            className={`${fieldControl} pl-10`}
            required
          />
        </div>
      </Field>

      <Field label="Customer Phone Number">
        <PhoneInput
          value={customerPhone}
          onChange={onCustomerPhoneChange}
          defaultCountry="ID"
        />
      </Field>

      <Field label="Table">
        <TableSelect
          value={tableNumber}
          tables={tables}
          onChange={onTableNumberChange}
        />
      </Field>

      <Field label="Email">
        <div className="flex gap-2">
          <Input
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="Enter Email"
            className={`${fieldControl} flex-1 min-w-0`}
          />
          <Button
            type="button"
            variant="secondary"
            className="h-10 rounded-xl px-4 text-xs font-semibold"
          >
            Apply
          </Button>
        </div>
      </Field>

      <Field label="Voucher">
        <div className="flex gap-2">
          <Input
            placeholder="Enter Voucher"
            className={`${fieldControl} flex-1 min-w-0`}
          />
          <Button
            type="button"
            variant="secondary"
            className="h-10 rounded-xl px-4 text-xs font-semibold"
          >
            Apply
          </Button>
        </div>
      </Field>
    </div>
  )
}
