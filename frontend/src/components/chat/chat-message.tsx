'use client'

import { Bot, Copy, PanelRightOpen, RefreshCw, ThumbsDown, ThumbsUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MarkdownResponse } from '@/components/chat/markdown-response'
import type { ChatMessage, SourceReference } from '@/types/chat.types'

export function ChatMessageView({ message, onViewSources }: { message: ChatMessage; onViewSources: (sources: SourceReference[]) => void }) {
  if (message.role === 'user') {
    return (
      <article className='group flex justify-end px-4 py-4 sm:px-6'>
        <div className='max-w-[760px] rounded-lg bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground'>
          <div className='mb-1 flex items-center justify-end gap-2 text-xs opacity-0 transition-opacity group-hover:opacity-80'>
            <button className='hover:underline'>Edit</button>
            <button className='hover:underline' onClick={() => navigator.clipboard.writeText(message.content)}>Copy</button>
            <span>{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          {message.content}
        </div>
      </article>
    )
  }
  return (
    <article className='px-4 py-5 sm:px-6'>
      <div className='mx-auto max-w-3xl'>
        <div className='mb-3 flex items-center gap-2 text-sm font-medium'><Bot className='size-4 text-primary' />RAG Assistant</div>
        <div className='prose prose-sm max-w-none text-foreground dark:prose-invert prose-p:leading-7 prose-li:my-1'><MarkdownResponse content={message.content} /></div>
        {message.sources?.length ? <div className='mt-4 flex flex-wrap gap-2'>{message.sources.map((source, index) => <button key={source.id} onClick={() => onViewSources(message.sources ?? [])} className='rounded-full border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-foreground'>[{index + 1}] {source.documentName}</button>)}</div> : null}
        <div className='mt-4 flex flex-wrap items-center gap-2'>
          <Button variant='outline' size='sm' onClick={() => navigator.clipboard.writeText(message.content)}><Copy />Copy</Button>
          <Button variant='outline' size='sm'><RefreshCw />Regenerate</Button>
          <Button variant='ghost' size='icon-sm' aria-label='Helpful'><ThumbsUp /></Button>
          <Button variant='ghost' size='icon-sm' aria-label='Not helpful'><ThumbsDown /></Button>
          {message.sources?.length ? <Button variant='secondary' size='sm' onClick={() => onViewSources(message.sources ?? [])}><PanelRightOpen />View {message.sources.length} sources</Button> : null}
        </div>
      </div>
    </article>
  )
}
