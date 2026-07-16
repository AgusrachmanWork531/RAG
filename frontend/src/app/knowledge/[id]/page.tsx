'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { MessageSquare, RefreshCw, Search, Settings, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/components/shared/page-header'
import { SearchInput } from '@/components/shared/search-input'
import { DocumentStatusBadge } from '@/components/documents/document-status-badge'
import { UploadDialog } from '@/components/documents/upload-dialog'
import { deleteDocument, getDocuments, reingestDocuments } from '@/lib/document.service'
import { getKnowledgeBase } from '@/lib/knowledge-base.service'
import { testRetrieval } from '@/lib/retrieval.service'
import { formatBytes, relativeTime } from '@/lib/format'
import type { Document } from '@/types/document.types'
import type { KnowledgeBase } from '@/types/knowledge.types'
import type { RetrievalResult, SearchType } from '@/types/retrieval.types'

export default function KnowledgeDetailPage() {
  const params = useParams<{ id: string }>()
  const [kb, setKb] = useState<KnowledgeBase | null>(null)
  const [documents, setDocuments] = useState<Document[]>([])
  const [query, setQuery] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [retrievalQuery, setRetrievalQuery] = useState('How does the authentication flow work?')
  const [results, setResults] = useState<RetrievalResult[]>([])
  const [loading, setLoading] = useState(false)
  const [documentsLoading, setDocumentsLoading] = useState(false)

  const loadData = async () => {
    setDocumentsLoading(true)
    try {
      const [nextKb, nextDocuments] = await Promise.all([getKnowledgeBase(params.id), getDocuments(params.id)])
      setKb(nextKb)
      setDocuments(nextDocuments)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load documents.'
      toast.error(message)
    } finally {
      setDocumentsLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    Promise.all([getKnowledgeBase(params.id), getDocuments(params.id)])
      .then(([nextKb, nextDocuments]) => {
        if (!cancelled) {
          setKb(nextKb)
          setDocuments(nextDocuments)
        }
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Failed to load documents.'
        toast.error(message)
      })
    return () => { cancelled = true }
  }, [params.id])

  const filteredDocuments = documents.filter((doc) => doc.name.toLowerCase().includes(query.toLowerCase()))
  const runTest = async () => {
    setLoading(true)
    try {
      setResults(await testRetrieval({ query: retrievalQuery, topK: 5, threshold: 0.7, searchType: 'hybrid' as SearchType, knowledgeBaseId: params.id }))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Retrieval test failed.'
      toast.error(message)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (filename: string) => {
    try {
      await deleteDocument(filename)
      toast.success('Document deleted')
      await loadData()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Delete failed.'
      toast.error(message)
    }
  }

  const handleReingest = async () => {
    try {
      await reingestDocuments()
      toast.success('Documents re-ingested')
      await loadData()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Re-ingest failed.'
      toast.error(message)
    }
  }

  if (!kb) return <div className='p-6 text-sm text-muted-foreground'>Loading knowledge base...</div>
  return (
    <div className='flex h-full flex-col overflow-auto'>
      <PageHeader title={kb.name} description={kb.description} actions={<><Badge>{kb.status}</Badge><Button><MessageSquare />Ask this knowledge base</Button><Button variant='secondary' onClick={() => setUploadOpen(true)}><Upload />Upload documents</Button><Button variant='outline'><Settings />Settings</Button></>} />
      <div className='space-y-5 p-4 sm:p-6'>
        <div className='grid gap-3 sm:grid-cols-3'><Card className='shadow-none'><CardContent className='p-4'><div className='text-xl font-semibold'>{documents.length}</div><p className='text-xs text-muted-foreground'>Documents from /documents</p></CardContent></Card><Card className='shadow-none'><CardContent className='p-4'><div className='text-xl font-semibold'>{formatBytes(kb.totalSizeBytes)}</div><p className='text-xs text-muted-foreground'>Storage metadata pending</p></CardContent></Card><Card className='shadow-none'><CardContent className='p-4'><div className='text-xl font-semibold'>{relativeTime(kb.updatedAt)}</div><p className='text-xs text-muted-foreground'>Last synchronized</p></CardContent></Card></div>
        <Tabs defaultValue='documents'>
          <TabsList variant='line' className='w-full justify-start overflow-x-auto'><TabsTrigger value='documents'>Documents</TabsTrigger><TabsTrigger value='retrieval'>Retrieval Test</TabsTrigger><TabsTrigger value='configuration'>Configuration</TabsTrigger><TabsTrigger value='activity'>Activity</TabsTrigger></TabsList>
          <TabsContent value='documents' className='space-y-4 pt-4'><div className='flex flex-col gap-3 sm:flex-row'><SearchInput value={query} onChange={setQuery} placeholder='Search documents...' /><Button variant='outline'><Search />Status</Button><Button variant='outline'>File type</Button><Button variant='secondary' onClick={handleReingest} disabled={documentsLoading}><RefreshCw />Reprocess all</Button></div><Card className='shadow-none'><Table><TableHeader><TableRow><TableHead>Document</TableHead><TableHead>Type</TableHead><TableHead>Chunks</TableHead><TableHead>Status</TableHead><TableHead>Uploaded</TableHead><TableHead></TableHead></TableRow></TableHeader><TableBody>{filteredDocuments.map((doc) => <TableRow key={doc.id}><TableCell className='font-medium'>{doc.name}</TableCell><TableCell className='uppercase'>{doc.fileType}</TableCell><TableCell>{doc.chunkCount || '—'}</TableCell><TableCell><DocumentStatusBadge status={doc.status} /></TableCell><TableCell>{relativeTime(doc.uploadedAt)}</TableCell><TableCell><Button variant='destructive' size='icon-sm' aria-label={'Delete ' + doc.name} onClick={() => handleDelete(doc.name)}><Trash2 /></Button></TableCell></TableRow>)}</TableBody></Table>{filteredDocuments.length === 0 ? <div className='border-t p-6 text-center text-sm text-muted-foreground'>{documentsLoading ? 'Loading documents...' : 'No ingested documents found. Upload a PDF, TXT, or MD file to begin.'}</div> : null}</Card></TabsContent>
          <TabsContent value='retrieval' className='pt-4'><Card className='shadow-none'><CardHeader><CardTitle>Retrieval Test</CardTitle><CardDescription>Test how the backend retrieves context before sending it to the LLM.</CardDescription></CardHeader><CardContent className='space-y-4'><Textarea value={retrievalQuery} onChange={(event) => setRetrievalQuery(event.target.value)} /><div className='grid gap-3 sm:grid-cols-4'><select className='h-8 rounded-lg border bg-background px-2 text-sm'><option>Hybrid</option><option>Semantic</option><option>Keyword</option></select><Input type='number' defaultValue={5} /><Input type='number' defaultValue={0.7} step={0.05} /><Button onClick={runTest} disabled={loading}>{loading ? 'Running...' : 'Run Test'}</Button></div><div className='space-y-3'>{results.length === 0 ? <div className='rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground'>No retrieval results yet. Run a test query to inspect chunks from /retrieve.</div> : results.map((result) => <Card key={result.rank} className='shadow-none'><CardContent className='p-4'><div className='flex justify-between gap-3'><h3 className='font-medium'>#{result.rank} {result.documentName}</h3><Badge variant='secondary'>Score {result.relevanceScore.toFixed(2)}</Badge></div><p className='mt-1 text-xs text-muted-foreground'>{result.page ? 'Page ' + result.page : result.section}</p><p className='mt-3 text-sm leading-6'>{result.excerpt}</p><Button variant='ghost' size='sm' className='mt-2' onClick={() => navigator.clipboard.writeText(result.excerpt)}>Copy</Button></CardContent></Card>)}</div></CardContent></Card></TabsContent>
          <TabsContent value='configuration' className='pt-4'><Card className='shadow-none'><CardContent className='grid gap-4 p-4 sm:grid-cols-2'><label className='grid gap-1 text-sm'>Embedding model<Input defaultValue={kb.embeddingModel} /></label><label className='grid gap-1 text-sm'>Chunk size<Input defaultValue={kb.chunkSize} /></label><label className='grid gap-1 text-sm'>Chunk overlap<Input defaultValue={kb.chunkOverlap} /></label><label className='grid gap-1 text-sm'>Visibility<Input defaultValue={kb.visibility} /></label><Button className='sm:col-span-2' onClick={() => toast.success('Configuration remains local until backend settings API exists')}>Save configuration</Button></CardContent></Card></TabsContent>
          <TabsContent value='activity' className='pt-4'><Card className='shadow-none'><CardContent className='space-y-3 p-4 text-sm'><p>Document list is loaded from GET /documents.</p><p>Uploads use POST /upload?auto_ingest=true.</p><p>Reprocess all uses POST /ingest.</p></CardContent></Card></TabsContent>
        </Tabs>
      </div>
      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} onUploaded={loadData} />
    </div>
  )
}
