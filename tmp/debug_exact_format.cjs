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
  
  console.log(`\n查找标签: "${label}"`);
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isBorder(line)) {
      if (inCapture) {
        console.log(`遇到边界线，结束捕获`);
        break;
      } else {
        console.log(`跳过边界线: ${line}`);
        continue;
      }
    }
    if (!line.includes('｜')) {
      console.log(`跳过无分隔符行: ${line}`);
      continue;
    }
    
    const parts = splitColumnsKeepEmpty(line);
    console.log(`行 ${i} 分割为:`, parts.map((p, idx) => `${idx}:"${p}"`));
    
    // try find label cell on this line
    if (!inCapture) {
      for (let j = 0; j < parts.length; j++) {
        const normalizedLabel = normalizeLabelText(parts[j]);
        console.log(`  比较 "${normalizedLabel}" vs "${label}"`);
        if (normalizedLabel === label) {
          valueColIndex = j + 1;
          const val = parts[valueColIndex] || '';
          captured += (captured ? ' ' : '') + cleanupCell(val);
          inCapture = true;
          console.log(`  找到标签 "${label}"，值: "${val}"，索引: ${valueColIndex}`);
          break;
        }
      }
    } else {
      // continuation lines: append same column index if exists
      if (valueColIndex >= 0 && valueColIndex < parts.length) {
        const val = parts[valueColIndex] || '';
        if (val) {
          captured += (captured ? ' ' : '') + cleanupCell(val);
          console.log(`  继续捕获值: "${val}"`);
        }
      } else {
        console.log(`  索引越界或值为空，结束捕获`);
        break;
      }
    }
  }
  console.log(`最终捕获结果: "${captured.trim()}"`);
  return captured.trim();
}

function pickField(section, label) {
  // 转义正则表达式中的特殊字符
  const escapedLabel = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`${escapedLabel}\\s*｜([^\\r\\n｜]+)`, 'm');
  const m = section.match(re);
  const result = m ? cleanupCell(m[1]) : '';
  console.log(`正则匹配 "${label}": ${result}`);
  return result;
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
const lines = sec2.split(/\r\n|\n/);
lines.forEach((line, index) => {
  console.log(`${index}: ${line}`);
});
console.log('==================');

// 测试解析
console.log('\n=== 测试解析 ===');

console.log('\n1. 测试上市日期:');
const listDate = collectFieldByColumn(sec2, '上市日期');
console.log('结果:', listDate);

console.log('\n2. 测试发行方式:');
const method = collectFieldByColumn(sec2, '发行方式');
console.log('结果:', method);

console.log('\n3. 测试发行量(股):');
const issueVolume = collectFieldByColumn(sec2, '发行量(股)');
console.log('结果:', issueVolume);

console.log('\n4. 测试每股发行价(元):');
const issuePrice = collectFieldByColumn(sec2, '每股发行价(元)');
console.log('结果:', issuePrice);

console.log('\n5. 测试每股面值(元):');
const faceValue = collectFieldByColumn(sec2, '每股面值(元)');
console.log('结果:', faceValue);

console.log('\n6. 测试上市首日开盘价:');
const firstOpen = collectFieldByColumn(sec2, '上市首日开盘价(元)');
console.log('结果:', firstOpen);

console.log('\n7. 测试上市首日收盘价:');
const firstClose = collectFieldByColumn(sec2, '上市首日收盘价(元)');
console.log('结果:', firstClose);

console.log('\n8. 测试发行总市值(元):');
const totalMv = collectFieldByColumn(sec2, '发行总市 值(元)');
console.log('结果:', totalMv);

console.log('\n9. 测试主承销商:');
const underwriter = collectFieldByColumn(sec2, '主承销商');
console.log('结果:', underwriter);