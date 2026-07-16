'use client'

import { Settings, Send, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import type { KnowledgeBase } from '@/types/knowledge.types'

export function ChatComposer({ value, onChange, onSend, onStop, disabled, isGenerating, knowledgeBaseId, knowledgeBases, onKnowledgeBaseChange }: { value: string; onChange: (value: string) => void; onSend: () => void; onStop: () => void; disabled: boolean; isGenerating: boolean; knowledgeBaseId: string; knowledgeBases: KnowledgeBase[]; onKnowledgeBaseChange: (id: string) => void }) {
  return (
    <div className='sticky bottom-0 border-t bg-background/95 p-3 backdrop-blur sm:p-4'>
      <div className='mx-auto max-w-3xl rounded-lg border bg-card shadow-sm'>
        <div className='flex items-center justify-between border-b px-3 py-2 text-xs text-muted-foreground'><span>Attached: product-specification.pdf</span><Button variant='ghost' size='icon-xs' aria-label='Remove attachment'><X /></Button></div>
        <Textarea value={value} onChange={(event) => onChange(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); onSend() } }} placeholder='Ask a question about your knowledge base...' className='min-h-20 resize-none border-0 focus-visible:ring-0' />
        <div className='flex flex-col gap-2 px-3 pb-3 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex flex-wrap items-center gap-2'>
            <Button variant='ghost' size='sm'><Upload />Attach</Button>
            <select value={knowledgeBaseId} onChange={(event) => onKnowledgeBaseChange(event.target.value)} className='h-8 rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50'>
              {knowledgeBases.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <Button variant='ghost' size='sm'><Settings />RAG Settings</Button>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <span className='hidden text-xs text-muted-foreground sm:inline'>Enter to send, Shift+Enter for newline</span>
            {isGenerating ? <Button variant='destructive' onClick={onStop}>Stop</Button> : <Button onClick={onSend} disabled={disabled}><Send />Send</Button>}
          </div>
        </div>
      </div>
    </div>
  )
}
