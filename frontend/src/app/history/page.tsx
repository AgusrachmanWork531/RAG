'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Download, Pin, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/page-header'
import { SearchInput } from '@/components/shared/search-input'
import { getConversations } from '@/lib/chat.service'
import { relativeTime } from '@/lib/format'
import { useChatStore } from '@/store/chat.store'

export default function HistoryPage() {
  const {
    conversations,
    setConversations,
    setActiveConversation,
    removeConversation,
    pinConversation,
  } = useChatStore()
  const [query, setQuery] = useState('')
  const [kbFilter, setKbFilter] = useState('all')

  useEffect(() => {
    // Selalu fetch dari backend saat halaman dibuka
    getConversations().then((items) => {
      setConversations(items)
    })
  }, [setConversations])

  const knowledgeNames = Array.from(new Set(conversations.map((item) => item.knowledgeBaseName)))

  const filtered = conversations.filter((item) => {
    const matchesKnowledge = kbFilter === 'all' || item.knowledgeBaseName === kbFilter
    const matchesText =
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.messages.some((message) =>
        message.content.toLowerCase().includes(query.toLowerCase()),
      )
    return matchesKnowledge && matchesText
  })

  const referenceTime = conversations.length
    ? Math.max(...conversations.map((item) => item.updatedAt.getTime()))
    : 0

  const groups = useMemo(() => {
    const day = 24 * 60 * 60 * 1000
    return [
      {
        title: 'Today',
        items: filtered.filter((item) => referenceTime - item.updatedAt.getTime() < day),
      },
      {
        title: 'Previous 7 days',
        items: filtered.filter(
          (item) =>
            referenceTime - item.updatedAt.getTime() >= day &&
            referenceTime - item.updatedAt.getTime() < 7 * day,
        ),
      },
      {
        title: 'Older',
        items: filtered.filter((item) => referenceTime - item.updatedAt.getTime() >= 7 * day),
      },
    ]
  }, [filtered, referenceTime])

  const handleDelete = async (id: string) => {
    try {
      await removeConversation(id)
      toast.success('Conversation deleted')
    } catch {
      toast.error('Failed to delete conversation')
    }
  }

  const handlePin = async (id: string, currentlyPinned: boolean) => {
    try {
      await pinConversation(id, !currentlyPinned)
      toast.success(currentlyPinned ? 'Conversation unpinned' : 'Conversation pinned')
    } catch {
      toast.error('Failed to update pin status')
    }
  }

  const handleExport = (id: string) => {
    // Export belum diimplementasikan — tampilkan toast informasi saja
    void id
    toast.info('Export feature coming soon')
  }

  return (
    <div className='flex h-full flex-col overflow-auto'>
      <PageHeader
        title='Chat History'
        description='Search, pin, export, and reopen previous RAG conversations.'
      />
      <div className='space-y-5 p-4 sm:p-6'>
        <div className='flex flex-col gap-3 sm:flex-row'>
          <SearchInput value={query} onChange={setQuery} placeholder='Search conversations...' />
          <select
            value={kbFilter}
            onChange={(event) => setKbFilter(event.target.value)}
            className='h-8 rounded-lg border bg-background px-2 text-sm'
          >
            <option value='all'>All knowledge bases</option>
            {knowledgeNames.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>

        {groups.every((group) => group.items.length === 0) ? (
          <div className='rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground'>
            No chat history yet. Start a new chat and send a message to save it here.
          </div>
        ) : null}

        {groups.map((group) =>
          group.items.length ? (
            <section key={group.title} className='space-y-3'>
              <h2 className='text-sm font-semibold text-muted-foreground'>{group.title}</h2>
              {group.items.map((conversation) => (
                <Card key={conversation.id} className='shadow-none'>
                  <CardContent className='flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between'>
                    <div className='min-w-0'>
                      <div className='flex items-center gap-2'>
                        <h3 className='truncate font-medium'>{conversation.title}</h3>
                        {conversation.isPinned ? (
                          <Badge variant='secondary'>Pinned</Badge>
                        ) : null}
                      </div>
                      <p className='mt-1 line-clamp-1 text-sm text-muted-foreground'>
                        {conversation.messages[0]?.content || 'Empty conversation'}
                      </p>
                      <p className='mt-2 text-xs text-muted-foreground'>
                        {conversation.knowledgeBaseName} · {conversation.messageCount} messages ·{' '}
                        {relativeTime(conversation.updatedAt)}
                      </p>
                    </div>
                    <div className='flex gap-2'>
                      <Link
                        href='/'
                        onClick={() => setActiveConversation(conversation.id)}
                        className='inline-flex h-7 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted'
                      >
                        Open
                      </Link>
                      <Button
                        variant='ghost'
                        size='icon-sm'
                        onClick={() => handlePin(conversation.id, conversation.isPinned)}
                      >
                        <Pin />
                      </Button>
                      <Button
                        variant='ghost'
                        size='icon-sm'
                        onClick={() => handleExport(conversation.id)}
                      >
                        <Download />
                      </Button>
                      <Button
                        variant='destructive'
                        size='icon-sm'
                        onClick={() => handleDelete(conversation.id)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </section>
          ) : null,
        )}
      </div>
    </div>
  )
}
