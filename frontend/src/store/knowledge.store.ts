import { create } from 'zustand'
import { KnowledgeBase } from '@/types/knowledge.types'
import { getKnowledgeBases } from '@/lib/knowledge-base.service'

interface KnowledgeState {
  knowledgeBases: KnowledgeBase[]
  activeKnowledgeBase: KnowledgeBase | null
  isLoading: boolean
  
  // Actions
  fetchKnowledgeBases: () => Promise<void>
  setActiveKnowledgeBase: (kb: KnowledgeBase | null) => void
  addKnowledgeBase: (kb: KnowledgeBase) => void
}

export const useKnowledgeStore = create<KnowledgeState>((set) => ({
  knowledgeBases: [],
  activeKnowledgeBase: null,
  isLoading: false,

  fetchKnowledgeBases: async () => {
    set({ isLoading: true })
    try {
      const kbs = await getKnowledgeBases()
      set({ knowledgeBases: kbs })
    } catch (error) {
      console.error(error)
    } finally {
      set({ isLoading: false })
    }
  },
  
  setActiveKnowledgeBase: (kb) => set({ activeKnowledgeBase: kb }),
  
  addKnowledgeBase: (kb) => set((state) => ({
    knowledgeBases: [kb, ...state.knowledgeBases]
  })),
}))
