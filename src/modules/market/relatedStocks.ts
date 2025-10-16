import { ref, computed } from 'vue'
import { MarketApiService } from './marketApiService'
import type { RelatedStocksData, RelatedStocksProps } from './types/relatedStocksTypes'
import { relatedStocksPerformanceMonitor } from '../../utils/relatedStocksPerformance'

// 性能优化：缓存和请求去重
const cache = new Map<string, { 
  data: RelatedStocksData | null, 
  timestamp: number, 
  loading?: boolean, 
  promise?: Promise<RelatedStocksData | null>,
  error?: string
}>()
const CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存
const MAX_CACHE_SIZE = 50 // 最大缓存条目数
const pendingRequests = new Map<string, Promise<RelatedStocksData | null>>()

// 缓存清理函数
function cleanupCache() {
  if (cache.size > MAX_CACHE_SIZE) {
    const entries = Array.from(cache.entries())
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp)
    const toDelete = entries.slice(0, entries.length - MAX_CACHE_SIZE)
    toDelete.forEach(([key]) => cache.delete(key))
  }
}

export function useRelatedStocks(props: RelatedStocksProps) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<RelatedStocksData | null>(null)

  const hasData = computed(() => !!data.value && (
    (data.value.sameMajorShareholder?.length ?? 0) > 0 ||
    (data.value.sameIndustry?.length ?? 0) > 0 ||
    (data.value.similarShareCapital?.length ?? 0) > 0 ||
    (data.value.sameRegion?.length ?? 0) > 0
  ))

  const fetchData = async (forceRefresh = false) => {
    if (!props.symbol || !props.market) return
    
    const cacheKey = `${props.symbol}-${props.market}-${props.limit || 1}`
    
    // 检查缓存
    if (!forceRefresh) {
      const cached = cache.get(cacheKey)
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        if (cached.data) {
          data.value = cached.data
          loading.value = false
          error.value = null
          relatedStocksPerformanceMonitor.recordCacheHit()
          return
        }
      }
    }
    
    // 检查是否有正在进行的请求
    if (pendingRequests.has(cacheKey)) {
      try {
        const result = await pendingRequests.get(cacheKey)
        if (result) {
          data.value = result
          loading.value = false
          error.value = null
        }
        return
      } catch (err) {
        // 如果pending请求失败，继续执行新的请求
      }
    }
    
    loading.value = true
    error.value = null
    
    // 清理缓存
    cleanupCache()
    
    const requestPromise = (async () => {
      try {
        relatedStocksPerformanceMonitor.startTimer('dataFetch')
        const resp = await MarketApiService.relatedStocks.getRelatedStocks({
          symbol: props.symbol,
          market: props.market,
          limit: props.limit || 1
        })

      // 解析content
      let content = ''
      if (resp?.items && Array.isArray(resp.items) && resp.items.length > 0 && (resp.items[0] as any).content) {
        content = (resp.items[0] as any).content as string
      } else if ((resp?.data as any)?.content) {
        content = (resp.data as any).content as string
      } else if (typeof resp?.data === 'string') {
        content = resp.data as string
      } else if (typeof (resp as any)?.content === 'string') {
        content = (resp as any).content as string
      }

        if (!content) {
          const emptyData = {
            sameMajorShareholder: [],
            sameIndustry: [],
            similarShareCapital: [],
            sameRegion: []
          }
          data.value = emptyData
          // 缓存空数据
          cache.set(cacheKey, { data: emptyData, timestamp: Date.now() })
          return emptyData
        }

        const parsedData = parseRelatedStocksContent(content)
        data.value = parsedData
        
        // 缓存解析后的数据
        cache.set(cacheKey, { data: parsedData, timestamp: Date.now() })
        
        // 记录性能指标
        const fetchTime = relatedStocksPerformanceMonitor.endTimer('dataFetch')
        const totalItems = parsedData.sameMajorShareholder.length + parsedData.sameIndustry.length + 
                          parsedData.similarShareCapital.length + parsedData.sameRegion.length
        relatedStocksPerformanceMonitor.recordDataFetch(true, fetchTime)
        relatedStocksPerformanceMonitor.recordParse(0, totalItems) // 解析时间在parseRelatedStocksContent中记录
        
        return parsedData
      } catch (e: any) {
        const errorMsg = e?.message || '获取关联个股数据失败'
        error.value = errorMsg
        
        // 记录错误性能指标
        const fetchTime = relatedStocksPerformanceMonitor.endTimer('dataFetch')
        relatedStocksPerformanceMonitor.recordDataFetch(false, fetchTime, errorMsg)
        relatedStocksPerformanceMonitor.recordError(errorMsg, { symbol: props.symbol, market: props.market })
        
        // 缓存错误状态
        cache.set(cacheKey, { data: null, timestamp: Date.now(), error: errorMsg })
        throw e
      } finally {
        loading.value = false
      }
    })()
    
    // 存储请求Promise用于去重
    pendingRequests.set(cacheKey, requestPromise)
    
    try {
      const result = await requestPromise
      return result
    } finally {
      // 清理pending请求
      pendingRequests.delete(cacheKey)
    }
  }

  return { loading, error, data, hasData, fetchData }
}

// 性能优化：预编译正则表达式
const REGEX_PATTERNS = {
  // 节标题匹配
  sectionTitle: /【(\d+)\.([^】]+)】/g,
  // 分组标题匹配
  groupTitle: /【([^】]+)】（共(\d+)家）/g,
  // 表格分隔线
  tableSeparator: /^[─\-\s]+$/gm,
  // 数据行匹配（同大股东个股）
  majorShareholderRow: /^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s{2,}([\-\d\.]+)\s{2,}([\-\d\.]+)\s{2,}(.+?)\s{2,}(.+?)\s{2,}(.+?)\s*$/,
  // 数据行匹配（同行业个股）
  sameIndustryRow: /^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s{2,}([\-\d\.]+)\s{2,}([\-\d\.]+)\s{2,}(.+?)\s{2,}([\-\d\.%]+)\s{2,}(.+?)\s*$/,
  // 数据行匹配（同地域个股）
  sameRegionRow: /^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s{2,}([\-\d\.]+)\s{2,}([\-\d\.]+)\s{2,}(.+?)\s{2,}(.+?)\s{2,}(.+?)\s*$/,
  // 数据行匹配（股本相近个股）
  similarShareCapitalRow: /^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s{2,}([\-\d\.]+)\s{2,}([\-\d\.]+)\s{2,}(.+?)\s{2,}(.+?)\s{2,}(.+?)\s*$/
}

// 性能优化：缓存解析结果
const parseCache = new Map<string, RelatedStocksData>()
const PARSE_CACHE_SIZE = 20

// 简单解析器：按模块标题分片解析
function parseRelatedStocksContent(content: string): RelatedStocksData {
  // 检查解析缓存
  if (parseCache.has(content)) {
    return parseCache.get(content)!
  }
  
  // 开始解析计时
  relatedStocksPerformanceMonitor.startTimer('parse')
  
  // 规范化内容（性能优化：减少正则表达式使用）
  const normalized = content
    .replace(/\r\n?/g, '\n')
    .replace(/[\t\u3000]+/g, ' ')

  const result: RelatedStocksData = {
    sameMajorShareholder: [],
    sameIndustry: [],
    similarShareCapital: [],
    sameRegion: []
  }

  type SectionKey = keyof RelatedStocksData

  // 性能优化：预编译章节匹配正则表达式
  const sectionPatterns: Array<{ key: SectionKey; regex: RegExp }> = [
    { key: 'sameMajorShareholder', regex: /【\s*\d*\.?\s*同大股东个股\s*】\s*截止日期[：:]\s*\d{4}-\d{2}-\d{2}/ },
    { key: 'sameIndustry', regex: /【\s*\d*\.?\s*同行业个股\s*】\s*截止日期[：:]\s*\d{4}-\d{2}-\d{2}/ },
    { key: 'similarShareCapital', regex: /【\s*\d*\.?\s*股本相近个股\s*】\s*截止日期[：:]\s*\d{4}-\d{2}-\d{2}/ },
    { key: 'sameRegion', regex: /【\s*\d*\.?\s*同地域个股\s*】\s*截止日期[：:]\s*\d{4}-\d{2}-\d{2}/ }
  ]

  // 定位各章节的起止范围
  interface SectionRange { key: SectionKey; start: number; end: number }
  const ranges: SectionRange[] = []
  for (const { key, regex } of sectionPatterns) {
    const m = normalized.match(regex)
    if (m && typeof m.index === 'number') {
      ranges.push({ key, start: m.index, end: normalized.length })
    } else {
      // 回退：使用宽松匹配（不含截止日期）但尽量选择靠后的匹配，避免匹配总览行
      const loose = normalized.match(new RegExp(regex.source.replace(/\\s\*截止日期\[：:]\\s\*\\d\{4}-\\d\{2}-\\d\{2}/, ''), ''))
      if (loose && typeof loose.index === 'number') {
        ranges.push({ key, start: loose.index, end: normalized.length })
      }
    }
  }
  // 依据起点排序并确定终点为下一个起点
  ranges.sort((a, b) => a.start - b.start)
  for (let i = 0; i < ranges.length; i++) {
    if (i < ranges.length - 1) {
      ranges[i].end = ranges[i + 1].start
    }
  }

  const splitLine = (line: string): string[] => {
    // 支持全角/半角竖线分隔
    const sep = line.includes('｜') ? '｜' : '|'
    return line.split(sep).map(s => s.trim()).filter(Boolean)
  }

  const isHeaderOrDivider = (line: string): boolean => {
    const pure = line.replace(/[\s\|｜]/g, '')
    // 排除表头关键词和分隔线
    if (/代码|名称|原因|营业部名称|合计/.test(pure)) return true
    if (/^[─-]+$/.test(pure)) return true
    return false
  }

  const looksLikeCode = (s: string): boolean => /^(\d{6}|[\w\-]{3,10})$/.test(s)

  for (const range of ranges) {
    const sectionText = normalized.slice(range.start, range.end)
    const lines = sectionText.split('\n').map(s => s.trim()).filter(Boolean)

    // 抓取组标题（基金/机构/行业/地域等）作为当前分组的 reason
    let currentGroupReason = ''

    for (const line of lines) {
      if (isHeaderOrDivider(line)) continue

      // 组标题示例： 【中国银行股份有限公司－嘉实沪深300交易型开放式指数证券投资基金】（共12家）
      // 提取括号中的机构名称
      const groupMatch = line.match(/^【(.+?)】（共\d+家）/)
      if (groupMatch) {
        currentGroupReason = groupMatch[1] || ''
        continue
      }

      // 优先：同大股东个股的完整列匹配（排名 代码 名称 EPS BVPS 营业收入 营业利润 净利润）
      if (range.key === 'sameMajorShareholder') {
        // 尝试多种匹配模式
        let mFull = null
        
        // 模式1：标准格式，使用多个空格分隔
        mFull = line.match(/^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s{2,}([\-\d\.]+)\s{2,}([\-\d\.]+)\s{2,}(.+?)\s{2,}(.+?)\s{2,}(.+?)\s*$/)
        
        // 模式2：更宽松的匹配，允许任意空格数量
        if (!mFull) {
          mFull = line.match(/^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s+([\-\d\.]+)\s+([\-\d\.]+)\s+(.+?)\s+(.+?)\s+(.+?)\s*$/)
        }
        
        // 模式3：最简单的匹配，按空格分割后取前8个字段
        if (!mFull) {
          const parts = line.trim().split(/\s+/)
          if (parts.length >= 8) {
            mFull = [line, parts[0], parts[1], parts[2], parts[3], parts[4], parts[5], parts[6], parts[7]]
          }
        }
        
        if (mFull) {
          const [, rank, code, name, eps, bvps, revenue, operatingProfit, netProfit] = mFull
          const reason = currentGroupReason
          result[range.key].push({ 
            rank: rank.trim(), 
            code: code.trim(), 
            name: name.trim(), 
            eps: eps.trim(), 
            bvps: bvps.trim(), 
            revenue: revenue.trim(), 
            operatingProfit: operatingProfit.trim(), 
            netProfit: netProfit.trim(), 
            reason 
          })
          continue
        }
      }

      // 优先：同行业个股的完整列匹配（排名 代码 名称 EPS BVPS 营业收入 净利润增长率 净利润）
      if (range.key === 'sameIndustry') {
        // 尝试多种匹配模式
        let mFull = null
        
        // 模式1：标准格式，使用多个空格分隔
        mFull = line.match(/^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s{2,}([\-\d\.]+)\s{2,}([\-\d\.]+)\s{2,}(.+?)\s{2,}([\-\d\.%]+)\s{2,}(.+?)\s*$/)
        
        // 模式2：更宽松的匹配，允许任意空格数量
        if (!mFull) {
          mFull = line.match(/^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s+([\-\d\.]+)\s+([\-\d\.]+)\s+(.+?)\s+([\-\d\.%]+)\s+(.+?)\s*$/)
        }
        
        // 模式3：最简单的匹配，按空格分割后取前8个字段
        if (!mFull) {
          const parts = line.trim().split(/\s+/)
          if (parts.length >= 8) {
            mFull = [line, parts[0], parts[1], parts[2], parts[3], parts[4], parts[5], parts[6], parts[7]]
          }
        }
        
        if (mFull) {
          const [, rank, code, name, eps, bvps, revenue, netProfitGrowth, netProfit] = mFull
          const reason = currentGroupReason
          result[range.key].push({ 
            rank: rank.trim(), 
            code: code.trim(), 
            name: name.trim(), 
            eps: eps.trim(), 
            bvps: bvps.trim(), 
            revenue: revenue.trim(), 
            netProfitGrowth: netProfitGrowth.trim(), 
            netProfit: netProfit.trim(), 
            reason 
          })
          continue
        }
      }

      // 优先：同地域个股的完整列匹配（排名 代码 名称 EPS BVPS 营业收入 营业利润 净利润）
      if (range.key === 'sameRegion') {
        // 尝试多种匹配模式
        let mFull = null
        
        // 模式1：标准格式，使用多个空格分隔
        mFull = line.match(/^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s{2,}([\-\d\.]+)\s{2,}([\-\d\.]+)\s{2,}(.+?)\s{2,}(.+?)\s{2,}(.+?)\s*$/)
        
        // 模式2：更宽松的匹配，允许任意空格数量
        if (!mFull) {
          mFull = line.match(/^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s+([\-\d\.]+)\s+([\-\d\.]+)\s+(.+?)\s+(.+?)\s+(.+?)\s*$/)
        }
        
        // 模式3：最简单的匹配，按空格分割后取前8个字段
        if (!mFull) {
          const parts = line.trim().split(/\s+/)
          if (parts.length >= 8) {
            mFull = [line, parts[0], parts[1], parts[2], parts[3], parts[4], parts[5], parts[6], parts[7]]
          }
        }
        
        if (mFull) {
          const [, rank, code, name, eps, bvps, revenue, operatingProfit, netProfit] = mFull
          const reason = currentGroupReason
          result[range.key].push({ 
            rank: rank.trim(), 
            code: code.trim(), 
            name: name.trim(), 
            eps: eps.trim(), 
            bvps: bvps.trim(), 
            revenue: revenue.trim(), 
            operatingProfit: operatingProfit.trim(), 
            netProfit: netProfit.trim(), 
            reason 
          })
          continue
        }
      }

      // 优先：股本相近个股的完整列匹配（排名 代码 名称 EPS BVPS 营业收入 营业利润 净利润）
      if (range.key === 'similarShareCapital') {
        // 尝试多种匹配模式
        let mFull = null
        
        // 模式1：标准格式，使用多个空格分隔
        mFull = line.match(/^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s{2,}([\-\d\.]+)\s{2,}([\-\d\.]+)\s{2,}(.+?)\s{2,}(.+?)\s{2,}(.+?)\s*$/)
        
        // 模式2：更宽松的匹配，允许任意空格数量
        if (!mFull) {
          mFull = line.match(/^\s*(\d+)\s+(\d{6})\s+([^\s]+(?:\s+[^\s]+)*?)\s+([\-\d\.]+)\s+([\-\d\.]+)\s+(.+?)\s+(.+?)\s+(.+?)\s*$/)
        }
        
        // 模式3：最简单的匹配，按空格分割后取前8个字段
        if (!mFull) {
          const parts = line.trim().split(/\s+/)
          if (parts.length >= 8) {
            mFull = [line, parts[0], parts[1], parts[2], parts[3], parts[4], parts[5], parts[6], parts[7]]
          }
        }
        
        if (mFull) {
          const [, rank, code, name, eps, bvps, revenue, operatingProfit, netProfit] = mFull
          const reason = currentGroupReason || '股本相近'
          result[range.key].push({ 
            rank: rank.trim(), 
            code: code.trim(), 
            name: name.trim(), 
            eps: eps.trim(), 
            bvps: bvps.trim(), 
            revenue: revenue.trim(), 
            operatingProfit: operatingProfit.trim(), 
            netProfit: netProfit.trim(), 
            reason 
          })
          continue
        }
      }

      // 1) 表格行优先（含分隔符）
      if (line.includes('｜') || line.includes('|')) {
        const cells = splitLine(line)
        if (cells.length >= 2) {
          const code = cells[0]
          const name = cells[1]
          const reason = (cells[2] || currentGroupReason || '').trim()
          if (looksLikeCode(code)) {
            result[range.key].push({ code, name, reason })
            continue
          }
        }
      }

      // 1.5) 通用的排名+代码+名称匹配（空格对齐表格，适用于所有分区）
      {
        // 名称使用惰性匹配，直到出现两个及以上空格（下一列开始）
        const m = line.match(/^\s*\d+\s+(\d{6})\s+(.+?)(\s{2,}|$)/)
        if (m) {
          const code = m[1]
          const name = (m[2] || '').trim()
          const reason = currentGroupReason
          result[range.key].push({ code, name, reason })
          continue
        }
      }

      // 2) 退化匹配：尝试匹配“代码 名称 原因”样式（空格分隔）
      const parts = line.split(/\s{2,}|\s+\-\s+|\s+/).filter(Boolean)
      if (parts.length >= 2) {
        // 情况A：行首为排名，第二列为证券代码
        if (/^\d+$/.test(parts[0]) && looksLikeCode(parts[1])) {
          const code = parts[1]
          const name = parts[2] || ''
          const reason = currentGroupReason
          if (looksLikeCode(code) && name) {
            result[range.key].push({ code, name, reason })
            continue
          }
        }
        // 情况B：行首直接为代码
        if (looksLikeCode(parts[0])) {
          const code = parts[0]
          const name = parts[1] || ''
          const reason = currentGroupReason
          if (name) {
            result[range.key].push({ code, name, reason })
            continue
          }
        }
        // 情况C：无排名但整行首部匹配“代码 + 名称 + 若干列”，用惰性匹配名称
        const m2 = line.match(/^\s*(\d{6})\s+(.+?)(\s{2,}|$)/)
        if (m2) {
          const code = m2[1]
          const name = (m2[2] || '').trim()
          const reason = currentGroupReason
          if (looksLikeCode(code) && name) {
            result[range.key].push({ code, name, reason })
            continue
          }
        }
      }
    }
  }

  // 记录解析性能
  const parseTime = relatedStocksPerformanceMonitor.endTimer('parse')
  const totalItems = result.sameMajorShareholder.length + result.sameIndustry.length + 
                    result.similarShareCapital.length + result.sameRegion.length
  relatedStocksPerformanceMonitor.recordParse(parseTime, totalItems)

  // 缓存解析结果
  if (parseCache.size >= PARSE_CACHE_SIZE) {
    const firstKey = parseCache.keys().next().value
    parseCache.delete(firstKey)
  }
  parseCache.set(content, result)

  return result
}

