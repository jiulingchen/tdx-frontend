// 请求管理器，用于更好地管理组件生命周期中的请求
class RequestManager {
  private controllers: Map<string, AbortController> = new Map()

  // 创建或获取一个请求控制器
  getController(key: string): AbortController {
    // 如果已存在控制器，先取消之前的请求
    if (this.controllers.has(key)) {
      this.cancelRequest(key)
    }
    
    const controller = new AbortController()
    this.controllers.set(key, controller)
    return controller
  }

  // 取消特定请求
  cancelRequest(key: string): void {
    const controller = this.controllers.get(key)
    if (controller) {
      controller.abort()
      this.controllers.delete(key)
    }
  }

  // 取消所有请求
  cancelAllRequests(): void {
    for (const [key, controller] of this.controllers.entries()) {
      controller.abort()
    }
    this.controllers.clear()
  }

  // 移除控制器（请求完成后调用）
  removeController(key: string): void {
    this.controllers.delete(key)
  }
}

export const requestManager = new RequestManager()