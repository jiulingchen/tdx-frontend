// TypeScript type definitions for TDX Trading System
// This file serves as the main entry point for all types

// Export lightweight API types
export * from './api'

// Export generated types from OpenAPI specification
export * from './generated/api-types'

// Type utilities
export type ApiRequest<T = any> = T
export type ApiSuccessResponse<T> = T
export type ApiErrorResponse = any

// Generic API client types
export interface ApiClient {
  get(url: string, params?: Record<string, any>): Promise<any>
  post(url: string, data?: any): Promise<any>
  put(url: string, data?: any): Promise<any>
  delete(url: string): Promise<any>
}

// Request/Response wrapper types
export interface RequestOptions {
  headers?: Record<string, string>
  timeout?: number
  retries?: number
}

export interface ResponseWrapper<T> {
  data: T
  status: number
  statusText: string
  headers: Record<string, string>
}

// Export type helpers
export type ExtractApiResponse<T> = T extends any ? any : never
export type ExtractPaginatedResponse<T> = T extends any ? any : never 
// Navigation types
export * from './navigation'
