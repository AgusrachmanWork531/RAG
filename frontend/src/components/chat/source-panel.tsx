'use client'

import { Clipboard, ExternalLink, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { SourceReference } from '@/types/chat.types'

export function SourcePanel({ open, onOpenChange, sources }: { open: boolean; onOpenChange: (open: boolean) => void; sources: SourceReference[] }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side='right' className='w-full p-0 sm:max-w-md'>
        <div className='flex h-full flex-col'>
          <SheetHeader className='border-b'><SheetTitle>Sources</SheetTitle><SheetDescription>{sources.length} references found</SheetDescription></SheetHeader>
          <div className='flex-1 space-y-3 overflow-auto p-4'>
            {sources.length === 0 ? <div className='rounded-lg border border-dashed p-6 text-center'><FileText className='mx-auto mb-3 size-8 text-muted-foreground' /><h3 className='font-medium'>No sources selected</h3><p className='mt-1 text-sm text-muted-foreground'>Click a citation or View Sources after an answer appears.</p></div> : sources.map((source) => (
              <Card key={source.id} className='shadow-none'>
                <CardHeader className='pb-2'><CardTitle className='text-sm'>{source.documentName}</CardTitle><CardDescription>{source.page ? 'Page ' + source.page : 'Section: ' + source.section} · Relevance {Math.round(source.relevanceScore * 100)}%</CardDescription></CardHeader>
                <CardContent className='space-y-3 text-sm'><p className='rounded-lg bg-muted p-3 leading-6 text-muted-foreground'>{source.excerpt}</p><div className='flex flex-wrap gap-2'><Button variant='outline' size='sm'><ExternalLink />Open document</Button><Button variant='ghost' size='sm' onClick={() => navigator.clipboard.writeText(source.excerpt)}><Clipboard />Copy excerpt</Button></div></CardContent>
              </Card>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
