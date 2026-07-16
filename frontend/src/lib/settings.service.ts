import { AppSettings } from '@/types/settings.types'
import { mockSettings } from '@/lib/mock-data'

export async function getSettings(): Promise<AppSettings> {
  await new Promise(r => setTimeout(r, 300))
  return { ...mockSettings }
}

export async function updateSettings(data: Partial<AppSettings>): Promise<AppSettings> {
  await new Promise(r => setTimeout(r, 300))
  return { ...mockSettings, ...data }
}
