import { apiClient } from '@/lib/api-client'
import type { RetrieveResponse } from '@/types/api.types'
import type { RetrievalResult, RetrievalTestRequest } from '@/types/retrieval.types'

function fileType(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || 'document'
}

export async function testRetrieval(req: RetrievalTestRequest): Promise<RetrievalResult[]> {
  const response = await apiClient.post<RetrieveResponse>('/retrieve', {
    question: req.query,
    top_k: req.topK,
  })

  return response.contexts
    .filter((context) => context.score >= req.threshold)
    .map((context, index) => ({
      rank: index + 1,
      documentName: context.metadata.source,
      fileType: fileType(context.metadata.source),
      page: context.metadata.page,
      section: 'Chunk ' + context.metadata.chunk_index,
      relevanceScore: context.score,
      excerpt: context.text,
      metadata: {
        source: context.metadata.source,
        page: context.metadata.page,
        chunk_index: context.metadata.chunk_index,
      },
    }))
}
