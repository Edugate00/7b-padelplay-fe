import { useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { salesOrderApi } from './api'

export const getApiErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.message ?? error.message
    }
    return error instanceof Error ? error.message : 'Something went wrong!'
}

export const useCreateSalesOrder = () =>
    useMutation({ mutationFn: salesOrderApi.createSalesOrder })