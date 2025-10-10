/**
 * 公司概况性能测试工具
 */

import { parseCompanyProfileContentOptimized, clearParseCache } from '@/modules/market/companyProfileParser'
import { companyProfilePerformanceMonitor } from './companyProfilePerformance'

// 测试数据
const testContent = `
◇000001 平安银行 更新日期：2024-01-15

【1.基本资料】
公司名称｜平安银行股份有限公司
英文名称｜Ping An Bank Co., Ltd.
证券简称｜平安银行
证券代码｜000001
行业类别｜银行
上市日期｜1991-04-03
成立日期｜1987-12-22
注册资本｜194.59亿元
法人代表｜谢永林
公司董秘｜周强
联系电话｜0755-2216-6666
传真｜0755-2216-6667
公司网址｜www.pingan.com
电子信箱｜ir@pingan.com.cn
注册地址｜深圳市罗湖区深南东路5047号
办公地址｜深圳市罗湖区深南东路5047号
会计事务所｜普华永道中天会计师事务所

【2.发行上市】
上市日期｜1991-04-03
发行日期｜1991-03-15
首发开盘价｜10.00元
首发收盘价｜10.50元
发行价格｜1.00元
面值｜1.00元
发行方式｜公开发行
发行数量｜1000万股
发行总市值｜1000万元
发行费用｜50万元
募集资金净额｜950万元
主承销商｜平安证券
上市保荐人｜平安证券

【3.经营与简介】
经营范围｜吸收公众存款；发放短期、中期和长期贷款；办理国内外结算；办理票据承兑与贴现；发行金融债券；代理发行、代理兑付、承销政府债券；买卖政府债券、金融债券；从事同业拆借；买卖、代理买卖外汇；从事银行卡业务；提供信用证服务及担保；代理收付款项及代理保险业务；提供保管箱服务；经国务院银行业监督管理机构批准的其他业务。
主营业务｜商业银行业务
公司简介｜平安银行股份有限公司是中国平安保险（集团）股份有限公司控股的一家跨区域经营的股份制商业银行，为中国大陆12家全国性股份制商业银行之一。
历史介绍｜平安银行前身为深圳发展银行，成立于1987年，是中国内地首家公开上市的全国性股份制银行。

【4.关联企业】
2023-12-31｜中国平安保险(集团)股份有限公司｜控股股东｜52.38%｜1000000｜1200000｜保险业务
2023-12-31｜平安信托有限责任公司｜子公司｜100%｜500000｜600000｜信托业务
2023-12-31｜平安证券股份有限公司｜参股公司｜25%｜200000｜250000｜证券业务
`

/**
 * 性能测试函数
 */
export async function runCompanyProfilePerformanceTest() {
  console.log('🚀 开始公司概况性能测试...')
  
  // 重置性能监控
  companyProfilePerformanceMonitor.reset()
  clearParseCache()
  
  const testIterations = 100
  const results: number[] = []
  
  // 预热
  console.log('📊 预热阶段...')
  for (let i = 0; i < 10; i++) {
    parseCompanyProfileContentOptimized(testContent)
  }
  
  // 性能测试
  console.log(`📈 开始性能测试 (${testIterations}次迭代)...`)
  const startTime = performance.now()
  
  for (let i = 0; i < testIterations; i++) {
    const iterationStart = performance.now()
    const result = parseCompanyProfileContentOptimized(testContent)
    const iterationEnd = performance.now()
    
    results.push(iterationEnd - iterationStart)
    
    // 每10次迭代输出进度
    if ((i + 1) % 10 === 0) {
      console.log(`✅ 完成 ${i + 1}/${testIterations} 次迭代`)
    }
  }
  
  const endTime = performance.now()
  const totalTime = endTime - startTime
  
  // 分析结果
  const avgTime = results.reduce((sum, time) => sum + time, 0) / results.length
  const minTime = Math.min(...results)
  const maxTime = Math.max(...results)
  const p95Time = results.sort((a, b) => a - b)[Math.floor(results.length * 0.95)]
  
  // 获取性能指标
  const metrics = companyProfilePerformanceMonitor.getMetrics()
  
  console.log('\n📊 性能测试结果:')
  console.log('='.repeat(50))
  console.log(`总测试时间: ${totalTime.toFixed(2)}ms`)
  console.log(`平均解析时间: ${avgTime.toFixed(2)}ms`)
  console.log(`最快解析时间: ${minTime.toFixed(2)}ms`)
  console.log(`最慢解析时间: ${maxTime.toFixed(2)}ms`)
  console.log(`P95解析时间: ${p95Time.toFixed(2)}ms`)
  console.log(`缓存命中率: ${metrics.cacheHitRate.toFixed(1)}%`)
  console.log(`内存使用: ${metrics.memoryUsage.toFixed(2)}MB`)
  console.log('='.repeat(50))
  
  // 性能评估
  const performanceGrade = getPerformanceGrade(avgTime, metrics.cacheHitRate)
  console.log(`\n🎯 性能评级: ${performanceGrade}`)
  
  // 性能建议
  const suggestions = getPerformanceSuggestions(avgTime, metrics.cacheHitRate, metrics.memoryUsage)
  if (suggestions.length > 0) {
    console.log('\n💡 性能优化建议:')
    suggestions.forEach((suggestion, index) => {
      console.log(`${index + 1}. ${suggestion}`)
    })
  }
  
  return {
    totalTime,
    avgTime,
    minTime,
    maxTime,
    p95Time,
    cacheHitRate: metrics.cacheHitRate,
    memoryUsage: metrics.memoryUsage,
    performanceGrade,
    suggestions
  }
}

/**
 * 获取性能评级
 */
function getPerformanceGrade(avgTime: number, cacheHitRate: number): string {
  if (avgTime < 5 && cacheHitRate > 80) return 'A+ (优秀)'
  if (avgTime < 10 && cacheHitRate > 70) return 'A (良好)'
  if (avgTime < 20 && cacheHitRate > 60) return 'B (一般)'
  if (avgTime < 50 && cacheHitRate > 50) return 'C (需要优化)'
  return 'D (性能较差)'
}

/**
 * 获取性能优化建议
 */
function getPerformanceSuggestions(avgTime: number, cacheHitRate: number, memoryUsage: number): string[] {
  const suggestions: string[] = []
  
  if (avgTime > 20) {
    suggestions.push('解析时间过长，建议优化正则表达式或减少重复计算')
  }
  
  if (cacheHitRate < 70) {
    suggestions.push('缓存命中率较低，建议增加缓存策略或优化缓存键')
  }
  
  if (memoryUsage > 50) {
    suggestions.push('内存使用较高，建议检查内存泄漏或优化数据结构')
  }
  
  if (avgTime > 10 && cacheHitRate < 80) {
    suggestions.push('建议使用更智能的缓存策略，如LRU缓存')
  }
  
  if (suggestions.length === 0) {
    suggestions.push('性能表现良好，无需特别优化')
  }
  
  return suggestions
}

/**
 * 内存泄漏检测
 */
export function detectMemoryLeaks() {
  console.log('🔍 开始内存泄漏检测...')
  
  const initialMemory = performance.memory?.usedJSHeapSize || 0
  const iterations = 1000
  
  // 执行大量解析操作
  for (let i = 0; i < iterations; i++) {
    parseCompanyProfileContentOptimized(testContent + `\n测试数据${i}`)
  }
  
  // 强制垃圾回收
  if (global.gc) {
    global.gc()
  }
  
  const finalMemory = performance.memory?.usedJSHeapSize || 0
  const memoryIncrease = finalMemory - initialMemory
  
  console.log(`📊 内存使用情况:`)
  console.log(`初始内存: ${(initialMemory / 1024 / 1024).toFixed(2)}MB`)
  console.log(`最终内存: ${(finalMemory / 1024 / 1024).toFixed(2)}MB`)
  console.log(`内存增长: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB`)
  
  if (memoryIncrease > 10 * 1024 * 1024) { // 10MB
    console.log('⚠️ 检测到可能的内存泄漏')
  } else {
    console.log('✅ 未检测到明显的内存泄漏')
  }
  
  return {
    initialMemory,
    finalMemory,
    memoryIncrease,
    hasLeak: memoryIncrease > 10 * 1024 * 1024
  }
}

/**
 * 并发性能测试
 */
export async function runConcurrencyTest() {
  console.log('🔄 开始并发性能测试...')
  
  const concurrencyLevels = [1, 5, 10, 20, 50]
  const results: any[] = []
  
  for (const level of concurrencyLevels) {
    console.log(`测试并发级别: ${level}`)
    
    const promises = Array(level).fill(null).map(async (_, index) => {
      const start = performance.now()
      parseCompanyProfileContentOptimized(testContent + `\n并发测试${index}`)
      const end = performance.now()
      return end - start
    })
    
    const startTime = performance.now()
    const times = await Promise.all(promises)
    const endTime = performance.now()
    
    const avgTime = times.reduce((sum, time) => sum + time, 0) / times.length
    const totalTime = endTime - startTime
    
    results.push({
      concurrency: level,
      avgTime,
      totalTime,
      throughput: level / (totalTime / 1000) // 每秒处理数
    })
  }
  
  console.log('\n📊 并发测试结果:')
  console.log('='.repeat(60))
  console.log('并发级别\t平均时间(ms)\t总时间(ms)\t吞吐量(ops/s)')
  console.log('-'.repeat(60))
  
  results.forEach(result => {
    console.log(`${result.concurrency}\t\t${result.avgTime.toFixed(2)}\t\t${result.totalTime.toFixed(2)}\t\t${result.throughput.toFixed(2)}`)
  })
  
  return results
}
