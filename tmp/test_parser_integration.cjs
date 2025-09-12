// 测试解析器集成
const fs = require('fs');

// 模拟从项目中导入解析器
// 由于我们不能直接导入TS模块，我们复制关键的解析逻辑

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
  const escapedLabel = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`${escapedLabel}\\s*｜([^\\r\\n｜]+)`, 'm');
  const m = section.match(re);
  return m ? cleanupCell(m[1]) : '';
}

function normalizeNum(s) {
  return (s || '').replace(/,/g, '').trim();
}

// 模拟parseIpoIsolated函数的关键部分
function parseIpoIsolated(sec2Raw, fullRaw) {
  const parseInner = (sectionRaw) => {
    const section = sectionRaw;
    
    // 日期
    let listDate = collectFieldByColumn(section, '上市日期') || pickField(section, '上市日期') || pickField(section, '挂牌日期') || pickField(section, '上市时间');
    
    // 发行量
    const issueVolume = pickField(section, '发行量(股)') || collectFieldByColumn(section, '发行量(股)');
    
    // 发行价
    const issuePrice = normalizeNum(pickField(section, '每股发行价(元)') || collectFieldByColumn(section, '每股发行价(元)') || pickField(section, '每股发行价') || collectFieldByColumn(section, '每股发行价'));
    
    // 面值
    const faceValue = normalizeNum(pickField(section, '每股面值(元)') || collectFieldByColumn(section, '每股面值(元)') || pickField(section, '每股面值') || collectFieldByColumn(section, '每股面值'));
    
    // 发行方式
    const method = (pickField(section, '发行方式') || collectFieldByColumn(section, '发行方式')).trim();
    
    // 首日开盘价
    const firstOpen = normalizeNum(pickField(section, '上市首日开盘价(元)') || collectFieldByColumn(section, '上市首日开盘价(元)') || pickField(section, '上市首日开盘价') || collectFieldByColumn(section, '上市首日开盘价'));
    
    // 首日收盘价
    const firstClose = normalizeNum(pickField(section, '上市首日收盘价(元)') || collectFieldByColumn(section, '上市首日收盘价(元)') || pickField(section, '上市首日收盘价') || collectFieldByColumn(section, '上市首日收盘价'));
    
    // 总市值
    const totalMv = normalizeNum(pickField(section, '发行总市值(元)') || collectFieldByColumn(section, '发行总市值(元)') || pickField(section, '发行总市 值(元)') || collectFieldByColumn(section, '发行总市 值(元)') || pickField(section, '发行总市值') || collectFieldByColumn(section, '发行总市值') || pickField(section, '发行总市 值') || collectFieldByColumn(section, '发行总市 值'));
    
    // 主承销商
    const underwriter = (pickField(section, '主承销商') || collectFieldByColumn(section, '主承销商')).trim();

    return { listDate, firstOpen, firstClose, issueVolume, issuePrice, faceValue, method, totalMv, underwriter };
  };

  const fromSec2 = parseInner(sec2Raw);
  const fromFull = parseInner(fullRaw);
  return {
    listDate: fromSec2.listDate || fromFull.listDate,
    firstOpen: fromSec2.firstOpen || fromFull.firstOpen,
    firstClose: fromSec2.firstClose || fromFull.firstClose,
    issueVolume: fromSec2.issueVolume || fromFull.issueVolume,
    issuePrice: fromSec2.issuePrice || fromFull.issuePrice,
    faceValue: fromSec2.faceValue || fromFull.faceValue,
    method: fromSec2.method || fromFull.method,
    totalMv: fromSec2.totalMv || fromFull.totalMv,
    underwriter: fromSec2.underwriter || fromFull.underwriter
  };
}

// 读取实际数据
const fullContent = fs.readFileSync('/tmp/current_ipo_data.txt', 'utf8');

console.log('测试解析器集成:');
console.log('==================');

// 使用解析器解析
const result = parseIpoIsolated(fullContent, fullContent);

console.log('解析结果:');
for (const [key, value] of Object.entries(result)) {
  console.log(`${key}: "${value}"`);
}
console.log('==================');

// 验证关键字段
console.log('\n关键字段验证:');
console.log('发行量(股):', result.issueVolume || '❌ 未解析');
console.log('发行价(元):', result.issuePrice || '❌ 未解析');
console.log('面值(元):', result.faceValue || '❌ 未解析');
console.log('发行方式:', result.method || '❌ 未解析');