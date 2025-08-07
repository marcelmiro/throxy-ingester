'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export default function DataTableHeader() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const dragCounterRef = useRef(0)

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const _file = event.target.files?.[0]
    // Mocked: no-op for now
    event.target.value = ''
    alert('File selected')
  }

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
    <div className="mb-2 flex items-center justify-end">
      <input
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleFileSelected}
        ref={fileInputRef}
        type="file"
      />
      <button
        className={cn(
          'inline-flex cursor-pointer items-center justify-center rounded-md border-2 bg-foreground px-3 py-2 font-medium text-background text-sm shadow-sm transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2',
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
        onDrop={(event) => {
          event.preventDefault()
          dragCounterRef.current = 0
          setIsDragging(false)
          const file = event.dataTransfer?.files?.[0]
          if (file) {
            // Mocked: no-op for now
            alert('File dropped')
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
