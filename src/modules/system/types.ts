export interface PageParams {
  page?: number
  pageSize?: number
  keyword?: string
  [key: string]: any
}

export interface PageResult<T> {
  items: T[]
  total: number
}

export type UserStatus = 'enabled' | 'disabled'

export interface SystemUser {
  id: number
  username: string
  email: string
  roles: string[]
  status: UserStatus
  createdAt?: string
  updatedAt?: string
}

export interface SystemRole {
  id: number
  name: string
  description?: string
  permissions?: string[]
  createdAt?: string
  updatedAt?: string
}

export interface SystemPermission {
  id: number
  code: string
  name: string
  description?: string
  createdAt?: string
  updatedAt?: string
}

export interface SystemMenu {
  id: number
  name: string
  path: string
  icon?: string
  order?: number
  parentId?: number | null
  children?: SystemMenu[]
  permission?: string
}

export interface SystemAuditLog {
  id: number
  timestamp: string
  user: string
  action: string
  resource: string
  ip?: string
  result: 'success' | 'failure'
  details?: any
}

export interface SystemConfig {
  systemName: string
  defaultLocale: string
  sessionExpireMinutes: number
  forceHttps: boolean
}








