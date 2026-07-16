'use client'

import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { uploadDocument } from '@/lib/upload.service'
import type { UploadItem } from '@/types/document.types'

interface UploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUploaded?: () => void
}

export function UploadDialog({ open, onOpenChange, onUploaded }: UploadDialogProps) {
  const [items, setItems] = useState<UploadItem[]>([])
  const inputRef = useRef<HTMLInputElement | null>(null)
  const supported = ['pdf', 'txt', 'md']

  const addFiles = (files: FileList | null) => {
    if (!files) return
    setItems((current) => current.concat(Array.from(files).map((file) => {
      const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
      const unsupported = !supported.includes(extension)
      const tooLarge = file.size > 25 * 1024 * 1024
      return {
        id: file.name + '-' + file.lastModified,
        file,
        progress: 0,
        status: unsupported || tooLarge ? 'failed' : 'waiting',
        errorMessage: unsupported ? 'Unsupported file format. Backend currently supports PDF, TXT, and MD only.' : tooLarge ? 'File is larger than 25 MB.' : undefined,
      } satisfies UploadItem
    })))
  }

  const uploadOne = async (item: UploadItem) => {
    setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: 'uploading', errorMessage: undefined } : entry))
    try {
      const response = await uploadDocument(item.file, true, (progress) => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, progress } : entry)))
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: response.ingest_warning ? 'failed' : 'done', progress: 100, errorMessage: response.ingest_warning } : entry))
      if (response.ingest_warning) toast.warning(response.ingest_warning)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed.'
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: 'failed', errorMessage: message } : entry))
    }
  }

  const startUpload = async () => {
    const queue = items.filter((entry) => entry.status === 'waiting')
    for (const item of queue) {
      await uploadOne(item)
    }
    if (queue.length > 0) {
      toast.success('Upload queue completed')
      onUploaded?.()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl'>
        <DialogHeader><DialogTitle>Upload Documents</DialogTitle><DialogDescription>Add documents to the local RAG backend. Supported formats: PDF, TXT, MD.</DialogDescription></DialogHeader>
        <button type='button' onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(event.dataTransfer.files) }} className='flex min-h-40 flex-col items-center justify-center rounded-lg border border-dashed bg-muted/30 p-6 text-center transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'>
          <Upload className='mb-3 size-8 text-primary' /><span className='font-medium'>Drop your files here</span><span className='text-sm text-muted-foreground'>or click to browse from your device</span><span className='mt-3 text-xs text-muted-foreground'>PDF, TXT, MD · Max 25 MB</span>
        </button>
        <input ref={inputRef} type='file' multiple accept='.pdf,.txt,.md' className='hidden' onChange={(event) => addFiles(event.target.files)} />
        <div className='max-h-60 space-y-3 overflow-auto'>{items.map((item) => <div key={item.id} className='rounded-lg border p-3'><div className='mb-2 flex items-center justify-between gap-3 text-sm'><span className='truncate font-medium'>{item.file.name}</span><Button variant='ghost' size='icon-xs' onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}><X /></Button></div><div className='mb-2 flex items-center justify-between text-xs text-muted-foreground'><span>{item.errorMessage ?? item.status}</span><span>{item.progress}%</span></div><Progress value={item.progress} />{item.status === 'failed' ? <Button variant='ghost' size='sm' className='mt-2' onClick={() => uploadOne(item)}><RefreshCw />Retry</Button> : null}</div>)}</div>
        <DialogFooter><Button variant='outline' onClick={() => onOpenChange(false)}>Cancel</Button><Button onClick={startUpload} disabled={!items.some((item) => item.status === 'waiting')}><Upload />Upload {items.length} files</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
