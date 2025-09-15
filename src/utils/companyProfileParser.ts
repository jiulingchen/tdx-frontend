// 公司信息解析器
// This file is deprecated. Please use the new modular parsers in src/utils/parsers/

export type BasicInfo = {
  companyName: string; englishName: string; shortName: string; code: string; industry: string;
  listDate: string; foundDate: string; capital: string; legal: string; secretary: string;
  phone: string; fax: string; website: string; email: string; regAddress: string; officeAddress: string; auditFirm: string;
}

export type BusinessInfo = { scope: string; main: string; intro: string; history: string }
export type IpoInfo = { listDate: string; firstOpen: string; firstClose: string; issueVolume: string; issuePrice: string; faceValue: string; method: string; totalMv: string; underwriter: string; issueVolumeUnit?: string; issueVolumeAbs?: string }
export type RelatedCompany = { date: string; name: string; relationship: string; ownership?: string; investBegin?: string; investEnd?: string; business?: string }

export type ParsedProfile = {
  basic: BasicInfo;
  business: BusinessInfo;
  ipo: IpoInfo;
  related: RelatedCompany[];
}

const EMPTY_BASIC: BasicInfo = { companyName: '', englishName: '', shortName: '', code: '', industry: '', listDate: '', foundDate: '', capital: '', legal: '', secretary: '', phone: '', fax: '', website: '', email: '', regAddress: '', officeAddress: '', auditFirm: '' }
const EMPTY_BUSINESS: BusinessInfo = { scope: '', main: '', intro: '', history: '' }
const EMPTY_IPO: IpoInfo = { listDate: '', firstOpen: '', firstClose: '', issueVolume: '', issuePrice: '', faceValue: '', method: '', totalMv: '', underwriter: '', issueVolumeUnit: '', issueVolumeAbs: '' }

export function extractSection(content: string, startPattern: string, endPattern: string): string {
  const lines = content.split(/\r\n|\n/)
  let startIndex = -1
  let endIndex = -1
  
  // 查找开始模式
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].match(new RegExp(startPattern))) {
      startIndex = i
      break
    }
  }
  
  if (startIndex === -1) return ''
  
  // 查找结束模式
  for (let i = startIndex + 1; i < lines.length; i++) {
    if (lines[i].match(new RegExp(endPattern))) {
      endIndex = i
      break
    }
  }
  
  if (endIndex === -1) endIndex = lines.length
  
  return lines.slice(startIndex + 1, endIndex).join('\n')
}

function cleanupCell(text: string): string {
  return (text || '')
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')
    .replace(/\r/g, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[|｜]+|[|｜]+$/g, '')
    .trim()
}

function cleanupPreserveNewlines(text: string): string {
  return (text || '')
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .split(/\n/)
    .map(line => {
      const cells = line.split('｜').map(s => s.replace(/^[|｜]+|[|｜]+$/g, '').trim())
      const firstNonEmpty = cells.find(c => c.length > 0) || ''
      return firstNonEmpty
    })
    .filter(l => l.length > 0)
    .join('\n')
}

function isBorder(line: string): boolean { return /[┌┬┐├┼┤└┴┘─]+/.test(line) }

function normalizeLabelText(s: string): string {
  return s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^[|｜]+|[|｜]+$/g, '').trim()
}

function splitColumns(line: string): string[] { return line.split('｜').map(p => p.trim()).filter(Boolean) }

function splitColumnsKeepEmpty(line: string): string[] {
  return line.split('｜').map(p => p.trim())
}

function collectFieldByColumn(section: string, label: string): string {
  const lines = section.split(/\r\n|\n/)
  let captured = ''
  let valueColIndex = -1
  let inCapture = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (isBorder(line)) { if (inCapture) break; else continue }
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

function parseKeyValuesFromTable(section: string): Record<string, string> {
  const map: Record<string, string> = {}
  const lines = section.split(/\r\n|\n/)
  for (const line of lines) {
    if (isBorder(line)) continue
    if (!line.includes('｜')) continue
    const parts = splitColumns(line)
    for (let i = 1; i + 1 < parts.length; i += 2) {
      const label = normalizeLabelText(parts[i])
      const value = cleanupCell(parts[i + 1])
      if (!label) continue
      if (!map[label]) map[label] = value
      else if (value) map[label] = (map[label] + ' ' + value).trim()
    }
  }
  return map
}

function pickField(section: string, label: string): string {
  const re = new RegExp(`${label}\s*｜([^\r\n｜]+)`, 'm')
  const m = section.match(re)
  return m ? cleanupCell(m[1]) : ''
}

function pickMultiline(section: string, label: string): string {
  const re = new RegExp(`${label}\s*｜([\s\S]*?)(?=
├|
└|
[\u2500-\u257F]|
\S+?\s*｜|$)`, 'm')
  const m = section.match(re)
  return m ? cleanupCell(m[1]) : ''
}

function pickMultilinePreserve(section: string, label: string): string {
  const re = new RegExp(`${label}\s*｜([\s\S]*?)(?=
├|
└|
[\u2500-\u257F]|
\S+?\s*｜|$)`, 'm')
  const m = section.match(re)
  return m ? cleanupPreserveNewlines(m[1]) : ''
}

function collectFollowingLines(section: string, label: string): string {
  const lines = section.split(/\n/)
  let start = -1
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i]
    if (normalizeLabelText(ln).includes(label)) { start = i; break }
  }
  if (start === -1) return ''
  const acc: string[] = []
  for (let i = start + 1; i < lines.length; i++) {
    const ln = lines[i]
    if (isBorder(ln)) break
    if (/^\s*\S+\s*｜/.test(ln)) {
      // likely next label row begins, stop
      const head = normalizeLabelText(ln.split('｜', 1)[0] || '')
      if (head && head !== label) break
    }
    const cleaned = cleanupPreserveNewlines(ln)
    if (cleaned) acc.push(cleaned)
  }
  return acc.join('\n').trim()
}

function parseBasic(section: string): BasicInfo {
  if (!section) return EMPTY_BASIC
  const kv = parseKeyValuesFromTable(section)
  const pick = (k: string, label?: string) => kv[k] || (label ? pickField(section, label) : '') || ''
  // Industry: prefer column-accurate stitching, then multiline fallback, then single-line
  const industry = collectFieldByColumn(section, '行业类别') || pickMultiline(section, '行业类别') || pickField(section, '行业类别')
  return {
    companyName: pick('公司名称', '公司名称'),
    englishName: pick('英文名称', '英文名称'),
    shortName: pick('证券简称', '证券简称'),
    code: pick('证券代码', '证券代码'),
    industry,
    listDate: collectFieldByColumn(section, '上市日期') || pick('上市日期', '上市日期'),
    foundDate: collectFieldByColumn(section, '成立日期') || pick('成立日期', '成立日期'),
    capital: collectFieldByColumn(section, '注册资本') || pick('注册资本', '注册资本'),
    legal: collectFieldByColumn(section, '法人代表') || pick('法人代表', '法人代表'),
    secretary: collectFieldByColumn(section, '公司董秘') || pickMultiline(section, '公司董秘') || pick('公司董秘', '公司董秘'),
    phone: collectFieldByColumn(section, '联系电话') || pickMultiline(section, '联系电话') || pick('联系电话', '联系电话'),
    fax: collectFieldByColumn(section, '传真') || pickMultiline(section, '传真') || pick('传真', '传\\s*真'),
    website: collectFieldByColumn(section, '公司网址') || pickMultiline(section, '公司网址') || pick('公司网址', '公司网址'),
    email: collectFieldByColumn(section, '电子信箱') || pickMultiline(section, '电子信箱') || pick('电子信箱', '电子信箱'),
    regAddress: collectFieldByColumn(section, '注册地址') || pickMultiline(section, '注册地址') || pick('注册地址', '注册地址'),
    officeAddress: collectFieldByColumn(section, '办公地址') || pickMultiline(section, '办公地址') || pick('办公地址', '办公地址'),
    auditFirm: collectFieldByColumn(section, '会计事务所') || pickMultiline(section, '会计事务所') || pick('会计事务所', '会计事务所')
  }
}

function parseBusiness(section: string): BusinessInfo {
  if (!section) return EMPTY_BUSINESS
  // 兼容多种“经营范围”标签变体
  const scopeLabelVariants = [
    '经营范围',
    '经营范围及主营业务',
    '经营范围和主营业务',
    '经营范围（含）',
    '经营范围(含)',
    // 新增更宽泛/常见别名
    '业务范围',
    '经营业务范围',
    '经营范围与主营业务',
    '经营范围及业务',
    '经营范围描述',
    '经营范围(主营)'
  ]
  // 先尝试精确标签保留换行
  let scopePreserved = ''
  for (const lab of scopeLabelVariants) {
    scopePreserved = pickMultilinePreserve(section, lab) || scopePreserved
    if (scopePreserved) break
  }
  // 再尝试宽松匹配：以“经营范围”开头，允许后缀词语/括号
  if (!scopePreserved) {
    const m = section.match(/经营范围[^\n｜：:]*[：:]\s*([\s\S]*?)(?=\n(?:├|└|[\u2500-\u257F])|\n(?:主营业务|主要业务|公司简介|历史介绍|发行上市|基本资料)\s*(?:｜|：|:)|$)/m)
    scopePreserved = m ? cleanupPreserveNewlines(m[1]) : ''
  }
  // 表格列对齐兜底（竖表）
  let scopeCol = ''
  if (!scopePreserved) {
    for (const lab of scopeLabelVariants) {
      scopeCol = collectFieldByColumn(section, lab)
      if (scopeCol) break
    }
  }
  // 行后续收集兜底（横表/正文）
  let scopeFollow = ''
  if (!scopePreserved && !scopeCol) {
    scopeFollow = collectFollowingLines(section, '经营范围')
  }
  let scope = scopePreserved || scopeCol || scopeFollow
  if (scope) {
    scope = scope
      .replace(/[|｜]/g, '')
      .replace(/<br\s*\/?>(\s*)/gi, '\n')
      .replace(/\s+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }

  // 主营业务：多标签优先，宽松正则次之，表格列兜底，最后通用兜底
  const mainLabelVariants = [
    '主营业务', '主要业务', '主营产品', '主营业务构成', '主营业务情况', '主要业务情况', '业务范围'
  ]
  let main = ''
  for (const lab of mainLabelVariants) {
    main = pickMultilinePreserve(section, lab) || main
    if (main) break
  }
  if (!main) {
    const m2 = section.match(/主[营要][^\n｜：:]*[：:]\s*([\s\S]*?)(?=\n(?:├|└|[\u2500-\u257F])|\n(?:公司简介|历史介绍|经营范围)\s*(?:｜|：|:)|$)/m)
    if (m2) main = cleanupPreserveNewlines(m2[1])
  }
  if (!main) {
    main = parseMainBusinessFromTable(section)
  }
  if (!main) {
    main = pickMultiline(section, '主营业务')
  }
  if (main) {
    main = main
      .replace(/[|｜]/g, '')
      .replace(/<br\s*\/?>(\s*)/gi, '\n')
      .replace(/；\s*/g, '；\n')
      .replace(/(?<!\d)\.(?!\d|\n)/g, '.\n')
      .replace(/\s+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }

  // 历史介绍：多标签 → 宽松正则 → 表格列兜底 → 通用兜底（轻量清理，不强制换行）
  const historyLabelVariants = ['历史介绍', '公司沿革', '发展历程', '历史沿革', '企业沿革']
  let history = ''
  for (const lab of historyLabelVariants) {
    history = pickMultilinePreserve(section, lab) || history
    if (history) break
  }
  if (!history) {
    const mH = section.match(/(历史介绍|公司沿革|发展历程|历史沿革|企业沿革)[^\n｜：:]*[：:]\s*([\s\S]*?)(?=\n(?:├|└|[\u2500-\u257F])|\n(?:公司简介|经营范围|主营业务)\s*(?:｜|：|:)|$)/m)
    if (mH) history = cleanupPreserveNewlines(mH[2] || '')
  }
  if (!history) {
    history = parseHistoryFromTable(section)
  }
  if (!history) {
    history = pickMultiline(section, '历史介绍')
  }
  if (history) {
    history = history
      .replace(/[|｜]/g, '')
      .replace(/<br\s*\/?>(\s*)/gi, '')
      .replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, '$1$2')
      .replace(/([\u4e00-\u9fff])\s+([A-Za-z0-9])/g, '$1$2')
      .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fff])/g, '$1$2')
      .trim()
  }

  // 公司简介：多标签→宽松正则→表格列兜底→通用兜底，并格式化（保持你当前风格，不强制换行）
  const introLabelVariants = ['公司简介', '公司介绍', '企业简介', '公司简况', '公司总体情况']
  let intro = ''
  for (const lab of introLabelVariants) {
    intro = pickMultilinePreserve(section, lab) || intro
    if (intro) break
  }
  if (!intro) {
    const m3 = section.match(/公司(介绍|简况)[^\n｜：:]*[：:]\s*([\s\S]*?)(?=\n(?:├|└|[\u2500-\u257F])|\n(?:历史介绍|经营范围|主营业务|公司沿革|发展历程)\s*(?:｜|：|:)|$)/m)
    if (m3) intro = cleanupPreserveNewlines(m3[2] || m3[1])
  }
  if (!intro) {
    intro = parseCompanyIntroFromTable(section)
  }
  if (!intro) {
    intro = collectFieldByColumn(section, '公司简介') || pickMultiline(section, '公司简介')
  }
  if (intro) {
    const introOriginal = intro
    intro = intro
      .replace(/[|｜]/g, '')
      .replace(/<br\s*\/?>(\s*)/gi, '')
      .replace(/。(?!\n)/g, '。')
      .replace(/(?<!\d)\.(?!\d|\n)/g, '.')
      .replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, '$1$2')
      .replace(/([\u4e00-\u9fff])\s+([A-Za-z0-9])/g, '$1$2')
      .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fff])/g, '$1$2')
      .replace(/^\s*\d{4}-\d{2}-\d{2}\s*◇[^\n]*\n(?=\s*[\u4e00-\u9fffA-Za-z0-9])/, '')
      .replace(/\s+\n/g, '')
      .trim()
    if (!intro) intro = introOriginal
  }

  return { scope: scope || '', main: main || '', intro, history }
}

function parseIpo(section: string): IpoInfo {
  if (!section) return EMPTY_IPO
  return {
    // 上市日期：列对齐 → 精确标签 → 别名 → 就近日期正则
    listDate: (collectFieldByColumn(section, '上市日期')
      || pickField(section, '上市日期')
      || pickField(section, '挂牌日期')
      || pickField(section, '上市时间')
      || (() => {
        const m = section.match(/上市(?:日期|时间)?\s*[：:｜]\s*([0-9]{4}[./-][0-9]{2}[./-][0-9]{2})/)
        return m ? m[1] : ''
      })()
    ).trim(),
    firstOpen: pickField(section, '上市首日开盘价\(元\)'),
    firstClose: pickField(section, '上市首日收盘价\(元\)'),
    issueVolume: pickField(section, '首发发行量\(股\)'),
    issuePrice: pickField(section, '首发每股发行价\(元\)'),
    faceValue: pickField(section, '首发每股面值\(元\)'),
    method: pickField(section, '首发发行方式'),
    totalMv: pickField(section, '发行总市值\(元\)'),
    underwriter: pickField(section, '主承销商')
  }
}

function extractRelatedSection(content: string): string {
  // 允许：前置空白/全角空格；数字或中文编号；点/顿号变体；可选空格
  const re = /^[\s\u3000]*【[\s\u3000]*(?:4|四)[\s\u3000]*[\.\u3002、]?[\s\u3000]*关联企业[\s\u3000]*】\s*\r?\n([\s\S]*?)(?=^[\s\u3000]*【\s*\d+[\.\u3002、][^】]*】|\Z)/m
  const m = content.match(re)
  if (m) return m[1].trim()
  // 兜底：只要标题包含“关联企业”也尝试截取
  const re2 = /^(?:.*)【[^】]*关联企业[^】]*】\s*\r?\n([\s\S]*?)(?=^【|\Z)/m
  const m2 = content.match(re2)
  return m2 ? m2[1].trim() : ''
}

function parseRelated(section: string): RelatedCompany[] {
  if (!section) return []
  const lines = section.split(/\r\n|\n/)
  const out: RelatedCompany[] = []

  // 预处理工具
  const norm = (s: string) => (s || '').replace(/[┌┬┐├┼┤└┴┘─]/g, '').trim()
  const normLabel = (s: string) => norm(s).replace(/\s+/g, '').replace(/^[|｜]+|[|｜]+$/g, '')
  const splitKeep = (ln: string) => ln.split('｜').map(s => s.trim())
  const isBorderLine = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)

  // 尝试定位表头，识别关键列索引（支持两行表头合并）
  let headerIdx = -1
  let colMap: Record<string, number> = {}

  const tryBuildHeaderMap = (i: number) => {
    const row1 = splitKeep(lines[i])
    // 第二行也为表头（常见：跨两行合并）
    const row2 = (i + 1 < lines.length && !isBorderLine(lines[i + 1]) && lines[i + 1].includes('｜')) ? splitKeep(lines[i + 1]) : []
    const composite: string[] = []
    const maxLen = Math.max(row1.length, row2.length)
    for (let j = 0; j < maxLen; j++) {
      const a = normLabel(row1[j] || '')
      const b = normLabel(row2[j] || '')
      const label = (a + b)
      composite.push(label)
    }
    const labels = composite
    const known = ['日期','时间','截止日期','名称','公司名称','关联方名称','关联关系','持股比例','持股比率','所占比例','投资期初余额(元)','投资期末余额(元)','投资期初余额','投资期末余额','主营业务','业务']
    const hasAny = labels.some(l => known.includes(l))
    if (!hasAny) return { ok: false }
    const map: Record<string, number> = {}
    for (let j = 0; j < labels.length; j++) {
      const l = labels[j]
      if (l === '日期' || l === '时间' || l === '截止日期') map['date'] = j
      else if (l === '名称' || l === '公司名称' || l === '关联方名称') map['name'] = j
      else if (l === '关联关系') map['relationship'] = j
      else if (l === '持股比例' || l === '持股比率' || l === '所占比例' || l === '所占比例(％)' || l === '所占比例(%)') map['ownership'] = j
      else if (l === '投资期初余额(元)' || l === '投资期初余额' || l === '期初余额(元)' || l === '投资期初') map['investBegin'] = j
      else if (l === '投资期末余额(元)' || l === '投资期末余额' || l === '期末余额(元)' || l === '投资期末') map['investEnd'] = j
      else if (l === '主营业务' || l === '业务') map['business'] = j
    }
    return { ok: true, map, headerRows: row2.length ? 2 : 1 }
  }

  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i]
    if (isBorderLine(ln) || !ln.includes('｜')) continue
    const { ok, map, headerRows } = tryBuildHeaderMap(i) as any
    if (ok) {
      headerIdx = i + (headerRows - 1)
      colMap = map
      break
    }
  }

  // 读取数据行
  let current: RelatedCompany | null = null
  for (let i = headerIdx >= 0 ? headerIdx + 1 : 0; i < lines.length; i++) {
    const raw = lines[i]
    if (isBorderLine(raw)) { if (current) { out.push(current); current = null } continue }
    if (!raw.includes('｜')) continue
    const cols = splitKeep(raw)

    // 若没有表头映射，则回退到旧逻辑：按固定列+日期格式
    if (Object.keys(colMap).length === 0) {
      const cells = cols
      if (cells.length >= 3 && /^\d{4}[./-]\d{2}[./-]\d{2}$/.test((cells[0] || '').trim())) {
      if (current) out.push(current)
        debugger
        current = {
          date: (cells[0] || '').replace(/[./]/g, '-').trim(),
          name: cells[1] || '',
          relationship: cells[2] || '',
          ownership: cells[3] || '',
          investBegin: cells[4] || '',
          investEnd: cells[5] || '',
          business: cells[6] || ''
        }
        continue
      }
      // continuation
      if (current) {
        if (cells.length >= 2 && cells[1]) current.name = (current.name ? (current.name + cells[1]) : cells[1]).replace(/\s+/g, '')
        const tail = cells[cells.length - 1]
        if (tail) current.business = ((current.business ? current.business + ' ' : '') + tail).trim()
      }
      continue
    }

    // 有表头映射：按映射取值
    const getBy = (k: string) => {
      const idx = colMap[k]
      return (idx != null && idx < cols.length) ? cols[idx] : ''
    }
    const dateRaw = (getBy('date') || '').trim()
    const name = getBy('name')
    const relationship = getBy('relationship')
    const ownership = getBy('ownership')
    const investBegin = getBy('investBegin')
    const investEnd = getBy('investEnd')
    const business = getBy('business')

    const isDateRow = /^\d{4}[./-]\d{2}[./-]\d{2}$/.test(dateRaw)

    if (isDateRow) {
      if (current) out.push(current)
      const date = dateRaw.replace(/[./]/g, '-')
      current = { date, name: name || '', relationship: relationship || '', ownership: ownership || '', investBegin: investBegin || '', investEnd: investEnd || '', business: business || '' }
    } else if (current) {
      // 续行：补齐缺失字段或拼接业务说明（名称列常续在下一行第二列）
      if (name) current.name = (current.name ? (current.name + name) : name).replace(/\s+/g, '')
      if (relationship) current.relationship = (current.relationship ? (current.relationship + ' ' + relationship) : relationship).trim()
      if (ownership) current.ownership = (current.ownership ? current.ownership + ' ' : '') + ownership
      if (investBegin) current.investBegin = (current.investBegin ? current.investBegin + ' ' : '') + investBegin
      if (investEnd) current.investEnd = (current.investEnd ? current.investEnd + ' ' : '') + investEnd
      if (business) current.business = ((current.business ? current.business + ' ' : '') + business).trim()
    }
  }
  if (current) out.push(current)

  // 若仍未解析出数据，使用固定列位兜底解析（7列：日期/名称/关系/比例/期初/期末/主营）
  if (out.length === 0) {
    let cur: RelatedCompany | null = null
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i]
      if (isBorderLine(raw)) { if (cur) { out.push(cur); cur = null } continue }
      if (!raw.includes('｜')) continue
      const cells = splitKeep(raw)
      // 数据行：第一列像日期
      if (cells.length >= 7 && /^\d{4}[./-]\d{2}[./-]\d{2}$/.test((cells[0] || '').trim())) {
        if (cur) out.push(cur)
        debugger
        cur = {
          date: (cells[0] || '').replace(/[./]/g, '-').trim(),
          name: (cells[1] || '').trim(),
          relationship: (cells[2] || '').trim(),
          ownership: (cells[3] || '').trim(),
          investBegin: (cells[4] || '').trim(),
          investEnd: (cells[5] || '').trim(),
          business: (cells[6] || '').trim(),
        }
        continue
      }
      // 续行：补齐分段名称与业务尾列
      if (cur) {
        if (cells.length >= 2 && cells[1]) cur.name = (cur.name ? (cur.name + cells[1]) : cells[1]).replace(/\s+/g, '')
        const tail = cells[cells.length - 1]
        if (tail) cur.business = ((cur.business ? cur.business + ' ' : '') + tail).trim()
      }
    }
    if (cur) out.push(cur)
  }

  // 最终兜底：按“｜ YYYY-MM-DD ｜”模式硬解析
  if (out.length === 0) {
    let cur: RelatedCompany | null = null
    const dateRowRe = /^\s*｜\s*(\d{4}[./-]\d{2}[./-]\d{2})\s*｜/ 
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i]
      if (isBorderLine(raw)) { if (cur) { out.push(cur); cur = null } continue }
      const m = raw.match(dateRowRe)
      if (m) {
        if (cur) out.push(cur)
        const cols = splitKeep(raw)
        debugger
        cur = {
          date: (m[1] || '').replace(/[./]/g, '-'),
          name: (cols[1] || '').trim(),
          relationship: (cols[2] || '').trim(),
          ownership: (cols[3] || '').trim(),
          investBegin: (cols[4] || '').trim(),
          investEnd: (cols[5] || '').trim(),
          business: (cols[6] || '').trim(),
        }
        continue
      }
      // 续行：第一列非日期（通常为空或缩进），拼接名称与末列业务
      if (cur && raw.includes('｜')) {
        const cols = splitKeep(raw)
        if ((cols[0] || '').trim() === '') {
          if (cols[1]) cur.name = (cur.name ? (cur.name + cols[1]) : cols[1]).replace(/\s+/g, '')
          const tail = cols[cols.length - 1]
          if (tail) cur.business = ((cur.business ? cur.business + ' ' : '') + tail).trim()
        }
      }
    }
    if (cur) out.push(cur)
  }

  // 清洗
  return out.map(r => ({
    ...r,
    date: (r.date || '').trim(),
    name: (r.name || '').replace(/^[|｜]+|[|｜]+$/g, '').trim(),
    relationship: (r.relationship || '').trim(),
    ownership: (r.ownership || '').replace(/\s+/g, '').replace(/%$/, '').replace(/％$/, ''),
    investBegin: (r.investBegin || '').trim(),
    investEnd: (r.investEnd || '').trim(),
    business: (r.business || '').replace(/[|｜]/g, '').replace(/\s+/g, ' ').trim()
  }))
}

// 仅用于"主营业务"的表格列解析兜底
function parseMainBusinessFromTable(section: string): string {
  // 1) 预处理：统一换行，保留原文
  const text = section.replace(/\r\n/g, '\n')

  // 2) 切行，并准备辅助判断
  const lines = text.split('\n')
  const isBorder = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln: string) => ln.split('｜').map(s => s.trim())
  const normLabel = (s: string) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  // 3) 定位"主营业务"这一行以及其值列索引（label列后一列）
  let capturing = false
  let valueCol = -1
  let acc: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.includes('｜')) { if (capturing && isBorder(raw)) break; continue }
    const cols = splitColsKeepEmpty(raw)

    // 命中"主营业务"标签行：确定值列
    if (!capturing) {
      for (let j = 0; j < cols.length; j++) {
        if (normLabel(cols[j]) === '主营业务') {
          valueCol = j + 1
          const val = cols[valueCol] || ''
          if (val) acc.push(val)
          capturing = true
          break
        }
      }
      continue
    }

    // 处于采集中：遇到边框则结束；否则从相同列（或最后一列）续接文字
    if (isBorder(raw)) break

    // 改进逻辑以更好地处理跨行数据
    // 特别处理跨行情况：如果当前行的第一列为空，说明是续行
    if (cols.length >= 3 && cols[0] === '' && cols[1] === '') {
      // 这是续行：第一列和第二列为空，内容在第三列
      const continuation = cols[2] || ''
      if (continuation && !isBorder(raw)) acc.push(continuation)
    } else if (cols.length >= 3 && cols[0] === '│' && cols[1] === '') {
      // 处理另一种续行格式
      const continuation = cols[2] || ''
      if (continuation && !isBorder(raw)) acc.push(continuation)
    } else {
      // 普通情况
      const next = (valueCol >= 0 && valueCol < cols.length) ? cols[valueCol] : (cols[cols.length - 1] || '')
      if (next && !isBorder(raw)) acc.push(next)
    }
  }

  // 4) 合并清洗（去竖线碎片、合并空格），然后按"；/。"断行
  let out = acc.join(' ')
  out = out
    .replace(/[|｜│]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/见\s*证/g, '见证')  // 特殊处理"见证"问题
    .trim()

  if (!out) return ''

  // 分句换行：中文分号/句号后换行，去掉多余空白行
  out = out
    .replace(/；\s*/g, '；\n')
    .replace(/。\s*/g, '。\n')
    .replace(/\n{2,}/g, '\n')
    .trim()

  return out
}

// 仅用于“公司简介”的表格列解析兜底
function parseCompanyIntroFromTable(section: string): string {
  const text = section.replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const isBorder = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln: string) => ln.split('｜').map(s => s.trim())
  const normLabel = (s: string) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  let capturing = false
  let valueCol = -1
  const acc: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.includes('｜')) { if (capturing && isBorder(raw)) break; continue }
    const cols = splitColsKeepEmpty(raw)

    if (!capturing) {
      for (let j = 0; j < cols.length; j++) {
        const label = normLabel(cols[j])
        if (label === '公司简介' || label === '公司介绍' ||  label === '公司总体情况') {
          valueCol = j + 1
          const val = cols[valueCol] || ''
          if (val) acc.push(val)
          capturing = true
          break
        }
      }
      continue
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
    .replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, '$1$2')
    // 移除中英文/数字之间的意外空格
    .replace(/([\u4e00-\u9fff])\s+([A-Za-z0-9])/g, '$1$2')
    .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fff])/g, '$1$2')
    .replace(/<br\s*\/?>(\s*)/gi, '')
    .replace(/。(?!\n)/g, '。')
    .replace(/(?<!\d)\.(?!\d|\n)/g, '.')
    .replace(/\n{2,}/g, '')
    .trim()

  return out
}

// 仅用于“历史介绍”的表格列解析兜底
function parseHistoryFromTable(section: string): string {
  const text = section.replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const isBorder = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln: string) => ln.split('｜').map(s => s.trim())
  const normLabel = (s: string) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  let capturing = false
  let valueCol = -1
  const acc: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.includes('｜')) { if (capturing && isBorder(raw)) break; continue }
    const cols = splitColsKeepEmpty(raw)

    if (!capturing) {
      for (let j = 0; j < cols.length; j++) {
        const label = normLabel(cols[j])
        if (label === '历史介绍' || label === '公司沿革' || label === '发展历程' || label === '历史沿革' || label === '企业沿革') {
          valueCol = j + 1
          const val = cols[valueCol] || ''
          if (val) acc.push(val)
          capturing = true
          break
        }
      }
      continue
    }

    if (isBorder(raw)) break
    const next = (valueCol >= 0 && valueCol < cols.length) ? cols[valueCol] : (cols[cols.length - 1] || '')
    if (next) acc.push(next)
  }

  let out = acc.join(' ')
  out = out
    .replace(/[|｜]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/<br\s*\/?>(\s*)/gi, '')
    // 修复中文断词与中英文之间的意外空格
    .replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, '$1$2')
    .replace(/([\u4e00-\u9fff])\s+([A-Za-z0-9])/g, '$1$2')
    .replace(/([A-Za-z0-9])\s+([\u4e00-\u9fff])/g, '$1$2')
    .trim()

  return out
}

// 独立的“发行上市”解析方法：不影响其它解析逻辑
function parseIpoIsolated(sec2Raw: string, fullRaw: string): IpoInfo {
  const normalizeCnDate = (s: string): string => {
    const m = (s || '').match(/(\d{4})[年./-](\d{1,2})[月./-](\d{1,2})日?/)
    if (!m) return (s || '').trim()
    const y = m[1]
    const mm = m[2].padStart(2, '0')
    const dd = m[3].padStart(2, '0')
    return `${y}-${mm}-${dd}`
  }
  const normalizeNum = (s: string): string => (s || '').replace(/,/g, '').trim()
  // 同时提供：1) 原始单位的值；2) 折算为“股”的绝对值
  const extractShares = (raw: string): { value: string; unit: string; abs: string } => {
    if (!raw) return { value: '', unit: '', abs: '' }
    const m = raw.trim().match(/([\d,.]+)\s*(万亿|亿股|亿|万股|万|股)?/)
    if (!m) return { value: raw.trim(), unit: '', abs: '' }
    const numStr = (m[1] || '').replace(/,/g, '')
    const unit = m[2] || ''
    // 计算绝对股数
    let n = Number(numStr)
    if (!Number.isFinite(n)) return { value: numStr, unit, abs: '' }
    if (unit.includes('万亿')) n *= 1000000000000
    else if (unit.includes('亿')) n *= 100000000
    else if (unit.includes('万')) n *= 10000
    const abs = String(Math.round(n))
    return { value: numStr, unit, abs }
  }
  const normalizeContent = (s: string) => (s || '').replace(/<br\s*\/?>(\s*)/gi, '\n')
  const pickByLabels = (section: string, labels: string[]) => {
    for (const lab of labels) {
      const v = collectFieldByColumn(section, lab) || pickField(section, lab)
      if (v) return { v, lab }
    }
    return { v: '', lab: '' }
  }
  const parseInner = (sectionRaw: string): IpoInfo => {
    const section = normalizeContent(sectionRaw)
    // 日期
    let listDate = collectFieldByColumn(section, '上市日期')
      || pickField(section, '上市日期')
      || pickField(section, '挂牌日期')
      || pickField(section, '上市时间')
    if (!listDate) {
      const m1 = section.match(/上市(?:日期|时间)?\s*[：:｜]\s*([0-9]{4}[./-][0-9]{1,2}[./-][0-9]{1,2})/)
      if (m1) listDate = m1[1]
    }
    if (!listDate) {
      const m2 = section.match(/上市(?:日期|时间)?\s*[：:｜]\s*([0-9]{4}年[0-9]{1,2}月[0-9]{1,2}日?)/)
      if (m2) listDate = normalizeCnDate(m2[1])
    }
    listDate = listDate ? normalizeCnDate(listDate).replace(/[./]/g, '-').trim() : ''

    // 发行量（保留单位 + 绝对股数）
    const volLabels = [
      '首发发行量(股)', '首发发行量（股）', '首发发行量',
      '发行数量(股)', '发行数量（股）', '发行数量',
      '实际发行量(股)', '实际发行量（股）', '实际发行量',
      '发行股数(股)', '发行股数（股）', '发行股数',
      '本次发行数量(股)', '本次发行数量（股）', '本次发行数量',
      '本次发行量(股)', '本次发行量（股）', '本次发行量',
      '首发发行量(万股)', '首发发行量（万股）', '发行数量(万股)', '发行数量（万股）',
      '首发发行量(亿股)', '首发发行量（亿股）', '发行数量(亿股)', '发行数量（亿股）'
    ]
    const { v: issueVolumeRaw, lab: volLab } = pickByLabels(section, volLabels)
    let issueVolume = ''
    let issueVolumeUnit = ''
    let issueVolumeAbs = ''
    if (issueVolumeRaw) {
      const parsed = extractShares(issueVolumeRaw)
      issueVolume = parsed.value
      issueVolumeUnit = parsed.unit || (volLab.includes('亿股') ? '亿股' : (volLab.includes('万股') ? '万股' : '股'))
      issueVolumeAbs = parsed.abs
    }
    if (!issueVolume) {
      const mVol2 = section.match(/(首发发行量|发行数量|实际发行量|发行股数|本次发行数量|本次发行量)\s*[：:｜]\s*([\d,.]+)\s*(万亿|亿股|亿|万股|万|股)?/)
      if (mVol2) {
        const parsed = extractShares(`${mVol2[2]}${mVol2[3] || ''}`)
        issueVolume = parsed.value
        issueVolumeUnit = parsed.unit || '股'
        issueVolumeAbs = parsed.abs
      }
    }

    const firstOpen = normalizeNum(pickField(section, '上市首日开盘价\(元\)') || collectFieldByColumn(section, '上市首日开盘价(元)'))
    const firstClose = normalizeNum(pickField(section, '上市首日收盘价\(元\)') || collectFieldByColumn(section, '上市首日收盘价(元)'))
    const issuePrice = normalizeNum(pickField(section, '首发每股发行价\(元\)') || collectFieldByColumn(section, '首发每股发行价(元)'))
    const faceValue = normalizeNum(pickField(section, '首发每股面值\(元\)') || collectFieldByColumn(section, '首发每股面值(元)'))
    const method = (pickField(section, '首发发行方式') || collectFieldByColumn(section, '首发发行方式')).trim()
    const totalMv = normalizeNum(pickField(section, '发行总市值\(元\)') || collectFieldByColumn(section, '发行总市值(元)'))
    const underwriter = (pickField(section, '主承销商') || collectFieldByColumn(section, '主承销商')).trim()

    return { listDate, firstOpen, firstClose, issueVolume, issuePrice, faceValue, method, totalMv, underwriter, issueVolumeUnit, issueVolumeAbs }
  }

  const fromSec2 = parseInner(sec2Raw)
  const fromFull = parseInner(fullRaw)
  return {
    listDate: fromSec2.listDate || fromFull.listDate,
    firstOpen: fromSec2.firstOpen || fromFull.firstOpen,
    firstClose: fromSec2.firstClose || fromFull.firstClose,
    issueVolume: fromSec2.issueVolume || fromFull.issueVolume,
    issuePrice: fromSec2.issuePrice || fromFull.issuePrice,
    faceValue: fromSec2.faceValue || fromFull.faceValue,
    method: fromSec2.method || fromFull.method,
    totalMv: fromSec2.totalMv || fromFull.totalMv,
    underwriter: fromSec2.underwriter || fromFull.underwriter,
    issueVolumeUnit: fromSec2.issueVolumeUnit || fromFull.issueVolumeUnit,
    issueVolumeAbs: fromSec2.issueVolumeAbs || fromFull.issueVolumeAbs,
  }
}

export function parseCompanyProfileContent(content: string): ParsedProfile {
  if (!content) return { basic: EMPTY_BASIC, business: EMPTY_BUSINESS, ipo: EMPTY_IPO, related: [] }
  // 还原字面转义的换行/制表符，避免无法按行/表格解析
  const normalizedContent = content
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')

  const sec1 = extractSection(normalizedContent, '^【1\\.基本资料】', '^(【|$)')
  const sec2 = extractSection(normalizedContent, '^【2\\.发行上市】', '^(【|$)')
  const sec4 = extractRelatedSection(normalizedContent)
  // 修复：使用更精确的结束模式，匹配下一个章节或文件结束
  const sec3 = extractSection(normalizedContent, '^【3\\.经营与简介】', '(^【|\\Z)')

  const basic = parseBasic(sec1)
  // 优先使用【3.经营与简介】片段；若为空，回退到【1.基本资料】或全文
  let business = parseBusiness(sec3)
  if (!(business.scope || business.main || business.intro || business.history)) {
    business = parseBusiness(sec1)
  }
  if (!(business.scope || business.main || business.intro || business.history)) {
    business = parseBusiness(normalizedContent)
  }
  // 仅"发行上市"使用独立方法解析（隔离归一化与兜底）
  const ipo = parseIpoIsolated(sec2, normalizedContent)

  // 关联企业：先解析截取片段，若为空再用全文兜底
  let related = parseRelated(sec4)
  if (!related || related.length === 0) {
    related = parseRelated(normalizedContent)
  }

  return { basic, business, ipo, related }
} 