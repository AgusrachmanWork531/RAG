export type ThemeMode = 'light' | 'dark' | 'system'
export type ModelProvider = 'local' | 'ollama' | 'openai-compatible' | 'custom'
export type SearchStrategy = 'semantic' | 'keyword' | 'hybrid'

export interface AppSettings {
  general: GeneralSettings
  model: ModelSettings
  retrieval: RetrievalSettings
  appearance: AppearanceSettings
}

export interface GeneralSettings {
  workspaceName: string
  defaultKnowledgeBaseId: string
  defaultLanguage: string
  autoSaveChat: boolean
  citationDisplay: 'inline' | 'footnote' | 'hidden'
}

export interface ModelSettings {
  provider: ModelProvider
  model: string
  baseUrl: string
  temperature: number
  maxOutputTokens: number
  streaming: boolean
  apiKey: string
}

export interface RetrievalSettings {
  searchStrategy: SearchStrategy
  topK: number
  similarityThreshold: number
  rerankerEnabled: boolean
  maxContextChunks: number
  requireCitation: boolean
  includeSourceMetadata: boolean
  hybridSearchAlpha: number
}

export interface AppearanceSettings {
  theme: ThemeMode
  compactMode: boolean
  sidebarBehavior: 'always-open' | 'auto-collapse' | 'always-collapsed'
  responseFontSize: 'sm' | 'md' | 'lg'
}
