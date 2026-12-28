import * as React from 'react'
import { Check, ChevronDown } from 'lucide-react'
import {
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
} from 'libphonenumber-js'
import type { CountryCode } from 'libphonenumber-js'
import { cn } from 'cn'

const POPULAR_COUNTRIES: CountryCode[] = [
  'ID',
  'SG',
  'MY',
  'TH',
  'PH',
  'VN',
  'JP',
  'KR',
  'CN',
  'AU',
  'US',
  'GB',
]

function getRegionName(code: CountryCode): string {
  try {
    const displayNames = new Intl.DisplayNames(['en'], { type: 'region' })
    return displayNames.of(code) ?? code
  } catch {
    return code
  }
}

interface CountryOption {
  code: CountryCode
  name: string
  dialCode: string
}

const ALL_COUNTRIES: CountryOption[] = getCountries().map((code) => ({
  code,
  name: getRegionName(code),
  dialCode: getCountryCallingCode(code),
}))

const POPULAR_SET = new Set<CountryCode>(POPULAR_COUNTRIES)

const POPULAR_OPTIONS: CountryOption[] = POPULAR_COUNTRIES.map((code) =>
  ALL_COUNTRIES.find((c) => c.code === code),
).filter((c): c is CountryOption => Boolean(c))

const OTHER_OPTIONS: CountryOption[] = ALL_COUNTRIES.filter(
  (c) => !POPULAR_SET.has(c.code),
).sort((a, b) => a.name.localeCompare(b.name))

const BY_DIAL_CODE_DESC = [...ALL_COUNTRIES].sort(
  (a, b) => b.dialCode.length - a.dialCode.length,
)

function extractNationalDigits(value: string, country: CountryCode): string {
  if (!value) return ''
  const prefix = `+${getCountryCallingCode(country)}`
  if (value.startsWith(prefix)) {
    return value.slice(prefix.length).replace(/\D/g, '')
  }
  const parsed = parsePhoneNumberFromString(value)
  if (parsed?.nationalNumber) return parsed.nationalNumber
  return value.replace(/\D/g, '')
}

export interface PhoneInputProps {
  value: string
  onChange: (value: string) => void
  defaultCountry?: CountryCode
  placeholder?: string
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  showValidation?: boolean
}

export function PhoneInput({
  value,
  onChange,
  defaultCountry = 'ID',
  placeholder,
  disabled = false,
  id,
  name,
  className,
  showValidation = true,
}: PhoneInputProps) {
  const [country, setCountry] = React.useState<CountryCode>(() => {
    if (value) {
      const parsed = parsePhoneNumberFromString(value)
      if (parsed?.country) return parsed.country
    }
    return defaultCountry
  })
  const [touched, setTouched] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const dropdownRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!value) return
    setCountry((prev) => {
      if (value.startsWith(`+${getCountryCallingCode(prev)}`)) return prev
      const parsed = parsePhoneNumberFromString(value)
      return parsed?.country ?? prev
    })
  }, [value])

  // Tutup dropdown kalau klik di luar atau tekan Escape
  React.useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const dialCode = getCountryCallingCode(country)
  const nationalDigits = extractNationalDigits(value, country)
  const isInvalid = Boolean(value) && !isValidPhoneNumber(value, country)
  const hasError = showValidation && touched && isInvalid

  const handleCountryChange = (nextCountry: CountryCode) => {
    setCountry(nextCountry)
    setOpen(false)
    if (nationalDigits) {
      onChange(`+${getCountryCallingCode(nextCountry)}${nationalDigits}`)
    }
  }

  const handleNumberChange = (raw: string) => {
    const trimmed = raw.trim()

    if (trimmed.startsWith('+')) {
      const parsed = parsePhoneNumberFromString(trimmed)
      if (parsed?.country) {
        setCountry(parsed.country)
        const digits = parsed.nationalNumber.replace(/^0+/, '')
        onChange(
          digits ? `+${getCountryCallingCode(parsed.country)}${digits}` : '',
        )
        return
      }

      const stripped = trimmed.slice(1).replace(/\D/g, '')
      const matched = BY_DIAL_CODE_DESC.find((c) =>
        stripped.startsWith(c.dialCode),
      )
      if (matched) {
        setCountry(matched.code)
        const rest = stripped.slice(matched.dialCode.length).replace(/^0+/, '')
        onChange(rest ? `+${matched.dialCode}${rest}` : '')
        return
      }
    }

    const digits = raw.replace(/\D/g, '').replace(/^0+/, '')
    onChange(digits ? `+${dialCode}${digits}` : '')
  }

  const resolvedPlaceholder =
    placeholder ?? (country === 'ID' ? '81234567890' : 'Phone number')

  const renderOption = (c: CountryOption) => {
    const isSelected = c.code === country
    return (
      <button
        key={c.code}
        type="button"
        role="option"
        aria-selected={isSelected}
        onClick={() => handleCountryChange(c.code)}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors hover:bg-accent hover:text-accent-foreground',
          isSelected && 'bg-accent/60 font-semibold',
        )}
      >
        <span className="truncate">
          {c.name}{' '}
          <span className="tabular-nums text-muted-foreground">
            (+{c.dialCode})
          </span>
        </span>
        {isSelected && <Check className="size-3.5 shrink-0" />}
      </button>
    )
  }

  return (
    <div className="space-y-1">
      {/* overflow-hidden dihapus agar dropdown tidak terpotong */}
      <div
        className={cn(
          'relative flex h-10 w-full items-center rounded-xl border border-border bg-card text-sm shadow-xs transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
          hasError &&
          'border-destructive focus-within:border-destructive focus-within:ring-destructive/20',
          disabled && 'cursor-not-allowed bg-input/50 opacity-50',
          className,
        )}
      >
        <div ref={dropdownRef} className="relative flex h-full shrink-0 items-center">
          <button
            type="button"
            aria-label="Country code"
            aria-haspopup="listbox"
            aria-expanded={open}
            disabled={disabled}
            onClick={() => setOpen((prev) => !prev)}
            className="flex h-full cursor-pointer items-center gap-1 rounded-l-xl pl-3 pr-2 text-xs font-semibold tabular-nums text-foreground outline-none disabled:cursor-not-allowed"
          >
            {/* <span>{country}</span> */}
            <span className="text-muted-foreground">+{dialCode}</span>
            <ChevronDown
              className={cn(
                'size-3.5 text-muted-foreground transition-transform',
                open && 'rotate-180',
              )}
            />
          </button>

          {open && (
            <div
              role="listbox"
              aria-label="Select country"
              className="absolute left-0 top-full z-50 mt-1.5 max-h-60 w-64 overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-lg"
            >
              {POPULAR_OPTIONS.map(renderOption)}
              <div className="my-1 h-px bg-border" aria-hidden="true" />
              {OTHER_OPTIONS.map(renderOption)}
            </div>
          )}
        </div>

        <div className="h-5 w-px shrink-0 bg-border" aria-hidden="true" />

        <input
          id={id}
          name={name}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          disabled={disabled}
          value={nationalDigits}
          placeholder={resolvedPlaceholder}
          aria-invalid={hasError || undefined}
          onChange={(e) => handleNumberChange(e.target.value)}
          onBlur={() => setTouched(true)}
          required
          className="h-full min-w-0 flex-1 rounded-r-xl bg-transparent px-3 text-sm tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </div>

      {hasError && (
        <p className="text-[11px] font-medium text-destructive">
          Invalid phone number for {getRegionName(country)} (+{dialCode}).
        </p>
      )}
    </div>
  )
}
