// 测试实际的解析器
const fs = require('fs');

// 读取实际数据
const content = fs.readFileSync('/tmp/real_ipo_section.txt', 'utf8');

// 从项目中复制解析逻辑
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

// 实际解析
const ipoData = {
  listDate: collectFieldByColumn(content, '上市日期'),
  firstOpen: collectFieldByColumn(content, '上市首日开盘价(元)'),
  firstClose: collectFieldByColumn(content, '上市首日收盘价(元)'),
  issueVolume: collectFieldByColumn(content, '发行量(股)'),
  issuePrice: collectFieldByColumn(content, '每股发行价(元)'),
  faceValue: collectFieldByColumn(content, '每股面值(元)'),
  method: collectFieldByColumn(content, '发行方式'),
  totalMv: collectFieldByColumn(content, '发行总市值(元)'),
  underwriter: collectFieldByColumn(content, '主承销商')
};

console.log('实际解析结果:');
console.log('==================');
for (const [key, value] of Object.entries(ipoData)) {
  console.log(`${key}: "${value}"`);
}
console.log('==================');