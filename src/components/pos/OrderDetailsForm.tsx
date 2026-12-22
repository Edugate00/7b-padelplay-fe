import { UserSearch } from 'lucide-react'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { SalesType } from '@/types/salesType'
import type { TableInformation } from '@/types/table'

const fieldLabel = 'text-xs font-semibold text-muted-foreground'
const fieldControl = 'h-10 rounded-xl bg-card border-border text-sm shadow-xs'
const nativeSelect = `${fieldControl} w-full border px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring`

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className={fieldLabel}>{label}</label>
      {children}
    </div>
  )
}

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
          />
        </div>
      </Field>

      <Field label="Customer Phone Number">
        <Input
          type="tel"
          inputMode="tel"
          value={customerPhone}
          onChange={(e) => onCustomerPhoneChange(e.target.value)}
          placeholder="0812xxxxxxxx"
          className={`${fieldControl} pr-28`}
        />
      </Field>

      <Field label="Table">
        <select
          value={tableNumber}
          onChange={(e) => onTableNumberChange(e.target.value)}
          className={nativeSelect}
        >
          <option value="">Select table</option>
          {tables.map((table) => (
            <option key={table.tableCode} value={table.tableCode}>
              {table.tableInformation} ({table.tableCode})
            </option>
          ))}
        </select>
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
          <Input placeholder="Enter Voucher" className={`${fieldControl} flex-1 min-w-0`} />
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
