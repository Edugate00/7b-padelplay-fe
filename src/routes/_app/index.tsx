import { createFileRoute } from '@tanstack/react-router'

import { PosTerminal } from '@/components/pos/PosTerminal'

export const Route = createFileRoute('/_app/')({
  head: () => ({ meta: [{ title: 'Cashier Catalog · 7B Coffee POS' }] }),
  validateSearch: (
    search: Record<string, unknown>,
  ): { resume?: string; checkout?: 1 } => ({
    resume:
      typeof search.resume === 'string' && search.resume
        ? search.resume
        : undefined,
    checkout:
      search.checkout === 1 || search.checkout === '1' ? 1 : undefined,
  }),
  component: PosTerminal,
})
