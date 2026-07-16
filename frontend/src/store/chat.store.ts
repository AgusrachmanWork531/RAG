import { create } from 'zustand'
import type { ChatMessage, Conversation, GenerationStatus } from '@/types/chat.types'
import {
  createConversation,
  deleteConversation,
  getConversation,
  sendChatMessage,
  updateConversation,
} from '@/lib/chat.service'

interface ChatState {
  conversations: Conversation[]
  activeConversationId: string | null
  isGenerating: boolean
  generationStatus: GenerationStatus | null
  _cancelFlag: boolean

  // Setters
  setConversations: (conversations: Conversation[]) => void
  setActiveConversation: (id: string | null) => void

  // Actions
  startNewConversation: (knowledgeBaseId: string, knowledgeBaseName?: string) => Promise<string>
  loadConversation: (id: string) => Promise<void>
  sendMessage: (content: string, topK: number, knowledgeBaseId: string) => Promise<void>
  removeConversation: (id: string) => Promise<void>
  pinConversation: (id: string, isPinned: boolean) => Promise<void>
  renameConversation: (id: string, title: string) => Promise<void>
  stopGeneration: () => void
  addMessage: (conversationId: string, message: ChatMessage) => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  isGenerating: false,
  generationStatus: null,
  _cancelFlag: false,

  setConversations: (conversations) => set({ conversations }),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  addMessage: (conversationId, message) =>
    set((state) => {
      const active = state.conversations.find((c) => c.id === conversationId)
      if (!active) return state
      const messages = [...active.messages, message]
      const updated = {
        ...active,
        messages,
        updatedAt: new Date(),
        messageCount: messages.length,
      }
      return {
        conversations: state.conversations.map((c) =>
          c.id === conversationId ? updated : c,
        ),
      }
    }),

  startNewConversation: async (knowledgeBaseId, knowledgeBaseName = 'Local Documents') => {
    // Buat conversation di backend, lalu tambahkan ke store
    const conv = await createConversation({ knowledgeBaseId, knowledgeBaseName })
    set((state) => ({
      conversations: [conv, ...state.conversations],
      activeConversationId: conv.id,
      isGenerating: false,
      generationStatus: null,
      _cancelFlag: false,
    }))
    return conv.id
  },

  loadConversation: async (id) => {
    // Muat detail conversation (dengan messages) dari backend
    const conv = await getConversation(id)
    if (!conv) return
    set((state) => ({
      conversations: state.conversations.map((c) => (c.id === id ? conv : c)),
      activeConversationId: id,
    }))
  },

  sendMessage: async (content, topK, knowledgeBaseId) => {
    const { activeConversationId, addMessage, startNewConversation } = get()
    let currentId = activeConversationId

    // Jika belum ada conversation aktif, buat baru terlebih dahulu
    if (!currentId) {
      currentId = await startNewConversation(knowledgeBaseId)
    }

    // Tampilkan pesan user secara optimistic di UI
    addMessage(currentId, {
      id: 'usr-' + Date.now(),
      role: 'user',
      content,
      timestamp: new Date(),
    })

    set({ isGenerating: true, generationStatus: 'searching', _cancelFlag: false })

    try {
      // Kirim ke backend — backend akan simpan ke DB jika conversation_id valid
      const res = await sendChatMessage(content, topK, currentId)

      if (get()._cancelFlag) {
        set({ isGenerating: false, generationStatus: null, _cancelFlag: false })
        return
      }

      set({ generationStatus: 'generating' })

      // Tampilkan jawaban di UI
      addMessage(currentId, {
        id: 'ai-' + Date.now(),
        role: 'assistant',
        content: res.answer,
        sources: res.sources,
        timestamp: new Date(),
      })

      set({ isGenerating: false, generationStatus: null })
    } catch (err: unknown) {
      if (get()._cancelFlag) {
        set({ isGenerating: false, generationStatus: null, _cancelFlag: false })
        return
      }
      const message = err instanceof Error ? err.message : 'Something went wrong.'
      addMessage(currentId, {
        id: 'err-' + Date.now(),
        role: 'assistant',
        content: '**Error**: ' + message,
        timestamp: new Date(),
        generationStatus: 'error',
      })
      set({ isGenerating: false, generationStatus: 'error' })
    }
  },

  removeConversation: async (id) => {
    await deleteConversation(id)
    set((state) => ({
      conversations: state.conversations.filter((c) => c.id !== id),
      activeConversationId:
        state.activeConversationId === id ? null : state.activeConversationId,
    }))
  },

  pinConversation: async (id, isPinned) => {
    const updated = await updateConversation(id, { isPinned })
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, isPinned: updated.isPinned } : c,
      ),
    }))
  },

  renameConversation: async (id, title) => {
    const updated = await updateConversation(id, { title })
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, title: updated.title } : c,
      ),
    }))
  },

  stopGeneration: () => set({ _cancelFlag: true }),
}))
