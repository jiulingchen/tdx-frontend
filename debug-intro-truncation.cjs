// 调试公司简介数据截断问题
const fs = require('fs');

// 测试数据 - 模拟从API获取的完整数据
const fullData = `【3.经营与简介】
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│经营范围  ｜人民币和外币储蓄存款；人民币和外币企事业单位存款；人民币和外币结算；人民币和外币放款；信托、租赁、见｜证、证券业务。                                                                                                                                                      │
├─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│主营业务  ｜人民币和外币储蓄存款；人民币和外币企事业单位存款；人民币和外币结算；人民币和外币放款；信托、租赁、见｜                                                                                                                                              │
│          ｜证、证券业务。                                                                                                                                                                      │
├─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│公司简介  ｜平安银行股份有限公司是中国第一家面向社会公众公开发行股票并上市的商业银行.主营业务经营范围是经有关监 ｜                                                                                                                                              │
│          ｜管机构批准的各项商业银行业务.公司在22个经济发达城市设立了约300家分支机构的全国性商业银行,在北京、香 ｜                                                                                                                                              │
│          ｜港设立代表处,并与境外众多国家和地区的600多家银行建立了代理行关系.2010年,深发展荣获"最受尊敬银行"、" ｜                                                                                                                                              │
│          ｜最佳企业社会责任奖"、 "最强势盈利银行"、"最佳零售银行"、"中国最佳供应链金融服务提供商"等殊荣.总行营 ｜                                                                                                                                              │
│          ｜业部、深圳江苏大厦支行等15家网点荣获年度"中国银行业文明规范服务千佳示范单位"称号。 ｜                                                                                                                                              │
├─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│历史介绍  ｜平安银行股份有限公司是中国第一家面向社会公众公开发行股票并上市的商业银行。公司成立于1986年12月28日，总 ｜                                                                                                                                              │
│          ｜部位于深圳。2012年6月完成了对原平安银行股份有限公司的吸收合并，更名为平安银行股份有限公司。  ｜                                                                                                                                              │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘`;

console.log('完整数据:');
console.log(fullData);

// 模拟解析函数
function parseCompanyIntroSection(section) {
  // 公司简介：多标签→宽松正则→表格列兜底→通用兜底，并格式化（保持你当前风格，不强制换行）
  const introLabelVariants = ['公司简介', '公司介绍', '企业简介', '公司简况', '公司总体情况']
  let intro = ''
  for (const lab of introLabelVariants) {
    intro = pickMultilinePreserve(section, lab) || intro
    if (intro) {
      break
    }
  }
  if (!intro) {
    const m3 = section.match(/公司(介绍|简况)[^\n｜：:]*[：:]\s*([\s\S]*?)(?=\n(?:├|└|[\u2500-\u257F])|\n(?:历史介绍|经营范围|主营业务|公司沿革|发展历程)\s*(?:｜|：|:)|$)/m)
    if (m3) {
      intro = cleanupPreserveNewlines(m3[2] || m3[1]);
    }
  }
  if (!intro) {
    intro = parseCompanyIntroFromTable(section);
  }
  if (!intro) {
    intro = collectFieldByColumn(section, '公司简介') || pickMultiline(section, '公司简介');
  }
  if (intro) {
    const introOriginal = intro
    intro = intro
      .replace(/[|｜│]/g, '')
      .replace(/<br\s*\/?>(\s*)/gi, '')
      .replace(/。(?!\n)/g, '。')
      .replace(/(?<!\d)\.(?!\d|\n)/g, '.')
      .replace(/([\u4e00-\u9fa5])\s+([\u4e00-\u9fa5])/g, '$1$2')
      .replace(/([\u4e00-\u9fa5])\s+([A-Za-z0-9])/g, '$1$2')
      .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fa5])/g, '$1$2')
      .replace(/^\s*\d{4}-\d{2}-\d{2}\s*◇[^\n]*\n(?=\s*[\u4e00-\u9fa5A-Za-z0-9])/, '')
      .replace(/\s+\n/g, '')
      .trim()
    if (!intro) intro = introOriginal
  }
  
  return intro || '';
}

function pickMultilinePreserve(section, label) {
  // 使用更宽松的正则表达式匹配多种竖线符号，并能处理跨多行的数据
  // 改进正则表达式以更好地处理跨行数据
  const re = new RegExp(`${label}\\s*[│｜|]\\s*([\\s\\S]*?)(?=\\n\\s*[├└【]|\\n\\s*\\S+\\s*[│｜|]|\\n\\s*[│｜|]\\s*\\S+|\\n\\s*\\S+\\s*[：:]|\\n\\s*\\S+\\s*$|$)`, 'm');
  const m = section.match(re);
  
  if (m) {
    const result = cleanupPreserveNewlines(m[1]);
    return result;
  }
  
  return '';
}

function parseCompanyIntroFromTable(section) {
  const text = section.replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const isBorder = (ln) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln) => ln.split('｜').map((s) => s.trim())
  const normLabel = (s) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  let capturing = false
  let valueCol = -1
  const acc = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.includes('｜')) {
      if (capturing && isBorder(raw)) break
      continue
    }
    const cols = splitColsKeepEmpty(raw)

    if (!capturing) {
      for (let j = 0; j < cols.length; j++) {
        const label = normLabel(cols[j])
        if (label === '公司简介' || label === '公司介绍' || label === '公司总体情况') {
          valueCol = j + 1
          const val = cols[valueCol] || ''
          if (val) acc.push(val)
          capturing = true
          break
        }
      }
      continue
    }

    // 处理续行：如果当前行的第一列和第二列为空（或只包含空格），说明是续行
    if (cols.length >= 3) {
      const firstColEmpty = !cols[0] || cols[0].trim() === '';
      const secondColEmpty = !cols[1] || cols[1].trim() === '';
      
      if (firstColEmpty && secondColEmpty) {
        // 这是续行：第一列和第二列为空，内容在第三列
        const continuation = cols[2] || '';
        if (continuation && !isBorder(raw)) acc.push(continuation);
        continue;
      }
    }

    if (isBorder(raw)) break
    const next = (valueCol >= 0 && valueCol < cols.length) ? cols[valueCol] : (cols[cols.length - 1] || '')
    if (next) acc.push(next)
  }

  let out = acc.join(' ')
  out = out
    .replace(/[|｜]/g, '')
    .replace(/\s+/g, ' ')
    // 移除中文字符之间的意外空格
    .replace(/([\u4e00-\u9fa5])\s+([\u4e00-\u9fa5])/g, '$1$2')
    // 移除中英文/数字之间的意外空格
    .replace(/([\u4e00-\u9fa5])\s+([A-Za-z0-9])/g, '$1$2')
    .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fa5])/g, '$1$2')
    .replace(/<br\s*\/?>(\s*)/gi, '')
    .replace(/。(?!\n)/g, '。')
    .replace(/(?<!\d)\.(?!\d|\n)/g, '.')
    .replace(/\n{2,}/g, '')
    .trim()

  return out
}

function collectFieldByColumn(section, label) {
  const lines = section.split(/\r\n|\n/)
  let captured = ''
  let valueColIndex = -1
  let inCapture = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (isBorder(line)) {
      if (inCapture) break
      else continue
    }
    if (!line.includes('｜')) continue
    const parts = splitColumnsKeepEmpty(line)
    // try find label cell on this line
    if (!inCapture) {
      for (let j = 0; j < parts.length; j++) {
        if (normalizeLabelText(parts[j]) === label) {
          valueColIndex = j + 1
          const val = parts[valueColIndex] || ''
          captured += (captured ? ' ' : '') + cleanupCell(val)
          inCapture = true
          break
        }
      }
    } else {
      // continuation lines: append same column index if exists
      if (valueColIndex >= 0 && valueColIndex < parts.length) {
        const val = parts[valueColIndex] || ''
        if (val) captured += (captured ? ' ' : '') + cleanupCell(val)
      } else {
        break
      }
    }
  }
  return captured.trim()
}

function pickMultiline(section, label) {
  // 修复：使用更通用的正则表达式匹配多种竖线符号
  const re = new RegExp(`${label}\\s*[│｜|]([\\s\\S]*?)(?=\\n├|\\n└|\\n[\\u2500-\\u257F]|\\n\\S+?\\s*[│｜|]|$)`, 'm')
  const m = section.match(re)
  return m ? cleanupCell(m[1]) : ''
}

function isBorder(line) {
  return /[┌┬┐├┼┤└┴┘─]+/.test(line)
}

function normalizeLabelText(s) {
  return s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^[│|｜]+|[│|｜]+$/g, '').trim()
}

function splitColumnsKeepEmpty(line) {
  // 同时处理多种竖线符号
  return line.split(/[│｜|]/).map((p) => p.trim())
}

function cleanupCell(text) {
  return (text || '')
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')
    .replace(/\r/g, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[│|｜]+|[│|｜]+$/g, '')  // 修复：同时处理多种竖线符号
    .trim()
}

function cleanupPreserveNewlines(text) {
  return (text || '')
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')  // 移除表格边框字符
    .replace(/\r\n/g, '\n')        // 统一换行符为Unix格式
    .replace(/\r/g, '\n')          // 处理Mac格式换行符
    .replace(/[ \t]+\n/g, '\n')    // 移除行尾空格和制表符
    .split(/\n/)                   // 按换行符分割
    .map((line) => {
      // 处理包含竖线的行，保留内容
      const cells = line.split(/[│｜|]/).map((s) => s.replace(/^[│|｜]+|[│|｜]+$/g, '').trim());
      // 过滤空单元格并用空格连接
      return cells.filter((c) => c.length > 0).join(' ');
    })
    .filter((l) => l.length > 0)   // 过滤空行
    .join('')                     // 用空连接，而不是空格，保持原文本连接
    .replace(/\s+/g, ' ')         // 合并多个空格为单个空格
    // 特殊处理"见证"问题，确保"见 证"能正确转换为"见证"
    .replace(/见\s*证/g, '见证')
    .trim();
}

// 执行解析
try {
  console.log('\n=== 使用 parseCompanyIntroSection 解析 ===');
  const result1 = parseCompanyIntroSection(fullData);
  console.log('解析结果:');
  console.log(result1);
  console.log('结果长度:', result1.length);
  
  console.log('\n=== 使用 parseCompanyIntroFromTable 解析 ===');
  const result2 = parseCompanyIntroFromTable(fullData);
  console.log('解析结果:');
  console.log(result2);
  console.log('结果长度:', result2.length);
  
  console.log('\n=== 使用 collectFieldByColumn 解析 ===');
  const result3 = collectFieldByColumn(fullData, '公司简介');
  console.log('解析结果:');
  console.log(result3);
  console.log('结果长度:', result3.length);
  
  console.log('\n=== 使用 pickMultiline 解析 ===');
  const result4 = pickMultiline(fullData, '公司简介');
  console.log('解析结果:');
  console.log(result4);
  console.log('结果长度:', result4.length);
  
  console.log('\n=== 使用 pickMultilinePreserve 解析 ===');
  const result5 = pickMultilinePreserve(fullData, '公司简介');
  console.log('解析结果:');
  console.log(result5);
  console.log('结果长度:', result5.length);
} catch (error) {
  console.error('解析出错:', error);
}