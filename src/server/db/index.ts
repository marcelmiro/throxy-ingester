import { drizzle } from 'drizzle-orm/postgres-js'
import { env } from '@/env'
// biome-ignore lint/performance/noNamespaceImport: ignore
import * as schema from './schema'

export const db = drizzle(env.DATABASE_URL, {
  schema,
  casing: 'snake_case',
  logger: false,
})
