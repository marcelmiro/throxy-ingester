'use client'

import { RefreshCcw } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'
import type z from 'zod'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { countries, employeeSizes } from '@/data'
import { cn } from '@/lib/utils'
import type { companyFilterSchema } from '@/validation'
import { buttonVariants } from '../ui/button'
import Spinner from '../ui/spinner'

export default function DataTableHeader(props: {
  filters: z.infer<typeof companyFilterSchema>
}) {
  const [country, setCountry] = useState(props.filters.country || '')
  const [employeeSize, setEmployeeSize] = useState(
    props.filters.employee_size || ''
  )
  const [domain, setDomain] = useState(props.filters.domain || '')

  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const countryItems = useMemo(
    () => countries.map((c) => ({ label: c.name, value: c.name })),
    []
  )

  function setFilter(name: string, value: string) {
    const next = new URLSearchParams(searchParams.toString())
    if (value) {
      next.set(name, value)
    } else {
      next.delete(name)
    }
    startTransition(() => {
      router.replace(`${pathname}?${next.toString()}`)
    })
  }

  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <div>
          <Combobox
            align="start"
            allowDeselect
            items={countryItems}
            onChange={(v) => {
              setCountry(v)
              setFilter('country', v)
            }}
            placeholder="Country"
            searchPlaceholder="Search countries"
            value={country}
          />
        </div>

        <div>
          <Select
            onValueChange={(v) => {
              setEmployeeSize(v)
              setFilter('employee_size', v)
            }}
            value={employeeSize}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Employee size" />
            </SelectTrigger>
            <SelectContent>
              {employeeSizes.map((size) => (
                <SelectItem key={size} value={size}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Input
            aria-label="Domain"
            onBlur={() => setFilter('domain', domain)}
            onChange={(e) => setDomain(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setFilter('domain', domain)
              }
            }}
            placeholder="Domain"
            type="text"
            value={domain}
          />
        </div>

        {(isPending ||
          Object.values(props.filters).some((v) => !!v?.trim())) && (
          <button
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'h-10 w-10 cursor-pointer p-2.5'
            )}
            disabled={isPending}
            onClick={() => {
              setCountry('')
              setEmployeeSize('')
              setDomain('')

              const url = new URL(window.location.href)
              url.searchParams.delete('country')
              url.searchParams.delete('employee_size')
              url.searchParams.delete('domain')
              startTransition(() => {
                router.replace(url.toString())
              })
            }}
            type="button"
          >
            {isPending ? <Spinner /> : <RefreshCcw />}
          </button>
        )}
      </div>

      <IngestButton />
    </div>
  )
}

function IngestButton() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const dragCounterRef = useRef(0)

  const router = useRouter()

  useEffect(() => {
    const onDragEnter = (event: DragEvent) => {
      event.preventDefault()
      dragCounterRef.current += 1
      setIsDragging(true)
    }
    const onDragOver = (event: DragEvent) => {
      event.preventDefault()
    }
    const onDragLeave = () => {
      dragCounterRef.current = Math.max(0, dragCounterRef.current - 1)
      if (dragCounterRef.current === 0) {
        setIsDragging(false)
      }
    }
    const onDrop = (event: DragEvent) => {
      event.preventDefault()
      dragCounterRef.current = 0
      setIsDragging(false)
    }

    window.addEventListener('dragenter', onDragEnter)
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('dragleave', onDragLeave)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragenter', onDragEnter)
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('dragleave', onDragLeave)
      window.removeEventListener('drop', onDrop)
    }
  }, [])

  return (
    <div>
      <input
        accept=".csv,text/csv"
        className="hidden"
        onChange={async (e) => {
          e.preventDefault()
          try {
            const file = e.target.files?.[0]
            if (file) {
              await toast
                .promise(uploadFile(file), {
                  loading: 'Uploading file...',
                  success: 'Data ingested successfully',
                  error: 'Upload failed',
                })
                .unwrap()

              router.refresh()
            }
          } finally {
            e.target.value = ''
          }
        }}
        ref={fileInputRef}
        type="file"
      />
      <button
        className={cn(
          'inline-flex h-full cursor-pointer items-center justify-center rounded-md border-2 bg-foreground px-3 py-2 font-medium text-[13px] text-background shadow-sm transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2',
          isDragging
            ? 'border-foreground/60 border-dashed bg-foreground/10 text-foreground'
            : 'border-transparent'
        )}
        onClick={() => fileInputRef.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault()
          dragCounterRef.current += 1
          setIsDragging(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          event.dataTransfer.dropEffect = 'copy'
        }}
        onDrop={async (event) => {
          event.preventDefault()
          dragCounterRef.current = 0
          setIsDragging(false)

          const file = event.dataTransfer?.files?.[0]
          if (file) {
            await toast
              .promise(uploadFile(file), {
                loading: 'Uploading file...',
                success: 'Data ingested successfully',
                error: 'Upload failed',
              })
              .unwrap()

            router.refresh()
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            fileInputRef.current?.click()
          }
        }}
        type="button"
      >
        Ingest data
      </button>
    </div>
  )
}

async function uploadFile(file: File) {
  const form = new FormData()
  form.append('file', file)

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: form,
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    const message = errorBody?.error ?? 'Upload failed'
    throw new Error(message)
  }

  return (await response.json()) as Record<string, unknown>[]
}
