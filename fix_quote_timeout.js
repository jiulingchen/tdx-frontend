// 修复quote接口超时问题
const fs = require('fs');
const path = require('path');

const filePath = 'src/api/market.ts';

// 读取文件
let content = fs.readFileSync(filePath, 'utf8');

// 查找getQuote方法并添加超时设置
const getQuoteRegex = /async getQuote\(symbol: string, market: 'SH' \| 'SZ' = 'SZ'\): Promise<Quote> \{[\s\S]*?const res = await http\.get\('\/api\/market\/quote', \{[\s\S]*?params: \{ symbol, market \}[\s\S]*?\}\)/;

const newGetQuote = `async getQuote(symbol: string, market: 'SH' | 'SZ' = 'SZ'): Promise<Quote> {
    const key = \`quote:\${symbol}:\${market}\`
    const hit = marketCache.get<Quote>(key)
    if (hit) return hit
    
    try {
      const res = await http.get('/api/market/quote', { 
        params: { symbol, market },
        timeout: 30000  // 增加超时时间到30秒
      })`;

content = content.replace(getQuoteRegex, newGetQuote);

// 写回文件
fs.writeFileSync(filePath, content, 'utf8');

console.log('修复完成：为quote接口增加了30秒超时时间');
