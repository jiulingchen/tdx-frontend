import { parseRiskWarning } from './riskWarningParser'

// 测试示例数据
const testData = "【4.风险提示】\r\n【监管问询】\r\n暂无数据\r\n\r\n【违规稽查】\r\n暂无数据\r\n\r\n【特别处理】\r\n暂无数据\r\n"

console.log('测试数据:')
console.log(testData)

// 简化测试，直接在浏览器环境中验证
console.log('\n请在浏览器控制台中测试解析器')

const result = parseRiskWarning(testData)

console.log('\n解析结果:')
console.log(JSON.stringify(result, null, 2))