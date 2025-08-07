'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { companies as companyTable } from '@/server/db/schema'

const columns: ColumnDef<Company>[] = [
  {
    accessorKey: 'company',
    header: 'Company',
    cell: ({ row }) => row.original.name,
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

export default function CompaniesTable(props: { data: Company[] }) {
  const table = useReactTable({
    data: props.data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <Table>
      <TableCaption>
        Showing {props.data.length}{' '}
        {props.data.length === 1 ? 'company' : 'companies'}
      </TableCaption>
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
    </Table>
  )
}

type Company = typeof companyTable.$inferSelect
