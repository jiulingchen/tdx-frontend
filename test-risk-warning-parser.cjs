const { parseRiskWarning } = require('./src/modules/market/riskWarningParser.ts');

// 测试数据
const testData = "\r\n【监管问询】\r\n暂无数据\r\n\r\n【违规稽查】\r\n暂无数据\r\n\r\n【特别处理】\r\n暂无数据";

console.log("测试数据:");
console.log(JSON.stringify(testData));
console.log("\n解析结果:");
const result = parseRiskWarning(testData);
console.log(JSON.stringify(result, null, 2));