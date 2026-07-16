import { Conversation } from '@/types/chat.types'
import { KnowledgeBase } from '@/types/knowledge.types'
import { Document } from '@/types/document.types'
import { AppSettings } from '@/types/settings.types'

export const mockSettings: AppSettings = {
  general: {
    workspaceName: 'Acme Corp RAG',
    defaultKnowledgeBaseId: 'kb-1',
    defaultLanguage: 'en',
    autoSaveChat: true,
    citationDisplay: 'inline',
  },
  model: {
    provider: 'local',
    model: 'qwen2.5:7b',
    baseUrl: 'http://localhost:11434',
    temperature: 0.7,
    maxOutputTokens: 2048,
    streaming: true,
    apiKey: 'sk-xxxxxxxx',
  },
  retrieval: {
    searchStrategy: 'hybrid',
    topK: 5,
    similarityThreshold: 0.75,
    rerankerEnabled: false,
    maxContextChunks: 10,
    requireCitation: true,
    includeSourceMetadata: true,
    hybridSearchAlpha: 0.5,
  },
  appearance: {
    theme: 'system',
    compactMode: false,
    sidebarBehavior: 'auto-collapse',
    responseFontSize: 'md',
  },
}

export const mockKnowledgeBases: KnowledgeBase[] = [
  {
    id: 'kb-1',
    name: 'Product Documentation',
    description: 'Product specifications, user guides, and technical documentation.',
    status: 'active',
    documentCount: 42,
    totalSizeBytes: 880803840, // ~840 MB
    chunkSize: 800,
    chunkOverlap: 120,
    embeddingModel: 'nomic-embed-text',
    visibility: 'team',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'kb-2',
    name: 'Engineering Knowledge',
    description: 'Architecture documents, APIs, and engineering guidelines.',
    status: 'active',
    documentCount: 58,
    totalSizeBytes: 1395864371, // ~1.3 GB
    chunkSize: 1000,
    chunkOverlap: 200,
    embeddingModel: 'nomic-embed-text',
    visibility: 'private',
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: 'kb-3',
    name: 'HR Policies 2026',
    description: 'Employee handbook and company policies.',
    status: 'processing',
    documentCount: 12,
    totalSizeBytes: 45000000,
    chunkSize: 500,
    chunkOverlap: 50,
    embeddingModel: 'nomic-embed-text',
    visibility: 'public',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
  },
]

export const mockDocuments: Document[] = [
  {
    id: 'doc-1',
    name: 'product-spec.pdf',
    fileType: 'pdf',
    sizeBytes: 2500000,
    chunkCount: 128,
    status: 'ready',
    knowledgeBaseId: 'kb-1',
    uploadedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    processedAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
  },
  {
    id: 'doc-2',
    name: 'user-guide.docx',
    fileType: 'docx',
    sizeBytes: 1200000,
    chunkCount: 84,
    status: 'ready',
    knowledgeBaseId: 'kb-1',
    uploadedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    processedAt: new Date(Date.now() - 23.5 * 60 * 60 * 1000),
  },
  {
    id: 'doc-3',
    name: 'api-reference.md',
    fileType: 'md',
    sizeBytes: 45000,
    chunkCount: 56,
    status: 'processing',
    knowledgeBaseId: 'kb-1',
    uploadedAt: new Date(Date.now() - 5 * 60 * 1000),
  },
  {
    id: 'doc-4',
    name: 'outdated-policy.pdf',
    fileType: 'pdf',
    sizeBytes: 3100000,
    chunkCount: 0,
    status: 'failed',
    knowledgeBaseId: 'kb-1',
    uploadedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    errorMessage: 'Failed to extract text from PDF: Corrupted file structure.',
  },
]
