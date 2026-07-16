'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Database, FileText, Filter, HardDrive, MoreHorizontal, Plus, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/page-header'
import { SearchInput } from '@/components/shared/search-input'
import { CreateKnowledgeBaseDialog } from '@/components/knowledge/create-knowledge-base-dialog'
import { UploadDialog } from '@/components/documents/upload-dialog'
import { formatBytes, relativeTime } from '@/lib/format'
import { useKnowledgeStore } from '@/store/knowledge.store'

export default function KnowledgePage() {
  const { knowledgeBases, fetchKnowledgeBases, addKnowledgeBase } = useKnowledgeStore()
  const [query, setQuery] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  useEffect(() => { fetchKnowledgeBases() }, [fetchKnowledgeBases])
  const filtered = knowledgeBases.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()) || item.description.toLowerCase().includes(query.toLowerCase()))
  const totalDocuments = knowledgeBases.reduce((sum, item) => sum + item.documentCount, 0)
  const totalStorage = knowledgeBases.reduce((sum, item) => sum + item.totalSizeBytes, 0)
  const processing = knowledgeBases.filter((item) => item.status === 'processing').length
  const stats = useMemo(() => [{ label: 'Knowledge', value: String(knowledgeBases.length), icon: Database }, { label: 'Documents', value: String(totalDocuments), icon: FileText }, { label: 'Processing', value: String(processing), icon: Filter }, { label: 'Storage', value: formatBytes(totalStorage), icon: HardDrive }], [knowledgeBases.length, processing, totalDocuments, totalStorage])
  return (
    <div className='flex h-full flex-col overflow-auto'>
      <PageHeader title='Knowledge Base' description='Manage documents used by your RAG assistant.' actions={<><Button variant='outline'><Filter />Filter</Button><Button onClick={() => setCreateOpen(true)}><Plus />New Knowledge Base</Button><Button variant='secondary' onClick={() => setUploadOpen(true)}><Upload />Upload</Button></>} />
      <div className='space-y-5 p-4 sm:p-6'>
        <div className='flex flex-col gap-3 sm:flex-row'><SearchInput value={query} onChange={setQuery} placeholder='Search knowledge bases...' /></div>
        <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'>{stats.map((stat) => <Card key={stat.label} className='shadow-none'><CardContent className='flex items-center gap-3 p-4'><div className='rounded-lg bg-primary/10 p-2 text-primary'><stat.icon className='size-4' /></div><div><div className='text-xl font-semibold'>{stat.value}</div><div className='text-xs text-muted-foreground'>{stat.label}</div></div></CardContent></Card>)}</div>
        <div className='space-y-3'>{filtered.map((kb) => <Card key={kb.id} className='shadow-none transition-colors hover:border-primary/40'><CardHeader><div className='flex items-start justify-between gap-3'><div><CardTitle>{kb.name}</CardTitle><CardDescription className='mt-2'>{kb.description}</CardDescription></div><Badge variant={kb.status === 'active' ? 'default' : 'secondary'}>{kb.status}</Badge></div></CardHeader><CardContent><div className='flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between'><span>{kb.documentCount} documents · {formatBytes(kb.totalSizeBytes)} · Updated {relativeTime(kb.updatedAt)} · {kb.visibility}</span><div className='flex gap-2'><Link href={'/knowledge/' + kb.id} className='inline-flex h-7 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium text-foreground hover:bg-muted'>Open</Link><Button variant='ghost' size='icon-sm' aria-label='More actions' onClick={() => toast.info('Actions: Rename, Duplicate, Export metadata, Delete')}><MoreHorizontal /></Button></div></div></CardContent></Card>)}</div>
      </div>
      <CreateKnowledgeBaseDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={addKnowledgeBase} />
      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />
    </div>
  )
}
