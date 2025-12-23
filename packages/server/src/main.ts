import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'

import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify'
import { createContext } from './context'
import { appRouter } from './router'

const fastify = Fastify({
  logger: true
})

if (!process.env.CORS_ORIGIN) {
  throw new Error('CORS_ORIGIN not defined')
}

fastify.register(cors, {
  origin: process.env.CORS_ORIGIN
})

fastify.register(fastifyTRPCPlugin, {
  prefix: '/trpc',
  trpcOptions: {
    router: appRouter,
    createContext,
  }
});

fastify.get('/', () => {
  return { hello: 'world' }
})

try {
  if (!process.env.PORT) {
    throw new Error('PORT not defined')
  }
  await fastify.listen({ port: Number(process.env.PORT) })
} catch (err) {
  fastify.log.error(err)
  process.exit(1)
}
