import { useEffect, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'

import { Button } from '@/components/ui/button'
import { getApiErrorMessage } from '#/hooks/use-create-sales-order'
import { useQrisPayment } from '#/hooks/use-qris-payment'

interface QrisPaymentProps {
    salesDocument?: string | null
    onPaid: (amount: number) => void
}

export function QrisPayment({ salesDocument, onPaid }: QrisPaymentProps) {
    const { charge, status } = useQrisPayment(salesDocument)
    const paidRef = useRef(false)

    useEffect(() => {
        if (status !== 'settlement' || !charge.data || paidRef.current) return
        paidRef.current = true
        onPaid(Number(charge.data.gross_amount))
    }, [status, charge.data, onPaid])

    // URL untuk ditempel di simulator sandbox
    // useEffect(() => {
    //     if (import.meta.env.DEV && charge.data?.actions) {
    //         console.log('QRIS actions', charge.data.actions)
    //     }
    // }, [charge.data])

    if (charge.isError) {
        return (
            <div className="space-y-3 text-center">
                <p className="text-xs text-red-600">{getApiErrorMessage(charge.error)}</p>
                <Button type="button" variant="outline" size="sm" onClick={() => charge.refetch()}>
                    Try again
                </Button>
            </div>
        )
    }

    if (!charge.data) {
        return <p className="text-xs text-muted-foreground">Generating QRIS...</p>
    }

    if (status === 'expire' || status === 'cancel' || status === 'deny') {
        return <p className="text-xs text-red-600">Payment {status}. QR can no longer be used.</p>
    }

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="p-3 bg-white rounded-2xl border-2 border-primary">
                <QRCodeSVG value={charge.data.qr_string} size={176} />
            </div>
            <p className="text-lg font-bold tabular-nums">
                Rp {Number(charge.data.gross_amount).toLocaleString('id-ID')}
            </p>
            <p className="text-xs text-muted-foreground">
                Waiting for payment... Expires {charge.data.expiry_time}
            </p>
        </div>
    )
}