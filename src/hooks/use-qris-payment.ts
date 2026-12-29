import { useQuery } from '@tanstack/react-query'
import { paymentApi } from './api'

const FINAL_STATUS = ['settlement', 'expire', 'cancel', 'deny']

export function useQrisPayment(salesDocument?: string | null) {
    // Charge cukup sekali per SO: order_id yang sama ditolak Midtrans
    const charge = useQuery({
        queryKey: ['qris-charge', salesDocument],
        queryFn: () => paymentApi.createQris(salesDocument!),
        enabled: !!salesDocument,
        staleTime: Infinity,
        gcTime: 30 * 60 * 1000,
        retry: false,
    })

    const status = useQuery({
        queryKey: ['qris-status', salesDocument],
        queryFn: () => paymentApi.getQrisStatus(salesDocument!),
        enabled: !!charge.data,
        gcTime: 0,
        refetchInterval: (query) =>
            FINAL_STATUS.includes(query.state.data ?? '') ? false : 3000,
    })

    return { charge, status: status.data }
}