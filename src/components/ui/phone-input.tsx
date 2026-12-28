import * as React from 'react'
import { ChevronDown } from 'lucide-react'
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

// Sorted longest dial code first so prefix matching picks e.g. +673 before +6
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
  /** E.164 formatted phone string (e.g. "+6281234567890") or "" when empty. */
  value: string
  onChange: (value: string) => void
  defaultCountry?: CountryCode
  placeholder?: string
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  /** Show inline validation hint after blur when value is non-empty and invalid. */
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

  // Sync selected country when an external E.164 value (e.g. resumed order)
  // has a different dial code than the currently selected country.
  React.useEffect(() => {
    if (!value) return
    setCountry((prev) => {
      if (value.startsWith(`+${getCountryCallingCode(prev)}`)) return prev
      const parsed = parsePhoneNumberFromString(value)
      return parsed?.country ?? prev
    })
  }, [value])

  const dialCode = getCountryCallingCode(country)
  const nationalDigits = extractNationalDigits(value, country)
  const isInvalid = Boolean(value) && !isValidPhoneNumber(value, country)
  const hasError = showValidation && touched && isInvalid

  const handleCountryChange = (nextCountry: CountryCode) => {
    setCountry(nextCountry)
    if (nationalDigits) {
      onChange(`+${getCountryCallingCode(nextCountry)}${nationalDigits}`)
    }
  }

  const handleNumberChange = (raw: string) => {
    const trimmed = raw.trim()

    // Support pasting full international numbers like "+65 9123 4567".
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

    // Keep digits only and strip leading 0 so "0812..." becomes "+62812...".
    const digits = raw.replace(/\D/g, '').replace(/^0+/, '')
    onChange(digits ? `+${dialCode}${digits}` : '')
  }

  const resolvedPlaceholder =
    placeholder ?? (country === 'ID' ? '81234567890' : 'Phone number')

  return (
    <div className="space-y-1">
      <div
        className={cn(
          'flex h-10 w-full items-center overflow-hidden rounded-xl border border-border bg-card text-sm shadow-xs transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
          hasError &&
          'border-destructive focus-within:border-destructive focus-within:ring-destructive/20',
          disabled && 'cursor-not-allowed bg-input/50 opacity-50',
          className,
        )}
      >
        <div className="relative flex h-full shrink-0 items-center">
          <div className="pointer-events-none flex items-center gap-1 pl-3 pr-2 text-xs font-semibold tabular-nums text-foreground">
            <span>{country}</span>
            <span className="text-muted-foreground">+{dialCode}</span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </div>
          <select
            aria-label="Country code"
            value={country}
            disabled={disabled}
            onChange={(e) => handleCountryChange(e.target.value as CountryCode)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          >
            {POPULAR_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} (+{c.dialCode})
              </option>
            ))}
            <option disabled value="__sep__">
              ──────────
            </option>
            {OTHER_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} (+{c.dialCode})
              </option>
            ))}
          </select>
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
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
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
