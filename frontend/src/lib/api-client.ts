import { API_BASE_URL } from '@/constants/app'

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public detail?: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(res.status, res.statusText, body?.detail)
  }
  
  if (res.status === 204) {
    return {} as T
  }
  
  const text = await res.text()
  if (!text) {
    return {} as T
  }
  
  return JSON.parse(text) as T
}

export const apiClient = {
  get: <T>(path: string) =>
    fetch(`${API_BASE_URL}${path}`).then(r => handleResponse<T>(r)),

  post: <T>(path: string, body?: unknown) =>
    fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    }).then(r => handleResponse<T>(r)),

  patch: <T>(path: string, body?: unknown) =>
    fetch(`${API_BASE_URL}${path}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    }).then(r => handleResponse<T>(r)),

  postForm: <T>(path: string, formData: FormData) =>
    fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      body: formData,
    }).then(r => handleResponse<T>(r)),

  delete: <T>(path: string) =>
    fetch(`${API_BASE_URL}${path}`, { method: 'DELETE' }).then(r => handleResponse<T>(r)),
}
