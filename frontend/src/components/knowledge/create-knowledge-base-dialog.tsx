'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { toast } from 'sonner'
import { Check, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { createKnowledgeBase } from '@/lib/knowledge-base.service'
import { cn } from '@/lib/utils'
import type { KnowledgeBase } from '@/types/knowledge.types'

const schema = z.object({ name: z.string().min(3), description: z.string().min(12), embeddingModel: z.string().min(1), chunkSize: z.coerce.number().min(200).max(2400), chunkOverlap: z.coerce.number().min(0).max(600), visibility: z.enum(['private', 'team', 'public']) })
type FormValues = z.infer<typeof schema>

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className='grid gap-1.5 text-sm font-medium'><span>{label}</span>{children}</label> }

export function CreateKnowledgeBaseDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (open: boolean) => void; onCreated: (kb: KnowledgeBase) => void }) {
  const [advanced, setAdvanced] = useState(false)
  const [error, setError] = useState('')
  const form = useForm<FormValues>({ defaultValues: { name: '', description: '', embeddingModel: 'nomic-embed-text', chunkSize: 800, chunkOverlap: 120, visibility: 'private' } })
  const submit = form.handleSubmit(async (values) => {
    const parsed = schema.safeParse(values)
    if (!parsed.success) { setError('Please complete all required fields with valid values.'); return }
    const kb = await createKnowledgeBase(parsed.data)
    onCreated(kb); toast.success('Knowledge base created'); onOpenChange(false); form.reset(); setError('')
  })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-xl'>
        <DialogHeader><DialogTitle>Create Knowledge Base</DialogTitle><DialogDescription>Configure a document workspace for retrieval and citation-backed answers.</DialogDescription></DialogHeader>
        <form id='create-kb' className='space-y-4' onSubmit={submit}>
          <Field label='Knowledge-base name'><Input {...form.register('name')} placeholder='Customer Support Handbook' /></Field>
          <Field label='Description'><Textarea {...form.register('description')} placeholder='Operational guides, escalation policies, and support macros.' /></Field>
          <div className='grid gap-3 sm:grid-cols-2'><Field label='Embedding model'><Input {...form.register('embeddingModel')} /></Field><Field label='Visibility'><select {...form.register('visibility')} className='h-8 rounded-lg border bg-background px-2 text-sm'><option value='private'>Private</option><option value='team'>Team</option><option value='public'>Public</option></select></Field></div>
          <button type='button' onClick={() => setAdvanced((value) => !value)} className='flex items-center gap-2 text-sm text-primary'><ChevronDown className={cn('size-4 transition-transform', advanced && 'rotate-180')} />Advanced settings</button>
          {advanced ? <div className='grid gap-3 rounded-lg border bg-muted/30 p-3 sm:grid-cols-2'><Field label='Chunk size'><Input type='number' {...form.register('chunkSize')} /></Field><Field label='Chunk overlap'><Input type='number' {...form.register('chunkOverlap')} /></Field></div> : null}
          {error ? <p className='text-sm text-destructive'>{error}</p> : null}
        </form>
        <DialogFooter><Button variant='outline' onClick={() => onOpenChange(false)}>Cancel</Button><Button type='submit' form='create-kb'><Check />Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
