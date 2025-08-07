'use client'

import { CheckIcon, ChevronDown } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export type ComboboxItem = { label: string; value: string; key?: string }

interface Props {
  name?: string
  value: string
  onChange(this: void, value: string): void
  items: ComboboxItem[]
  placeholder: string
  searchPlaceholder?: string
  notFoundText?: string
  containerClassName?: string
  buttonClassName?: string
  itemContainerClassName?: string
  align?: React.ComponentProps<typeof PopoverContent>['align']
  allowDeselect?: boolean
  contentWidthAsTrigger?: boolean
  required?: boolean
  showValueAsLabel?: boolean
  disabled?: boolean
}

export function Combobox({
  name,
  value,
  onChange,
  items,
  placeholder = '',
  searchPlaceholder = 'Search',
  notFoundText = 'No items found',
  containerClassName,
  buttonClassName,
  itemContainerClassName,
  align,
  allowDeselect = true,
  contentWidthAsTrigger = true,
  required = false,
  showValueAsLabel = false,
  disabled = false,
}: Props) {
  const [open, setOpen] = useState(false)
  const selectedValue =
    (showValueAsLabel
      ? value
      : value && items.find((i) => i.value === value)?.label) || null

  return (
    <span
      className={cn(
        'relative inline-flex w-full self-baseline',
        containerClassName
      )}
    >
      {required && (
        <input
          className="sr-only bottom-0 h-full w-full"
          id={name}
          name={name}
          // biome-ignore lint/complexity/noVoid: ignore
          onChange={() => void {}}
          required
          tabIndex={-1}
          type="text"
          value={value}
        />
      )}

      <Popover onOpenChange={setOpen} open={open}>
        <PopoverTrigger asChild>
          <Button
            aria-expanded={open}
            className={cn(
              'w-full justify-between border border-input bg-input/30 font-light font-sans',
              buttonClassName
            )}
            disabled={disabled}
            tabIndex={0}
            type="button"
            variant="secondary"
          >
            <span
              className={cn(
                'overflow-hidden truncate',
                !selectedValue && 'text-muted-foreground'
              )}
            >
              {selectedValue || placeholder}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align={align}
          className={cn(
            'p-0',
            contentWidthAsTrigger && 'popover-content-width-same-as-its-trigger'
          )}
          sticky="always"
        >
          <Command>
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList>
              <CommandEmpty>{notFoundText}</CommandEmpty>
              <CommandGroup
                className={cn('overflow-y-auto', itemContainerClassName)}
              >
                {items.map((item) => (
                  <CommandItem
                    key={item.key || item.value}
                    keywords={[item.label]}
                    onSelect={(newValue: string) => {
                      onChange(
                        allowDeselect && newValue === value ? '' : newValue
                      )
                      setOpen(false)
                    }}
                    value={item.value}
                  >
                    <CheckIcon
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === item.value ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </span>
  )
}
