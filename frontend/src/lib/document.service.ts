import { apiClient } from '@/lib/api-client'
import type { DeleteDocumentResponse, DocumentsListResponse } from '@/types/api.types'
import type { Document, FileType } from '@/types/document.types'

const SUPPORTED_FILE_TYPES: FileType[] = ['pdf', 'txt', 'md']

function toFileType(filename: string): FileType {
  const ext = filename.split('.').pop()?.toLowerCase() as FileType | undefined
  return ext && SUPPORTED_FILE_TYPES.includes(ext) ? ext : 'txt'
}

function sourceToDocument(source: string): Document {
  return {
    id: source,
    name: source,
    fileType: toFileType(source),
    sizeBytes: 0,
    chunkCount: 0,
    status: 'ready',
    knowledgeBaseId: 'kb-1',
    uploadedAt: new Date(),
  }
}

export async function getIngestedDocuments(): Promise<string[]> {
  const response = await apiClient.get<DocumentsListResponse>('/documents')
  return response.sources
}

export async function deleteDocument(filename: string): Promise<DeleteDocumentResponse> {
  return apiClient.delete<DeleteDocumentResponse>('/documents/' + encodeURIComponent(filename))
}

export async function reingestDocuments(): Promise<DocumentsListResponse> {
  const response = await apiClient.post<Record<string, unknown>>('/ingest')
  const sources = Array.isArray(response.sources) ? response.sources.filter((source): source is string => typeof source === 'string') : []
  return { sources, total: sources.length }
}

export async function getDocuments(knowledgeBaseId: string): Promise<Document[]> {
  void knowledgeBaseId
  const response = await apiClient.get<DocumentsListResponse>('/documents')
  return response.sources.map(sourceToDocument)
}
