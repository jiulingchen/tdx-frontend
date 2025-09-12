const fs = require('fs');

// 简化版的IPO解析函数，用于测试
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
        console.log(`比较标签: "${normalizedLabel}" vs "${label}"`);
        if (normalizedLabel === label) {
          valueColIndex = j + 1;
          const val = parts[valueColIndex] || '';
          captured += (captured ? ' ' : '') + cleanupCell(val);
          inCapture = true;
          console.log(`找到标签 "${label}"，值: "${val}"`);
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
  const re = new RegExp(`${label}\\s*｜([^\\r\\n｜]+)`, 'm');
  const m = section.match(re);
  const result = m ? cleanupCell(m[1]) : '';
  console.log(`正则匹配 "${label}": ${result}`);
  return result;
}

function extractSection(content, startPattern, endPattern) {
  const re = new RegExp(`${startPattern}\\r?\\n([\\n\\r\\s\\S]*?)(?=${endPattern})`, 'm');
  const m = content.match(re);
  return m ? m[1].trim() : '';
}

// 读取文件内容
const content = fs.readFileSync('/tmp/000011_profile.txt', 'utf8');

// 提取发行上市部分
const sec2 = extractSection(content, '^【2\\.发行上市】', '^(【|$)');

console.log('发行上市部分内容:');
console.log('==================');
const lines = sec2.split(/\r\n|\n/);
lines.forEach((line, index) => {
  console.log(`${index}: ${line}`);
});
console.log('==================');

// 测试标签标准化
console.log('\n标签标准化测试:');
const testLine = '｜发行量(股)                ｜                      4150万｜每股发行价(元)                ｜                      3.6000｜';
const parts = splitColumnsKeepEmpty(testLine);
parts.forEach((part, index) => {
  console.log(`列 ${index}: "${part}" -> 标准化: "${normalizeLabelText(part)}"`);
});

console.log('\n字段提取测试:');
console.log('上市日期:', collectFieldByColumn(sec2, '上市日期'));
console.log('首日开盘价:', collectFieldByColumn(sec2, '上市首日开盘价(元)'));
console.log('首日收盘价:', collectFieldByColumn(sec2, '上市首日收盘价(元)'));
console.log('发行量:', collectFieldByColumn(sec2, '发行量(股)'));
console.log('发行价:', collectFieldByColumn(sec2, '每股发行价(元)'));
console.log('面值:', collectFieldByColumn(sec2, '每股面值(元)'));
console.log('发行方式:', collectFieldByColumn(sec2, '发行方式'));
console.log('总市值:', collectFieldByColumn(sec2, '发行总市值(元)'));
console.log('主承销商:', collectFieldByColumn(sec2, '主承销商'));