const fs = require('fs');

// 从项目中导入解析器
const { parseIpoIsolated } = require('../src/modules/market/ipoInfoParser.ts');

// 读取文件内容
const content = fs.readFileSync('/tmp/000011_profile.txt', 'utf8');

// 提取发行上市部分
function extractSection(content, startPattern, endPattern) {
  const re = new RegExp(`${startPattern}\\r?\\n([\\n\\r\\s\\S]*?)(?=${endPattern})`, 'm');
  const m = content.match(re);
  return m ? m[1].trim() : '';
}

const sec2 = extractSection(content, '^【2\\.发行上市】', '^(【|$)');

console.log('发行上市部分内容:');
console.log('==================');
console.log(sec2);
console.log('==================');

// 使用修复后的解析器解析IPO信息
const ipoInfo = parseIpoIsolated(sec2, content);

console.log('解析结果:');
console.log('==================');
console.log(ipoInfo);
console.log('==================');