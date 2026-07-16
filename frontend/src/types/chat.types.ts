export type MessageRole = 'user' | 'assistant'
export type GenerationStatus = 'understanding' | 'searching' | 'reviewing' | 'generating' | 'done' | 'error'

export interface SourceReference {
  id: string
  documentName: string
  fileType: string
  page?: number
  section?: string
  relevanceScore: number
  excerpt: string
}

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  sources?: SourceReference[]
  timestamp: Date
  isLoading?: boolean
  generationStatus?: GenerationStatus
}

export interface Conversation {
  id: string
  title: string
  knowledgeBaseId: string
  knowledgeBaseName: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
  isPinned: boolean
  messageCount: number
}
