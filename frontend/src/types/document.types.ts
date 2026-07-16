export type DocumentStatus = 'ready' | 'uploading' | 'processing' | 'failed' | 'archived'
export type FileType = 'pdf' | 'docx' | 'txt' | 'md' | 'csv' | 'json' | 'html'

export interface Document {
  id: string
  name: string
  fileType: FileType
  sizeBytes: number
  chunkCount: number
  status: DocumentStatus
  knowledgeBaseId: string
  uploadedAt: Date
  processedAt?: Date
  errorMessage?: string
}

export interface UploadItem {
  id: string
  file: File
  progress: number
  status: 'waiting' | 'uploading' | 'processing' | 'done' | 'failed'
  errorMessage?: string
}
