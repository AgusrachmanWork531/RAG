import { Loader2 } from 'lucide-react'
import type { GenerationStatus } from '@/types/chat.types'

export function GenerationIndicator({ status }: { status: GenerationStatus | null }) {
  if (!status) return null
  const labels: Record<GenerationStatus, string> = { understanding: 'Understanding your question', searching: 'Searching the knowledge base', reviewing: 'Reviewing relevant documents', generating: 'Generating the answer', done: 'Done', error: 'AI response failed' }
  return <div className='mx-auto flex max-w-3xl items-center gap-2 px-6 py-3 text-sm text-muted-foreground' role='status' aria-live='polite'><Loader2 className='size-4 animate-spin' />{labels[status]}</div>
}
