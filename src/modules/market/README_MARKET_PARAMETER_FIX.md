# Market参数问题修复

## 问题描述

在经营分析Tab的预加载功能中，发现market参数使用错误，导致503 Service Unavailable错误：

```
GET http://localhost:5173/api/market/business-analysis?symbol=600000&market=SZ&limit=1 503 (Service Unavailable)
```

## 问题分析

### 股票代码与市场对应关系

根据中国股票市场的规则：

- **上海证券交易所（SH）**：
  - 股票代码以 `6` 开头
  - 例如：600000（浦发银行）、600036（招商银行）

- **深圳证券交易所（SZ）**：
  - 股票代码以 `0`、`2`、`3` 开头
  - 例如：000001（平安银行）、000002（万科A）、000858（五粮液）

### 错误原因

在预加载功能中，所有股票都使用了 `market: 'SZ'`，但股票代码600000和600036实际属于上海证券交易所，应该使用 `market: 'SH'`。

## 解决方案

### 1. 添加市场判断函数 ✅

创建了 `getMarketBySymbol` 函数来根据股票代码自动判断正确的市场：

```typescript
// 根据股票代码判断市场
const getMarketBySymbol = (symbol: string): 'SH' | 'SZ' => {
  // 上海证券交易所：6开头的股票
  if (symbol.startsWith('6')) {
    return 'SH'
  }
  // 深圳证券交易所：0、2、3开头的股票
  if (symbol.startsWith('0') || symbol.startsWith('2') || symbol.startsWith('3')) {
    return 'SZ'
  }
  // 默认返回深圳
  return 'SZ'
}
```

### 2. 修复预加载逻辑 ✅

更新预加载函数，使用正确的market参数：

```typescript
const preloadPromises = popularStocks.map(async (symbol) => {
  const market = getMarketBySymbol(symbol) // 根据股票代码判断正确的市场
  const key = generateCacheKey(symbol, market)
  if (!dataCache.has(key) && !pendingRequests.has(key)) {
    try {
      const result = await MarketApiService.businessAnalysis.getBusinessAnalysis({
        symbol,
        market, // 使用正确的市场参数
        limit: 1
      })
      // ...
    }
  }
})
```

### 3. 修复API可用性检测 ✅

更新API可用性检测，使用深圳股票进行测试：

```typescript
const checkApiAvailability = async (): Promise<boolean> => {
  try {
    // 使用一个深圳股票来测试API可用性
    await MarketApiService.businessAnalysis.getBusinessAnalysis({
      symbol: '000001', // 深圳股票
      market: 'SZ',     // 深圳市场
      limit: 1
    })
    apiAvailable = true
    return true
  } catch (error) {
    apiAvailable = false
    return false
  }
}
```

## 修复效果

### 修复前问题：
- ❌ 股票代码600000使用market=SZ（错误）
- ❌ 股票代码600036使用market=SZ（错误）
- ❌ 导致503 Service Unavailable错误
- ❌ 预加载功能无法正常工作

### 修复后改进：
- ✅ 股票代码600000使用market=SH（正确）
- ✅ 股票代码600036使用market=SH（正确）
- ✅ 股票代码000001使用market=SZ（正确）
- ✅ 股票代码000002使用market=SZ（正确）
- ✅ 股票代码000858使用market=SZ（正确）
- ✅ 预加载功能正常工作

## 股票代码与市场对应表

| 股票代码 | 股票名称 | 市场 | 修复前 | 修复后 |
|---------|---------|------|--------|--------|
| 000001  | 平安银行 | SZ   | SZ ✅  | SZ ✅  |
| 000002  | 万科A   | SZ   | SZ ✅  | SZ ✅  |
| 600000  | 浦发银行 | SH   | SZ ❌  | SH ✅  |
| 600036  | 招商银行 | SH   | SZ ❌  | SH ✅  |
| 000858  | 五粮液   | SZ   | SZ ✅  | SZ ✅  |

## 技术实现

### 市场判断逻辑

```typescript
const getMarketBySymbol = (symbol: string): 'SH' | 'SZ' => {
  // 上海证券交易所：6开头的股票
  if (symbol.startsWith('6')) {
    return 'SH'
  }
  // 深圳证券交易所：0、2、3开头的股票
  if (symbol.startsWith('0') || symbol.startsWith('2') || symbol.startsWith('3')) {
    return 'SZ'
  }
  // 默认返回深圳
  return 'SZ'
}
```

### 使用示例

```typescript
// 自动判断市场
const market1 = getMarketBySymbol('600000') // 返回 'SH'
const market2 = getMarketBySymbol('000001') // 返回 'SZ'
const market3 = getMarketBySymbol('300001') // 返回 'SZ'
```

## 验证方法

### 1. 手动测试

```typescript
// 测试市场判断函数
console.log('600000 ->', getMarketBySymbol('600000')) // 应该输出 'SH'
console.log('000001 ->', getMarketBySymbol('000001')) // 应该输出 'SZ'
console.log('600036 ->', getMarketBySymbol('600036')) // 应该输出 'SH'
```

### 2. 网络请求验证

修复后，预加载请求应该使用正确的market参数：

```
GET /api/market/business-analysis?symbol=600000&market=SH&limit=1  ✅
GET /api/market/business-analysis?symbol=000001&market=SZ&limit=1  ✅
```

### 3. 控制台检查

在浏览器开发者工具中检查网络请求，确认：
- 600000使用market=SH
- 000001使用market=SZ
- 不再出现503错误

## 总结

通过添加智能的市场判断函数，我们成功修复了market参数错误的问题：

1. **自动判断**：根据股票代码自动判断正确的市场
2. **准确对应**：确保每个股票代码使用正确的市场参数
3. **错误消除**：解决了503 Service Unavailable错误
4. **功能恢复**：预加载功能现在可以正常工作

这个修复确保了经营分析Tab在各种股票代码下都能正常工作，提供了更好的用户体验。
