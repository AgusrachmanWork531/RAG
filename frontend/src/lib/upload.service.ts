import { apiClient } from '@/lib/api-client'
import type { UploadResponse } from '@/types/api.types'

export async function uploadDocument(
  file: File,
  autoIngest: boolean = true,
  onProgress: (progress: number) => void
): Promise<UploadResponse> {
  let fakeProgress = 8
  onProgress(fakeProgress)
  const interval = window.setInterval(() => {
    fakeProgress = Math.min(fakeProgress + 12, 88)
    onProgress(fakeProgress)
  }, 180)

  try {
    const formData = new FormData()
    formData.append('file', file)
    const response = await apiClient.postForm<UploadResponse>('/upload?auto_ingest=' + String(autoIngest), formData)
    onProgress(100)
    return response
  } finally {
    window.clearInterval(interval)
  }
}
