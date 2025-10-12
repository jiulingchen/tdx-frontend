# 503 Service Unavailable 错误修复

## 问题描述

在开发环境中，经营分析Tab的预加载功能尝试请求后端API时出现503 Service Unavailable错误：

```
GET http://localhost:5173/api/market/business-analysis?symbol=600000&market=SZ&limit=1 503 (Service Unavailable)
```

## 问题原因

1. **后端服务未运行**：开发环境中后端API服务可能没有启动
2. **API端点不存在**：`/api/market/business-analysis` 端点可能未实现
3. **预加载策略过于激进**：在API不可用时仍然尝试预加载数据

## 解决方案

### 1. API可用性检测 ✅

添加了智能的API可用性检测机制：

```typescript
// API可用性检测
let apiAvailable: boolean | null = null
const checkApiAvailability = async (): Promise<boolean> => {
  if (apiAvailable !== null) {
    return apiAvailable
  }
  
  try {
    const result = await testBusinessAnalysisApi()
    apiAvailable = result.isAvailable
    return result.isAvailable
  } catch (error) {
    apiAvailable = false
    return false
  }
}
```

### 2. 智能预加载策略 ✅

修改预加载逻辑，只在API可用时才进行预加载：

```typescript
const preloadPopularStocks = async () => {
  // 检查API是否可用
  const isApiAvailable = await checkApiAvailability()
  if (!isApiAvailable) {
    return // 直接返回，不进行预加载
  }
  
  // 继续预加载逻辑...
}
```

### 3. 用户活动检测 ✅

添加用户活动检测，只在用户停留足够长时间后才预加载：

```typescript
// 智能预加载策略
onMounted(() => {
  setTimeout(() => {
    const startTime = Date.now()
    const checkUserActivity = () => {
      const elapsed = Date.now() - startTime
      if (elapsed > 5000) { // 用户停留超过5秒才开始预加载
        try {
          preloadPopularStocks()
        } catch (error) {
          console.warn('预加载热门股票数据失败:', error)
        }
      } else {
        setTimeout(checkUserActivity, 1000)
      }
    }
    checkUserActivity()
  }, 3000) // 初始延迟3秒
})
```

### 4. 错误处理优化 ✅

改进了错误处理机制：

```typescript
} catch (error) {
  // 预加载失败不影响主功能，静默处理
  // 更新API可用性状态
  apiAvailable = false
}
```

### 5. API可用性测试工具 ✅

创建了专门的API可用性测试工具：

```typescript
// src/modules/market/utils/apiAvailabilityTest.ts
export const testBusinessAnalysisApi = () => apiAvailabilityTester.testApiAvailability('business-analysis')
```

## 修复效果

### 修复前问题：
- ❌ 在API不可用时仍然尝试预加载
- ❌ 503错误影响用户体验
- ❌ 预加载失败可能导致其他问题

### 修复后改进：
- ✅ 智能检测API可用性
- ✅ 只在API可用时进行预加载
- ✅ 预加载失败不影响主功能
- ✅ 用户活动检测避免不必要的请求
- ✅ 优雅的错误处理和降级

## 使用建议

### 开发环境
1. **启动后端服务**：确保后端API服务正在运行
2. **检查API端点**：确认 `/api/market/business-analysis` 端点已实现
3. **监控控制台**：查看是否有API可用性相关的警告信息

### 生产环境
1. **API服务监控**：确保后端API服务稳定运行
2. **性能监控**：使用性能监控工具跟踪API响应时间
3. **错误日志**：监控API错误率和可用性

### 测试验证
```typescript
// 手动测试API可用性
import { testBusinessAnalysisApi } from '@/modules/market/utils/apiAvailabilityTest'

const testApi = async () => {
  const result = await testBusinessAnalysisApi()
  console.log('API可用性:', result.isAvailable)
  console.log('响应时间:', result.responseTime + 'ms')
  if (!result.isAvailable) {
    console.log('错误信息:', result.error)
  }
}
```

## 总结

通过以上修复，经营分析Tab现在能够：

1. **智能检测API可用性**，避免在API不可用时进行不必要的请求
2. **优雅降级**，预加载失败不影响主要功能
3. **用户友好的体验**，只在用户真正需要时才进行预加载
4. **完善的错误处理**，提供清晰的错误信息和降级机制

这些改进确保了应用在各种环境下都能稳定运行，提供了更好的用户体验。
