import { db } from './db/index'

export const createContext = () => ({
  db,
})

export type Context = Awaited<ReturnType<typeof createContext>>