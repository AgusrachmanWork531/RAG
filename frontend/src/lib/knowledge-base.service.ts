import { getDocuments } from '@/lib/document.service'
import type { KnowledgeBase, VisibilityType } from '@/types/knowledge.types'

export interface CreateKnowledgeBaseInput {
  name: string
  description: string
  embeddingModel: string
  chunkSize: number
  chunkOverlap: number
  visibility: VisibilityType
}

function localKnowledgeBase(documentCount: number): KnowledgeBase {
  return {
    id: 'kb-1',
    name: 'Local Documents',
    description: 'Dokumen lokal dari folder docs/ yang sudah diingest ke vector database.',
    status: 'active',
    documentCount,
    totalSizeBytes: 0,
    chunkSize: 800,
    chunkOverlap: 120,
    embeddingModel: 'nomic-embed-text',
    visibility: 'private',
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

export async function getKnowledgeBases(): Promise<KnowledgeBase[]> {
  const documents = await getDocuments('kb-1')
  return [localKnowledgeBase(documents.length)]
}

export async function getKnowledgeBase(id: string): Promise<KnowledgeBase | null> {
  if (id !== 'kb-1') return null
  const documents = await getDocuments(id)
  return localKnowledgeBase(documents.length)
}

export async function createKnowledgeBase(data: CreateKnowledgeBaseInput): Promise<KnowledgeBase> {
  return {
    id: 'kb-' + Date.now(),
    name: data.name,
    description: data.description,
    status: 'active',
    documentCount: 0,
    totalSizeBytes: 0,
    chunkSize: data.chunkSize,
    chunkOverlap: data.chunkOverlap,
    embeddingModel: data.embeddingModel,
    visibility: data.visibility,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

export async function deleteKnowledgeBase(id: string): Promise<void> {
  void id
}

export async function updateKnowledgeBase(id: string, data: Partial<KnowledgeBase>): Promise<KnowledgeBase> {
  const current = await getKnowledgeBase(id)
  if (!current) throw new Error('Knowledge base not found')
  return { ...current, ...data, updatedAt: new Date() }
}
