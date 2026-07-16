'use client'

import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <label className='relative block min-w-0 flex-1'>
      <Search className='pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
      <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className='pl-8' />
    </label>
  )
}
