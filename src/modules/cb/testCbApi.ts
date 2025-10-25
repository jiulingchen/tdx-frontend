import { CbQuoteApiService } from './cbApiService'

// 测试可转债API返回的数据格式
async function testCbApi() {
  try {
    console.log('Testing CbQuoteApiService.getQuote with symbol: 113592, market: SH')
    const result = await CbQuoteApiService.getQuote({ symbol: '113592', market: 'SH' })
    console.log('API Response:', result)
    
    if (result.success && result.data) {
      console.log('Data fields:')
      const data = result.data as any;
      Object.keys(data).forEach(key => {
        console.log(`  ${key}: ${data[key]} (type: ${typeof data[key]})`)
      })
    }
  } catch (error) {
    console.error('Error testing CbQuoteApiService:', error)
  }
}

// 执行测试
testCbApi()