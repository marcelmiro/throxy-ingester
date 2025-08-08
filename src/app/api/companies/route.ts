import { NextResponse } from 'next/server'

import { db } from '@/server/db'
import { companyFilterSchema } from '@/validation'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const filterResult = await companyFilterSchema.safeParseAsync(
      Object.fromEntries(searchParams)
    )

    const filters = filterResult.success ? filterResult.data : {}

    const data = await db.query.companies.findMany({
      where: (t, { and, eq, ilike }) =>
        and(
          filters.country
            ? ilike(t.country, `%${filters.country}%`)
            : undefined,
          filters.employee_size
            ? eq(t.employeeSize, filters.employee_size)
            : undefined,
          filters.domain ? ilike(t.domain, `%${filters.domain}%`) : undefined
        ),
      orderBy: (t, { asc }) => asc(t.id),
      columns: {
        name: true,
        domain: true,
        city: true,
        country: true,
        employeeSize: true,
      },
    })

    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unexpected error' },
      { status: 500 }
    )
  }
}
