import { pgTable } from 'drizzle-orm/pg-core'

export const data = pgTable('data', (t) => ({
  id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
  company: t.text().notNull(),
  domain: t.text().notNull(),
  city: t.text().notNull(),
  country: t.text().notNull(),
  employeeSize: t.text().notNull(),
}))
