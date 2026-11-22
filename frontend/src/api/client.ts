import axios, { AxiosError } from 'axios'
import type { ApiResponse, SystemHealthData } from '../types/api'

// Base API configuration
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
const API_BASE_URL = rawBaseUrl.endsWith('/v1') ? rawBaseUrl : `${rawBaseUrl.replace(/\/+$/, '')}/v1`

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000,
})

// Request Interceptor: Attach current locale and auth tokens
apiClient.interceptors.request.use((config) => {
  const currentLocale = localStorage.getItem('hijabi_talks_locale') || 'ar'
  config.headers['Accept-Language'] = currentLocale

  const token = localStorage.getItem('hijabi_talks_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Response Interceptor: Standardize API errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse>) => {
    const errorPayload = error.response?.data
    const formattedError = {
      message: errorPayload?.message || error.message || 'Network error occurred',
      status: error.response?.status,
      errors: errorPayload?.errors || null,
    }

    return Promise.reject(formattedError)
  }
)

/**
 * Foundation API Service
 */
export const foundationService = {
  /**
   * Check system health and service status
   */
  async checkHealth(): Promise<ApiResponse<SystemHealthData>> {
    const response = await apiClient.get<ApiResponse<SystemHealthData>>('/health')
    return response.data
  },
}
