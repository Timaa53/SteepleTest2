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
if (!process.env.PORT) {
  throw new Error('PORT not defined in .env')
}

fastify.register(cors, {
  origin: process.env.CORS_ORIGIN,
  credentials: true,
})

fastify.register(fastifyTRPCPlugin, {
  prefix: '/trpc',
  trpcOptions: {
    router: appRouter,
    createContext,
  }
});

fastify.get('/', () => {
  return {
    status: 'OK',
    message: 'Server is running'
   }
})

const start = async () => {
  try {
    const port = Number(process.env.PORT);
    
    await fastify.listen({ 
        port, 
        host: '0.0.0.0'
    });
    
    console.log(`Server listening on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start();