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
        if (normalizeLabelText(parts[j]) === label) {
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
  const re = new RegExp(`${label}\\s*｜([^\\r\\n｜]+)`, 'm');
  const m = section.match(re);
  return m ? cleanupCell(m[1]) : '';
}

function extractSection(content, startPattern, endPattern) {
  const re = new RegExp(`${startPattern}\\r?\\n([\\n\\r\\s\\S]*?)(?=${endPattern})`, 'm');
  const m = content.match(re);
  return m ? m[1].trim() : '';
}

function parseIpo(section) {
  if (!section) return {};
  return {
    // 上市日期：列对齐 → 精确标签 → 别名 → 就近日期正则
    listDate:
      collectFieldByColumn(section, '上市日期') ||
      pickField(section, '上市日期') ||
      pickField(section, '挂牌日期') ||
      pickField(section, '上市时间') ||
      (() => {
        const m = section.match(/上市(?:日期|时间)?\s*[：:｜]\s*([0-9]{4}[./-][0-9]{2}[./-][0-9]{2})/);
        return m ? m[1] : '';
      })(),
    firstOpen: pickField(section, '上市首日开盘价\\(元\\)'),
    firstClose: pickField(section, '上市首日收盘价\\(元\\)'),
    issueVolume: pickField(section, '发行量\\(股\\)'),
    issuePrice: pickField(section, '每股发行价\\(元\\)'),
    faceValue: pickField(section, '每股面值\\(元\\)'),
    method: pickField(section, '发行方式'),
    totalMv: pickField(section, '发行总市 值\\(元\\)'),
    underwriter: pickField(section, '主承销商')
  };
}

// 读取文件内容
const content = fs.readFileSync('/tmp/000011_profile.txt', 'utf8');

// 提取发行上市部分
const sec2 = extractSection(content, '^【2\\.发行上市】', '^(【|$)');

console.log('发行上市部分内容:');
console.log('==================');
console.log(sec2);
console.log('==================');

// 解析IPO信息
const ipoInfo = parseIpo(sec2);

console.log('解析结果:');
console.log('==================');
console.log(ipoInfo);
console.log('==================');

// 测试各个字段的提取
console.log('字段提取测试:');
console.log('上市日期:', collectFieldByColumn(sec2, '上市日期') || pickField(sec2, '上市日期'));
console.log('首日开盘价:', pickField(sec2, '上市首日开盘价\\(元\\)'));
console.log('首日收盘价:', pickField(sec2, '上市首日收盘价\\(元\\)'));
console.log('发行量:', pickField(sec2, '发行量\\(股\\)'));
console.log('发行价:', pickField(sec2, '每股发行价\\(元\\)'));
console.log('面值:', pickField(sec2, '每股面值\\(元\\)'));
console.log('发行方式:', pickField(sec2, '发行方式'));
console.log('总市值:', pickField(sec2, '发行总市 值\\(元\\)'));
console.log('主承销商:', pickField(sec2, '主承销商'));