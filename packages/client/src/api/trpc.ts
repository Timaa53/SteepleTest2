import type { AppRouter } from '../../../server/src/router'
import { createTRPCProxyClient, httpBatchLink } from '@trpc/client'

export const trpcClient = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'http://localhost:3000/trpc',
    }),
  ],
});