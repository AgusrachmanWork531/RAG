export type KnowledgeBaseStatus = 'active' | 'processing' | 'error' | 'archived'
export type VisibilityType = 'private' | 'team' | 'public'

export interface KnowledgeBase {
  id: string
  name: string
  description: string
  status: KnowledgeBaseStatus
  documentCount: number
  totalSizeBytes: number
  chunkSize: number
  chunkOverlap: number
  embeddingModel: string
  visibility: VisibilityType
  createdAt: Date
  updatedAt: Date
}
