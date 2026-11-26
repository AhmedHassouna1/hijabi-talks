
export interface ApiResponse<T = unknown> {
  success: boolean
  status: number
  message: string
  data: T
  errors: Record<string, string[]> | null
  timestamp: string
}

export interface ApiError {
  message: string
  status?: number
  errors?: Record<string, string[]> | null
}

export interface SystemHealthData {
  app: {
    name: string
    env: string
    debug: boolean
    version: string
    api_version: string
    locale: string
    fallback_locale: string
    timezone: string
  }
  services: {
    database: {
      status: 'connected' | 'disconnected'
      connection: string
      error: string | null
    }
    cache: {
      status: 'connected' | 'disconnected' | 'error'
      driver: string
    }
  }
  runtime: {
    php_version: string
    laravel_version: string
  }
}
