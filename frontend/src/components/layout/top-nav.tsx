'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, Moon, Search, Sun, User } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { APP_NAME } from '@/constants/app'

export function TopNav({ onMenuClick }: { onMenuClick: () => void }) {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  return (
    <div className='flex items-center justify-between border-b bg-background px-4 py-3'>
      <div className='flex items-center gap-2'>
        <Button variant='ghost' size='icon' onClick={() => { onMenuClick(); setOpen(true) }} className='md:hidden' aria-label='Open navigation'><Menu className='h-5 w-5' /></Button>
        <Sheet open={open} onOpenChange={setOpen}><SheetContent side='left' className='w-[280px] p-0'><div className='flex h-full flex-col bg-sidebar'><div className='border-b p-4'><h2 className='text-lg font-semibold'>{APP_NAME}</h2></div><nav className='flex-1 space-y-1 p-4'><Link href='/' className='block rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent'>Chat</Link><Link href='/knowledge' className='block rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent'>Knowledge</Link><Link href='/history' className='block rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent'>History</Link><Link href='/settings' className='block rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent'>Settings</Link></nav></div></SheetContent></Sheet>
        <div className='hidden text-sm font-semibold md:block'>{APP_NAME}</div>
      </div>
      <div className='flex items-center gap-2'><Button variant='outline' size='sm' className='hidden sm:inline-flex'><Search />Search</Button><Button variant='ghost' size='icon-sm' aria-label='Toggle theme' onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun /> : <Moon />}</Button><Button variant='secondary' size='icon-sm' aria-label='User profile'><User /></Button></div>
    </div>
  )
}
