export type SearchType = 'semantic' | 'keyword' | 'hybrid'

export interface RetrievalResult {
  rank: number
  documentName: string
  fileType: string
  page?: number
  section?: string
  relevanceScore: number
  excerpt: string
  metadata: Record<string, string | number>
}

export interface RetrievalTestRequest {
  query: string
  topK: number
  threshold: number
  searchType: SearchType
  knowledgeBaseId: string
}
