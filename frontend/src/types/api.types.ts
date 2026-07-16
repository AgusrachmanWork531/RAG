// Shape response POST /ask
export interface AskResponse {
  answer: string
  sources: BackendSource[]
  contexts_used: number
  confidence: number
}

export interface BackendSource {
  source: string      // nama file, contoh: "product-spec.pdf"
  page: number
  chunk_index: number
}

// Shape response POST /retrieve
export interface RetrieveResponse {
  question: string
  contexts: BackendContext[]
}

export interface BackendContext {
  text: string
  score: number
  metadata: {
    source: string
    page: number
    chunk_index: number
  }
}

// Shape response GET /documents
export interface DocumentsListResponse {
  sources: string[]
  total: number
}

// Shape response DELETE /documents/{filename}
export interface DeleteDocumentResponse {
  message: string
  filename: string
  chunks_deleted: number
  file_deleted: boolean
}

// Shape response POST /upload
export interface UploadResponse {
  message: string
  filename: string
  path: string
  ingest?: object
  ingest_warning?: string
}

// Shape response GET /vector-health
export interface VectorHealthResponse {
  status: string
  vector_store: {
    collection_name: string
    vectors_count: number
    status: string
  }
}

// ─── History API Types ────────────────────────────────────────────────────────

export interface ConversationSummaryResponse {
  id: string
  title: string
  knowledgeBaseId: string
  knowledgeBaseName: string
  isPinned: boolean
  messageCount: number
  createdAt: string   // ISO string dari backend
  updatedAt: string   // ISO string dari backend
}

export interface SourceReferenceResponse {
  id: string
  documentName: string
  fileType: string
  page?: number
  section?: string
  relevanceScore: number
  excerpt: string
}

export interface MessageResponse {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources: SourceReferenceResponse[]
  timestamp: string   // ISO string dari backend
}

export interface ConversationDetailResponse extends ConversationSummaryResponse {
  messages: MessageResponse[]
}

export interface CreateConversationPayload {
  knowledgeBaseId: string
  knowledgeBaseName: string
}

export interface AddMessagePayload {
  role: 'user' | 'assistant'
  content: string
  sources: SourceReferenceResponse[]
}

export interface UpdateConversationPayload {
  title?: string
  isPinned?: boolean
}
