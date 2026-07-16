'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { Database, Moon, Plus, Search, Settings, Upload } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { UploadDialog } from '@/components/documents/upload-dialog'

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const { setTheme, theme } = useTheme()
  useEffect(() => {
    const handler = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setOpen(true) } }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
  const close = () => setOpen(false)
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-w-lg p-0'>
          <div className='border-b p-3'><Input autoFocus placeholder='Search commands...' /></div>
          <div className='p-2'>
            <CommandLink href='/' icon={<Plus />} label='New chat' onClick={close} />
            <CommandLink href='/history' icon={<Search />} label='Search chat history' onClick={close} />
            <CommandLink href='/knowledge' icon={<Database />} label='Open knowledge base' onClick={close} />
            <button onClick={() => { setUploadOpen(true); close() }} className='flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted'><Upload className='size-4' />Upload document</button>
            <CommandLink href='/settings' icon={<Settings />} label='Open settings' onClick={close} />
            <button onClick={() => { setTheme(theme === 'dark' ? 'light' : 'dark'); close() }} className='flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted'><Moon className='size-4' />Toggle theme</button>
          </div>
        </DialogContent>
      </Dialog>
      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />
    </>
  )
}

function CommandLink({ href, icon, label, onClick }: { href: string; icon: React.ReactNode; label: string; onClick: () => void }) {
  return <Link href={href} onClick={onClick} className='flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted'>{icon}{label}</Link>
}
