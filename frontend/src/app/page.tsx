'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChatEmptyState } from '@/components/chat/chat-empty-state'
import { ChatHeader } from '@/components/chat/chat-header'
import { ChatComposer } from '@/components/chat/chat-composer'
import { ChatMessageView } from '@/components/chat/chat-message'
import { GenerationIndicator } from '@/components/chat/generation-indicator'
import { SourcePanel } from '@/components/chat/source-panel'
import { getConversations } from '@/lib/chat.service'
import { useChatStore } from '@/store/chat.store'
import { useKnowledgeStore } from '@/store/knowledge.store'
import type { SourceReference } from '@/types/chat.types'

export default function Home() {
  const [input, setInput] = useState('')
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [sources, setSources] = useState<SourceReference[]>([])
  const {
    conversations,
    activeConversationId,
    setConversations,
    setActiveConversation,
    startNewConversation,
    sendMessage,
    stopGeneration,
    isGenerating,
    generationStatus,
    loadConversation,
  } = useChatStore()
  const { knowledgeBases, fetchKnowledgeBases } = useKnowledgeStore()
  const activeConversation = useMemo(() => conversations.find((item) => item.id === activeConversationId) ?? null, [activeConversationId, conversations])
  const [knowledgeBaseId, setKnowledgeBaseId] = useState('kb-1')

  useEffect(() => {
    fetchKnowledgeBases()
    if (conversations.length === 0) {
      getConversations().then((items) => {
        setConversations(items)
        setActiveConversation(items[0]?.id ?? null)
      })
    }
  }, [conversations.length, fetchKnowledgeBases, setActiveConversation, setConversations])

  useEffect(() => {
    if (activeConversationId) {
      const found = conversations.find((c) => c.id === activeConversationId)
      if (found && found.messageCount > 0 && found.messages.length === 0) {
        loadConversation(activeConversationId)
      }
    }
  }, [activeConversationId, conversations, loadConversation])

  const handleNewChat = () => {
    const selectedKnowledgeBase = knowledgeBases.find((item) => item.id === knowledgeBaseId)
    startNewConversation(knowledgeBaseId, selectedKnowledgeBase?.name ?? 'Local Documents')
    setInput('')
    setSources([])
    setSourcesOpen(false)
  }

  const submit = async () => {
    const content = input.trim()
    if (!content || isGenerating) return
    setInput('')
    await sendMessage(content, 5, knowledgeBaseId)
  }

  return (
    <div className='flex h-full min-h-0'>
      <section className='flex min-w-0 flex-1 flex-col'>
        <ChatHeader activeConversation={activeConversation} onNewChat={handleNewChat} onToggleSources={() => setSourcesOpen(true)} isSourcesOpen={sourcesOpen} />
        <div className='flex-1 overflow-auto bg-background'>
          {!activeConversation || activeConversation.messages.length === 0 ? <ChatEmptyState onSuggestionClick={setInput} /> : activeConversation.messages.map((message) => <ChatMessageView key={message.id} message={message} onViewSources={(nextSources) => { setSources(nextSources); setSourcesOpen(true) }} />)}
          <GenerationIndicator status={generationStatus} />
        </div>
        <ChatComposer value={input} onChange={setInput} onSend={submit} onStop={stopGeneration} disabled={!input.trim()} isGenerating={isGenerating} knowledgeBaseId={knowledgeBaseId} knowledgeBases={knowledgeBases} onKnowledgeBaseChange={setKnowledgeBaseId} />
      </section>
      <SourcePanel open={sourcesOpen} onOpenChange={setSourcesOpen} sources={sources} />
    </div>
  )
}
