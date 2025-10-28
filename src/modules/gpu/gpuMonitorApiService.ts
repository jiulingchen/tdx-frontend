/**
 * GPU监控API服务
 * 提供GPU节点监控、任务状态等API调用
 */
import http from '../../api/http.js'
import type { AxiosResponse } from 'axios'

// API响应基础类型
interface ApiResponse<T = any> {
  items?: T[]
  data?: T
  code?: number
  message?: string
  success?: boolean
}

// GPU监控数据类型
export interface GpuMonitorData {
  nodes: GpuNode[]
  tasks: Task[]
}

export interface GpuNode {
  id: string
  host: string
  status: 'online' | 'offline'
  cpu: number
  ram: number
  gpus: GpuDevice[]
  queueLen: number
}

export interface GpuDevice {
  id: string
  name: string
  util: number
  mem: number
  temp: number
}

export interface Task {
  id: string
  type: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  priority: number
  duration: number
}

/**
 * GPU监控API服务
 */
export class GpuMonitorApiService {
  /**
   * 获取GPU监控数据
   */
  static async getGpuMonitorData(): Promise<ApiResponse<GpuMonitorData>> {
    const response: AxiosResponse<ApiResponse<GpuMonitorData>> = await http.get('/api/gpu/monitor/data')
    return response.data
  }

  /**
   * 获取GPU节点列表
   */
  static async getGpuNodes(): Promise<ApiResponse<GpuNode[]>> {
    const response: AxiosResponse<ApiResponse<GpuNode[]>> = await http.get('/api/gpu/monitor/nodes')
    return response.data
  }

  /**
   * 获取任务列表
   */
  static async getTasks(): Promise<ApiResponse<Task[]>> {
    const response: AxiosResponse<ApiResponse<Task[]>> = await http.get('/api/gpu/monitor/tasks')
    return response.data
  }

  /**
   * 获取特定节点的GPU设备信息
   */
  static async getNodeGpus(nodeId: string): Promise<ApiResponse<GpuDevice[]>> {
    const response: AxiosResponse<ApiResponse<GpuDevice[]>> = await http.get(`/api/gpu/monitor/nodes/${nodeId}/gpus`)
    return response.data
  }
}

export default GpuMonitorApiService
