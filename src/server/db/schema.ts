import { pgTable } from 'drizzle-orm/pg-core'

export const companies = pgTable('companies', (t) => ({
  id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
  name: t.text().notNull(),
  domain: t.text().notNull(),
  city: t.text().notNull(),
  country: t.text().notNull(),
  employeeSize: t.text().notNull(),
}))
