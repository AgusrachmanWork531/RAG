import { create } from 'zustand'
import { AppSettings } from '@/types/settings.types'
import { getSettings, updateSettings } from '@/lib/settings.service'

interface SettingsState {
  settings: AppSettings | null
  isLoading: boolean
  
  // Actions
  fetchSettings: () => Promise<void>
  saveSettings: (newSettings: Partial<AppSettings>) => Promise<void>
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  isLoading: false,

  fetchSettings: async () => {
    set({ isLoading: true })
    try {
      const s = await getSettings()
      set({ settings: s })
    } catch (error) {
      console.error(error)
    } finally {
      set({ isLoading: false })
    }
  },

  saveSettings: async (newSettings) => {
    set({ isLoading: true })
    try {
      const updated = await updateSettings(newSettings)
      set({ settings: updated })
    } catch (error) {
      console.error(error)
    } finally {
      set({ isLoading: false })
    }
  }
}))
