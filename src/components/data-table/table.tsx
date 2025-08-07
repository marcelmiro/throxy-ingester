'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Table as ShadTable,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import DataTableHeader from './header'

type CompanyRow = {
  company: string
  domain: string
  city: string
  country: string
  employeeSize: number
}

const mockData: CompanyRow[] = [
  {
    company: 'Acme Inc.',
    domain: 'acme.com',
    city: 'San Francisco',
    country: 'United States',
    employeeSize: 1250,
  },
  {
    company: 'Globex',
    domain: 'globex.co',
    city: 'London',
    country: 'United Kingdom',
    employeeSize: 480,
  },
  {
    company: 'Initech',
    domain: 'initech.io',
    city: 'Austin',
    country: 'United States',
    employeeSize: 210,
  },
  {
    company: 'Umbrella Corp',
    domain: 'umbrella.org',
    city: 'Berlin',
    country: 'Germany',
    employeeSize: 3200,
  },
  {
    company: 'Soylent',
    domain: 'soylent.net',
    city: 'Toronto',
    country: 'Canada',
    employeeSize: 95,
  },
]

const columns: ColumnDef<CompanyRow>[] = [
  {
    accessorKey: 'company',
    header: 'Company',
    cell: ({ row }) => row.original.company,
  },
  {
    accessorKey: 'domain',
    header: 'Domain',
    cell: ({ row }) => row.original.domain,
  },
  {
    accessorKey: 'city',
    header: 'City',
    cell: ({ row }) => row.original.city,
  },
  {
    accessorKey: 'country',
    header: 'Country',
    cell: ({ row }) => row.original.country,
  },
  {
    accessorKey: 'employeeSize',
    header: 'Employee size',
    cell: ({ row }) => row.original.employeeSize,
  },
]

export default function CompaniesTable() {
  const table = useReactTable({
    data: mockData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className="space-y-2">
      <DataTableHeader />
      <ShadTable>
        <TableCaption>Company directory</TableCaption>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}

          {table.getRowModel().rows.length === 0 && (
            <TableRow>
              <TableCell className="mx-auto py-8 text-center" colSpan={100}>
                No records found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </ShadTable>
    </div>
  )
}
