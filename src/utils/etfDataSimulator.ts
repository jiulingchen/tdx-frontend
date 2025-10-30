/**
 * ETF数据模拟器
 * 用于生成模拟的ETF数据，用于前端开发和测试
 */

export interface EtfItem {
  symbol: string
  name: string
  market: 'SH' | 'SZ'
  lastPrice: number
  changePercent: number
  volume: number
  amount: number
  category: string
  open: number
  high: number
  low: number
  preClose: number
}

export class EtfDataSimulator {
  private static readonly ETF_CATEGORIES = [
    '宽基指数',
    '行业主题',
    '策略指数',
    '商品期货'
  ]

  private static readonly SH_ETF_PREFIXES = [
    '510', '511', '512', '513', '515', '516', '517', '518', '588'
  ]

  private static readonly SZ_ETF_PREFIXES = [
    '159'
  ]

  private static readonly ETF_NAMES = [
    '华夏上证50ETF',
    '华泰柏瑞沪深300ETF',
    '嘉实沪深300ETF',
    '华安中证银行ETF',
    '华夏中证5G通信主题ETF',
    '国泰CES半导体芯片ETF',
    '易方达深证100ETF',
    '汇添富中证主要消费ETF',
    '华夏科创50ETF',
    '华夏国证半导体芯片ETF',
    '南方中证500ETF',
    '华安创业板50ETF',
    '华夏中证新能源汽车ETF',
    '国泰中证全指证券公司ETF',
    '华泰柏瑞中证红利低波动ETF',
    '易方达中证海外中国互联网50ETF',
    '华夏中证人工智能主题ETF',
    '华安中证细分医药ETF',
    '国泰中证钢铁ETF',
    '南方中证申万有色金属ETF'
  ]

  /**
   * 生成模拟ETF数据
   */
  static generateEtfData(count: number = 50): EtfItem[] {
    const etfs: EtfItem[] = []
    
    for (let i = 0; i < count; i++) {
      const market = Math.random() > 0.6 ? 'SZ' : 'SH'
      const symbol = this.generateSymbol(market)
      const name = this.getRandomName()
      const category = this.getRandomCategory()
      
      // 生成价格数据
      const basePrice = this.generateBasePrice()
      const changePercent = this.generateChangePercent()
      const lastPrice = basePrice * (1 + changePercent / 100)
      const open = basePrice * (0.98 + Math.random() * 0.04)
      const high = Math.max(open, lastPrice) * (1 + Math.random() * 0.02)
      const low = Math.min(open, lastPrice) * (0.98 + Math.random() * 0.02)
      const preClose = basePrice
      
      // 生成成交量数据
      const volume = this.generateVolume()
      const amount = volume * lastPrice
      
      etfs.push({
        symbol,
        name,
        market,
        lastPrice: Number(lastPrice.toFixed(3)),
        changePercent: Number(changePercent.toFixed(2)),
        volume,
        amount: Number(amount.toFixed(2)),
        category,
        open: Number(open.toFixed(3)),
        high: Number(high.toFixed(3)),
        low: Number(low.toFixed(3)),
        preClose: Number(preClose.toFixed(3))
      })
    }
    
    return etfs
  }

  /**
   * 生成ETF代码
   */
  private static generateSymbol(market: 'SH' | 'SZ'): string {
    if (market === 'SH') {
      const prefix = this.SH_ETF_PREFIXES[Math.floor(Math.random() * this.SH_ETF_PREFIXES.length)]
      const suffix = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
      return prefix + suffix
    } else {
      const prefix = this.SZ_ETF_PREFIXES[Math.floor(Math.random() * this.SZ_ETF_PREFIXES.length)]
      const suffix = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
      return prefix + suffix
    }
  }

  /**
   * 获取随机ETF名称
   */
  private static getRandomName(): string {
    return this.ETF_NAMES[Math.floor(Math.random() * this.ETF_NAMES.length)]
  }

  /**
   * 获取随机分类
   */
  private static getRandomCategory(): string {
    return this.ETF_CATEGORIES[Math.floor(Math.random() * this.ETF_CATEGORIES.length)]
  }

  /**
   * 生成基础价格
   */
  private static generateBasePrice(): number {
    // 大部分ETF价格在1-10元之间
    return 1 + Math.random() * 9
  }

  /**
   * 生成涨跌幅
   */
  private static generateChangePercent(): number {
    // 涨跌幅在-10%到+10%之间，大部分在-5%到+5%之间
    const random = Math.random()
    if (random < 0.1) {
      // 10%概率大幅波动
      return (Math.random() - 0.5) * 20
    } else {
      // 90%概率小幅波动
      return (Math.random() - 0.5) * 10
    }
  }

  /**
   * 生成成交量
   */
  private static generateVolume(): number {
    // 成交量在10万到1000万之间
    const minVolume = 100000
    const maxVolume = 10000000
    return Math.floor(minVolume + Math.random() * (maxVolume - minVolume))
  }

  /**
   * 根据市场筛选ETF
   */
  static filterByMarket(etfs: EtfItem[], market: 'SH' | 'SZ' | 'ALL'): EtfItem[] {
    if (market === 'ALL') {
      return etfs
    }
    return etfs.filter(etf => etf.market === market)
  }

  /**
   * 根据分类筛选ETF
   */
  static filterByCategory(etfs: EtfItem[], categories: string[]): EtfItem[] {
    if (categories.length === 0) {
      return etfs
    }
    return etfs.filter(etf => categories.includes(etf.category))
  }

  /**
   * 根据价格范围筛选ETF
   */
  static filterByPriceRange(etfs: EtfItem[], minPrice?: number, maxPrice?: number): EtfItem[] {
    return etfs.filter(etf => {
      if (minPrice !== undefined && etf.lastPrice < minPrice) return false
      if (maxPrice !== undefined && etf.lastPrice > maxPrice) return false
      return true
    })
  }

  /**
   * 根据涨跌幅范围筛选ETF
   */
  static filterByChangeRange(etfs: EtfItem[], minChange?: number, maxChange?: number): EtfItem[] {
    return etfs.filter(etf => {
      if (minChange !== undefined && etf.changePercent < minChange) return false
      if (maxChange !== undefined && etf.changePercent > maxChange) return false
      return true
    })
  }

  /**
   * 根据成交量筛选ETF
   */
  static filterByVolumeLevel(etfs: EtfItem[], level: 'high' | 'medium' | 'low'): EtfItem[] {
    const volumes = etfs.map(etf => etf.volume)
    const avgVolume = volumes.reduce((sum, vol) => sum + vol, 0) / volumes.length
    
    return etfs.filter(etf => {
      switch (level) {
        case 'high':
          return etf.volume > avgVolume * 1.5
        case 'medium':
          return etf.volume > avgVolume * 0.5 && etf.volume < avgVolume * 1.5
        case 'low':
          return etf.volume < avgVolume * 0.5
        default:
          return true
      }
    })
  }

  /**
   * 排序ETF
   */
  static sortEtfs(etfs: EtfItem[], sortBy: string, sortOrder: 'asc' | 'desc' = 'asc'): EtfItem[] {
    return [...etfs].sort((a, b) => {
      let aValue: any, bValue: any
      
      switch (sortBy) {
        case 'symbol':
          aValue = a.symbol
          bValue = b.symbol
          break
        case 'name':
          aValue = a.name
          bValue = b.name
          break
        case 'price':
          aValue = a.lastPrice
          bValue = b.lastPrice
          break
        case 'change':
          aValue = a.changePercent
          bValue = b.changePercent
          break
        case 'volume':
          aValue = a.volume
          bValue = b.volume
          break
        default:
          return 0
      }
      
      if (sortOrder === 'desc') {
        return bValue > aValue ? 1 : -1
      } else {
        return aValue > bValue ? 1 : -1
      }
    })
  }

  /**
   * 搜索ETF
   */
  static searchEtfs(etfs: EtfItem[], keyword: string): EtfItem[] {
    if (!keyword) return etfs
    
    const lowerKeyword = keyword.toLowerCase()
    return etfs.filter(etf => 
      etf.symbol.toLowerCase().includes(lowerKeyword) ||
      etf.name.toLowerCase().includes(lowerKeyword) ||
      etf.category.toLowerCase().includes(lowerKeyword)
    )
  }
}
