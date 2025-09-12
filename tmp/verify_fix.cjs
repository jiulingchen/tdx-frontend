const fs = require('fs');

// 简化版的IPO解析函数，模拟我们修复后的逻辑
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
      if (inCapture) break;
      else continue;
    }
    if (!line.includes('｜')) continue;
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
        if (val) captured += (captured ? ' ' : '') + cleanupCell(val);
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

// 修复后的解析逻辑
function parseIpoFixed(section) {
  return {
    listDate: collectFieldByColumn(section, '上市日期') || pickField(section, '上市日期'),
    firstOpen: pickField(section, '上市首日开盘价') || collectFieldByColumn(section, '上市首日开盘价'),
    firstClose: pickField(section, '上市首日收盘价') || collectFieldByColumn(section, '上市首日收盘价'),
    issueVolume: pickField(section, '发行量(股)') || collectFieldByColumn(section, '发行量(股)'),
    issuePrice: pickField(section, '每股发行价') || collectFieldByColumn(section, '每股发行价') || 
                pickField(section, '每股发行价(元)') || collectFieldByColumn(section, '每股发行价(元)'),
    faceValue: pickField(section, '每股面值') || collectFieldByColumn(section, '每股面值') || 
               pickField(section, '每股面值(元)') || collectFieldByColumn(section, '每股面值(元)'),
    method: pickField(section, '发行方式') || collectFieldByColumn(section, '发行方式'),
    totalMv: pickField(section, '发行总市值') || collectFieldByColumn(section, '发行总市值') || 
             pickField(section, '发行总市 值') || collectFieldByColumn(section, '发行总市 值') ||
             pickField(section, '发行总市值(元)') || collectFieldByColumn(section, '发行总市值(元)') || 
             pickField(section, '发行总市 值(元)') || collectFieldByColumn(section, '发行总市 值(元)'),
    underwriter: pickField(section, '主承销商') || collectFieldByColumn(section, '主承销商')
  };
}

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
const ipoInfo = parseIpoFixed(sec2);

console.log('修复后的解析结果:');
console.log('==================');
for (const [key, value] of Object.entries(ipoInfo)) {
  console.log(`${key}: "${value}"`);
}
console.log('==================');

// 验证关键字段是否正确解析
console.log('\n关键字段验证:');
console.log('上市日期:', ipoInfo.listDate || '未解析');
console.log('首日开盘价:', ipoInfo.firstOpen || '未解析');
console.log('首日收盘价:', ipoInfo.firstClose || '未解析');
console.log('发行量:', ipoInfo.issueVolume || '未解析');
console.log('发行价:', ipoInfo.issuePrice || '未解析');
console.log('面值:', ipoInfo.faceValue || '未解析');
console.log('发行方式:', ipoInfo.method || '未解析');
console.log('总市值:', ipoInfo.totalMv || '未解析');
console.log('主承销商:', ipoInfo.underwriter || '未解析');