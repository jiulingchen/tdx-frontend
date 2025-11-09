/**
 * 请求控制器服务
 * 管理请求取消，避免全局状态交叉
 */

export class RequestControllerService {
  private controllers: AbortController[] = []

  /**
   * 创建新的请求控制器
   */
  createController(): AbortController {
    const controller = new AbortController()
    this.controllers.push(controller)
    return controller
  }

  /**
   * 取消所有正在进行的请求
   */
  cancelAll(): void {
    this.controllers.forEach(controller => {
      try {
        controller.abort()
      } catch (err) {
        // 忽略取消错误
      }
    })
    this.controllers = []
  }

  /**
   * 移除指定的控制器
   */
  removeController(controller: AbortController): void {
    const index = this.controllers.indexOf(controller)
    if (index > -1) {
      this.controllers.splice(index, 1)
    }
  }

  /**
   * 清理所有控制器
   */
  dispose(): void {
    this.cancelAll()
  }
}

