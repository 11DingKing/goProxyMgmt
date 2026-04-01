export interface User {
  id: number
  username: string
  port: number
  protocol: string
  uuid: string
  enabled: boolean
  traffic_limit: number
  traffic_used: number
  expire_at: string | null
  remark: string
  created_at: string
  updated_at: string
}

export interface Proxy {
  id: number
  name: string
  type: string
  server: string
  port: number
  settings: string
  group_id: number | null
  latency: number
  enabled: boolean
  created_at: string
  updated_at: string
}

export interface ProxyGroup {
  id: number
  name: string
  type: string
  strategy: string
  proxies: Proxy[]
  remark: string
  created_at: string
  updated_at: string
}

export interface Rule {
  id: number
  type: string
  payload: string
  target: string
  priority: number
  enabled: boolean
  remark: string
  created_at: string
  updated_at: string
}

export interface UserProxy {
  id: number
  user_id: number
  user: User
  proxy_id: number | null
  proxy: Proxy | null
  group_id: number | null
  group: ProxyGroup | null
  priority: number
  created_at: string
  updated_at: string
}

export interface SystemStatus {
  status: string
  uptime: number
  mihomo_running: boolean
  version: string
  go_version: string
  os: string
  arch: string
}

export interface SystemStats {
  user_count: number
  active_user_count: number
  proxy_count: number
  rule_count: number
  connection_count: number
  upload_total: number
  download_total: number
  memory_usage: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  page_size: number
}
