import { sql } from 'drizzle-orm'
import { pgTable, uniqueIndex } from 'drizzle-orm/pg-core'

export const companies = pgTable(
  'companies',
  (t) => ({
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    name: t.text().notNull(),
    domain: t.text(),
    city: t.text(),
    country: t.text().notNull(),
    employeeSize: t.text().notNull(),
    raw: t.jsonb().notNull(),
  }),
  (t) => [
    // Unique slug for company name, normalizing case and punctuation
    uniqueIndex('companies_slug_idx').on(
      sql`(trim(both '-' from regexp_replace(regexp_replace(lower(${t.name}), '[^a-z0-9]+', '-', 'g'), '-{2,}', '-', 'g')))`
    ),
  ]
)
