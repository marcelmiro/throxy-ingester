import type { SearchParams } from 'next/dist/server/request/search-params'
import { Suspense } from 'react'
import DataTableHeader from '@/components/data-table/header'
import { env } from '@/env'
import type { companies as companyTable } from '@/server/db/schema'
import { companyFilterSchema } from '@/validation'
import CompaniesTable from '../components/data-table/table'

export default async function Home(props: {
  searchParams: Promise<SearchParams>
}) {
  const filterResult = await companyFilterSchema.safeParseAsync(
    await props.searchParams
  )
  const filters = filterResult.success ? filterResult.data : {}

  return (
    <div className="container mx-auto max-w-5xl p-8">
      <h1 className="mb-8 font-semibold text-2xl">Throxy Ingester</h1>

      <main>
        <Suspense>
          <DataTableHeader filters={filters} />
        </Suspense>
        <TableContent filters={filters} />
      </main>
    </div>
  )
}

async function TableContent(props: { filters: Record<string, string> }) {
  const res = await fetch(
    `${env.NEXT_PUBLIC_BASE_URL}/api/companies?${new URLSearchParams(props.filters)}`
  )

  if (!res.ok) {
    return <p>{await res.text().catch(() => 'Error fetching data')}</p>
  }

  const data = (await res.json()) as (typeof companyTable.$inferSelect)[]

  return <CompaniesTable data={data} />
}
