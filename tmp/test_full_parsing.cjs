// 测试完整的解析流程
const fs = require('fs');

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

function extractSection(content, startPattern, endPattern) {
  const re = new RegExp(`${startPattern}\\r?\\n([\\n\\r\\s\\S]*?)(?=${endPattern})`, 'm');
  const m = content.match(re);
  return m ? m[1].trim() : '';
}

// 读取实际数据
const fullContent = fs.readFileSync('/tmp/current_ipo_data.txt', 'utf8');

console.log('完整内容:');
console.log('==================');
console.log(fullContent);
console.log('==================');

// 提取发行上市部分
const sec2 = fullContent;

// 解析IPO信息
const ipoInfo = {
  listDate: collectFieldByColumn(sec2, '上市日期'),
  firstOpen: collectFieldByColumn(sec2, '上市首日开盘价(元)'),
  firstClose: collectFieldByColumn(sec2, '上市首日收盘价(元)'),
  issueVolume: collectFieldByColumn(sec2, '发行量(股)'),
  issuePrice: collectFieldByColumn(sec2, '每股发行价(元)'),
  faceValue: collectFieldByColumn(sec2, '每股面值(元)'),
  method: collectFieldByColumn(sec2, '发行方式'),
  totalMv: collectFieldByColumn(sec2, '发行总市值(元)'),
  underwriter: collectFieldByColumn(sec2, '主承销商')
};

console.log('\n解析结果:');
console.log('==================');
for (const [key, value] of Object.entries(ipoInfo)) {
  console.log(`${key}: "${value}"`);
}
console.log('==================');

// 模拟前端组件使用的数据
const frontendData = {
  ipoInfo: ipoInfo,
  ipoView: {
    issueVolume: ipoInfo.issueVolume,
    totalMv: ipoInfo.totalMv
  }
};

console.log('\n前端组件数据:');
console.log('==================');
console.log('ipoInfo.issueVolume:', frontendData.ipoInfo.issueVolume || '-');
console.log('ipoInfo.issuePrice:', frontendData.ipoInfo.issuePrice || '-');
console.log('ipoInfo.faceValue:', frontendData.ipoInfo.faceValue || '-');
console.log('ipoInfo.method:', frontendData.ipoInfo.method || '-');
console.log('==================');