import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { DocumentStatus } from '@/types/document.types'

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  const label: Record<DocumentStatus, string> = { ready: 'Ready', uploading: 'Uploading', processing: 'Processing', failed: 'Failed', archived: 'Archived' }
  const tone: Record<DocumentStatus, string> = {
    ready: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    uploading: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
    processing: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    failed: 'bg-red-500/10 text-red-700 dark:text-red-300',
    archived: 'bg-muted text-muted-foreground',
  }
  return <Badge variant='outline' className={cn('gap-1 border-transparent', tone[status])}><span className='size-1.5 rounded-full bg-current' />{label[status]}</Badge>
}
