import type { ConvertibleBondQuote } from '../types/cbTypes'

/**
 * 适配 WebSocket 返回的可转债行情数据到 ConvertibleBondQuote 接口
 * @param rawData WebSocket 返回的原始数据
 * @returns 适配后的 ConvertibleBondQuote 对象
 */
export function adaptCbQuote(rawData: any): ConvertibleBondQuote {
  console.log('Raw data received in adapter:', rawData);
  
  // 确保必要的字段存在并转换为正确的类型
  const adaptedQuote: ConvertibleBondQuote = {
    // 基础行情
    symbol: rawData.symbol || '',
    name: rawData.name || '',
    market: rawData.market || 'SH',
    lastPrice: 0,
    change: 0,
    changePercent: 0,
    
    // 交易数据
    volume: 0,
    turnover: 0,
    open: 0,
    high: 0,
    low: 0,
    prevClose: 0,
    
    // 可转债特有数据（如果WebSocket数据中没有这些字段，则使用默认值）
    conversionPremium: 0,
    bondYield: 0,
    impliedVolatility: 0,
    underlyingPrice: 0,
    underlyingChange: 0,
    underlyingChangePercent: 0,
    
    // 时间戳
    updateTime: ''
  }
  
  // 处理价格相关字段
  if (rawData.lastPrice !== undefined) {
    adaptedQuote.lastPrice = parseFloat(rawData.lastPrice) || 0;
  } else if (rawData.last !== undefined) {
    adaptedQuote.lastPrice = parseFloat(rawData.last) || 0;
  }
  
  // 处理涨跌额字段（支持多种可能的字段名）
  if (rawData.change !== undefined) {
    adaptedQuote.change = parseFloat(rawData.change) || 0;
  } else if (rawData.changeAmount !== undefined) {
    adaptedQuote.change = parseFloat(rawData.changeAmount) || 0;
  } else if (rawData.updown !== undefined) {
    adaptedQuote.change = parseFloat(rawData.updown) || 0;
  }
  
  // 处理涨跌幅字段（支持多种可能的字段名）
  if (rawData.changePercent !== undefined) {
    adaptedQuote.changePercent = parseFloat(rawData.changePercent) || 0;
  } else if (rawData.changepercent !== undefined) {
    adaptedQuote.changePercent = parseFloat(rawData.changepercent) || 0;
  } else if (rawData.updownPercent !== undefined) {
    adaptedQuote.changePercent = parseFloat(rawData.updownPercent) || 0;
  } else if (rawData.updownpercent !== undefined) {
    adaptedQuote.changePercent = parseFloat(rawData.updownpercent) || 0;
  }
  
  // 如果change和changePercent都是0，尝试根据last和pre_close计算
  if (adaptedQuote.change === 0 && adaptedQuote.changePercent === 0) {
    let last = adaptedQuote.lastPrice;
    let preClose = 0;
    
    // 获取昨收价
    if (rawData.prevClose !== undefined) {
      preClose = parseFloat(rawData.prevClose) || 0;
    } else if (rawData.pre_close !== undefined) {
      preClose = parseFloat(rawData.pre_close) || 0;
    } else if (rawData.preClose !== undefined) {
      preClose = parseFloat(rawData.preClose) || 0;
    }
    
    // 计算涨跌额和涨跌幅
    if (preClose !== 0) {
      adaptedQuote.change = last - preClose;
      adaptedQuote.changePercent = ((last - preClose) / preClose) * 100;
    }
  }
  
  // 处理交易数据字段
  if (rawData.volume !== undefined) {
    adaptedQuote.volume = parseFloat(rawData.volume) || 0;
  }
  
  if (rawData.amount !== undefined) {
    adaptedQuote.turnover = parseFloat(rawData.amount) || 0;
  } else if (rawData.turnover !== undefined) {
    adaptedQuote.turnover = parseFloat(rawData.turnover) || 0;
  }
  
  if (rawData.open !== undefined) {
    adaptedQuote.open = parseFloat(rawData.open) || 0;
  }
  
  if (rawData.high !== undefined) {
    adaptedQuote.high = parseFloat(rawData.high) || 0;
  }
  
  if (rawData.low !== undefined) {
    adaptedQuote.low = parseFloat(rawData.low) || 0;
  }
  
  if (rawData.prevClose !== undefined) {
    adaptedQuote.prevClose = parseFloat(rawData.prevClose) || 0;
  } else if (rawData.pre_close !== undefined) {
    adaptedQuote.prevClose = parseFloat(rawData.pre_close) || 0;
  } else if (rawData.preClose !== undefined) {
    adaptedQuote.prevClose = parseFloat(rawData.preClose) || 0;
  }
  
  // 处理时间戳
  adaptedQuote.updateTime = rawData.updateTime || rawData.timestamp || rawData.time || new Date().toISOString();
  
  // 确保所有数字字段都不是 NaN
  Object.keys(adaptedQuote).forEach(key => {
    const value = (adaptedQuote as any)[key];
    if (typeof value === 'number' && isNaN(value)) {
      (adaptedQuote as any)[key] = 0;
    }
  });
  
  console.log('Adapted quote:', adaptedQuote);
  return adaptedQuote;
}