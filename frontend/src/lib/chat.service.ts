import { apiClient } from '@/lib/api-client'
import type { AskResponse } from '@/types/api.types'
import type {
  ConversationDetailResponse,
  ConversationSummaryResponse,
  CreateConversationPayload,
  UpdateConversationPayload,
} from '@/types/api.types'
import type { Conversation, ChatMessage, SourceReference } from '@/types/chat.types'

// ─── Mapper helpers ───────────────────────────────────────────────────────────

function mapSummaryToConversation(raw: ConversationSummaryResponse): Conversation {
  return {
    id: raw.id,
    title: raw.title,
    knowledgeBaseId: raw.knowledgeBaseId,
    knowledgeBaseName: raw.knowledgeBaseName,
    isPinned: raw.isPinned,
    messageCount: raw.messageCount,
    messages: [],
    createdAt: new Date(raw.createdAt),
    updatedAt: new Date(raw.updatedAt),
  }
}

function mapDetailToConversation(raw: ConversationDetailResponse): Conversation {
  return {
    id: raw.id,
    title: raw.title,
    knowledgeBaseId: raw.knowledgeBaseId,
    knowledgeBaseName: raw.knowledgeBaseName,
    isPinned: raw.isPinned,
    messageCount: raw.messageCount,
    createdAt: new Date(raw.createdAt),
    updatedAt: new Date(raw.updatedAt),
    messages: raw.messages.map((msg): ChatMessage => ({
      id: msg.id,
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
      sources: msg.sources.map((s): SourceReference => ({
        id: s.id,
        documentName: s.documentName,
        fileType: s.fileType,
        page: s.page,
        section: s.section,
        relevanceScore: s.relevanceScore,
        excerpt: s.excerpt,
      })),
      timestamp: new Date(msg.timestamp),
    })),
  }
}

function sourceFileType(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || 'document'
}

// ─── RAG Chat ─────────────────────────────────────────────────────────────────

export async function sendChatMessage(
  question: string,
  topK: number = 5,
  conversationId?: string,
): Promise<{ answer: string; sources: SourceReference[]; confidence: number }> {
  const response = await apiClient.post<AskResponse>('/ask', {
    question,
    top_k: topK,
    conversation_id: conversationId ?? null,
  })

  const confidence = response.confidence ?? 0
  return {
    answer: response.answer,
    sources: response.sources.map((source) => ({
      id: [source.source, source.page, source.chunk_index].join('-'),
      documentName: source.source,
      fileType: sourceFileType(source.source),
      page: source.page,
      section: 'Chunk ' + source.chunk_index,
      relevanceScore: confidence,
      excerpt: '',
    })),
    confidence,
  }
}

// ─── Conversation CRUD ────────────────────────────────────────────────────────

export async function getConversations(): Promise<Conversation[]> {
  const raw = await apiClient.get<ConversationSummaryResponse[]>('/conversations')
  return raw.map(mapSummaryToConversation)
}

export async function getConversation(id: string): Promise<Conversation | null> {
  try {
    const raw = await apiClient.get<ConversationDetailResponse>(`/conversations/${id}`)
    return mapDetailToConversation(raw)
  } catch {
    return null
  }
}

export async function createConversation(
  payload: CreateConversationPayload,
): Promise<Conversation> {
  const raw = await apiClient.post<ConversationSummaryResponse>('/conversations', payload)
  return mapSummaryToConversation(raw)
}

export async function deleteConversation(id: string): Promise<void> {
  await apiClient.delete<void>(`/conversations/${id}`)
}

export async function updateConversation(
  id: string,
  payload: UpdateConversationPayload,
): Promise<Conversation> {
  const raw = await apiClient.patch<ConversationSummaryResponse>(`/conversations/${id}`, payload)
  return mapSummaryToConversation(raw)
}
