const fs = require('fs');

// 精确模拟解析过程
function isBorder(line) {
  return /[┌┬┐├┼┤└┴┘─]+/.test(line);
}

function normalizeLabelText(s) {
  return s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^[|｜]+|[|｜]+$/g, '').trim();
}

function splitColumnsKeepEmpty(line) {
  return line.split('｜').map((p) => p.trim());
}

function cleanupCell(text) {
  return (text || '')
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')
    .replace(/\r/g, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[|｜]+|[|｜]+$/g, '')
    .trim();
}

function collectFieldByColumn(section, label) {
  const lines = section.split(/\r\n|\n/);
  let captured = '';
  let valueColIndex = -1;
  let inCapture = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isBorder(line)) {
      if (inCapture) {
        break;
      } else {
        continue;
      }
    }
    if (!line.includes('｜')) {
      continue;
    }
    
    const parts = splitColumnsKeepEmpty(line);
    
    // try find label cell on this line
    if (!inCapture) {
      for (let j = 0; j < parts.length; j++) {
        const normalizedLabel = normalizeLabelText(parts[j]);
        if (normalizedLabel === label) {
          valueColIndex = j + 1;
          const val = parts[valueColIndex] || '';
          captured += (captured ? ' ' : '') + cleanupCell(val);
          inCapture = true;
          break;
        }
      }
    } else {
      // continuation lines: append same column index if exists
      if (valueColIndex >= 0 && valueColIndex < parts.length) {
        const val = parts[valueColIndex] || '';
        if (val) {
          captured += (captured ? ' ' : '') + cleanupCell(val);
        }
      } else {
        break;
      }
    }
  }
  return captured.trim();
}

function pickField(section, label) {
  // 转义正则表达式中的特殊字符
  const escapedLabel = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`${escapedLabel}\\s*｜([^\\r\\n｜]+)`, 'm');
  const m = section.match(re);
  return m ? cleanupCell(m[1]) : '';
}

// 读取发行上市部分内容
const content = fs.readFileSync('/tmp/ipo_section.txt', 'utf8');

// 提取真正的发行上市部分（从【2.发行上市】到【3.上市定价预测】之间）
const match = content.match(/【2\.发行上市】\s*([\s\S]*?)\s*【3\.上市定价预测】/);
const sec2 = match ? match[1].trim() : '';

console.log('真正的发行上市部分内容:');
console.log('==================');
console.log(sec2);
console.log('==================');

// 测试解析
console.log('\n=== 测试解析 ===');

const results = {
  listDate: collectFieldByColumn(sec2, '上市日期') || pickField(sec2, '上市日期'),
  method: collectFieldByColumn(sec2, '发行方式') || pickField(sec2, '发行方式'),
  issueVolume: collectFieldByColumn(sec2, '发行量(股)') || pickField(sec2, '发行量(股)'),
  issuePrice: collectFieldByColumn(sec2, '每股发行价(元)') || pickField(sec2, '每股发行价(元)'),
  faceValue: collectFieldByColumn(sec2, '每股面值(元)') || pickField(sec2, '每股面值(元)'),
  firstOpen: collectFieldByColumn(sec2, '上市首日开盘价(元)') || pickField(sec2, '上市首日开盘价(元)'),
  firstClose: collectFieldByColumn(sec2, '上市首日收盘价(元)') || pickField(sec2, '上市首日收盘价(元)'),
  totalMv: collectFieldByColumn(sec2, '发行总市值(元)') || pickField(sec2, '发行总市值(元)') || 
           collectFieldByColumn(sec2, '发行总市 值(元)') || pickField(sec2, '发行总市 值(元)'),
  underwriter: collectFieldByColumn(sec2, '主承销商') || pickField(sec2, '主承销商')
};

for (const [key, value] of Object.entries(results)) {
  console.log(`${key}: "${value}"`);
}

console.log('\n=== 验证关键字段 ===');
console.log('上市日期:', results.listDate || '❌ 未解析');
console.log('发行方式:', results.method || '❌ 未解析');
console.log('发行量:', results.issueVolume || '❌ 未解析');
console.log('发行价:', results.issuePrice || '❌ 未解析');
console.log('面值:', results.faceValue || '❌ 未解析');
console.log('首日开盘价:', results.firstOpen || '❌ 未解析');
console.log('首日收盘价:', results.firstClose || '❌ 未解析');
console.log('总市值:', results.totalMv || '❌ 未解析');
console.log('主承销商:', results.underwriter || '❌ 未解析');