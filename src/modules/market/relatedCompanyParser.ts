// 关联公司信息解析器
import type { RelatedCompany } from '../../types/companyProfile'

function isBorderLine(ln: string): boolean {
  return /[┌┬┐├┼┤└┴┘─]+/.test(ln)
}

function norm(s: string): string {
  return (s || '').replace(/[┌┬┐├┼┤└┴┘─]/g, '').trim()
}

function normLabel(s: string): string {
  return norm(s).replace(/\s+/g, '').replace(/^[|｜]+|[|｜]+$/g, '')
}

function splitKeep(ln: string): string[] {
  return ln.split('｜').map((s) => s.trim())
}

// 提取关联企业部分
export function extractRelatedSection(content: string): string {
  // 允许：前置空白/全角空格；数字或中文编号；点/顿号变体；可选空格
  const re = /^[\s\u3000]*【[\s\u3000]*(?:4|四)[\s\u3000]*[\.\u3002、]?[\s\u3000]*关联企业[\s\u3000]*】\s*\r?\n([\s\S]*?)(?=^[\s\u3000]*【\s*\d+[\.\u3002、][^】]*】|\Z)/m
  const m = content.match(re)
  if (m) return m[1].trim()
  // 兜底：只要标题包含"关联企业"也尝试截取
  const re2 = /^(?:.*)【[^】]*关联企业[^】]*】\s*\r?\n([\s\S]*?)(?=^【|\Z)/m
  const m2 = content.match(re2)
  return m2 ? m2[1].trim() : ''
}

export function parseRelated(section: string): RelatedCompany[] {
  if (!section) return []
  const lines = section.split(/\r\n|\n/)
  const out: RelatedCompany[] = []

  // 尝试定位表头，识别关键列索引（支持两行表头合并）
  let headerIdx = -1
  let colMap: Record<string, number> = {}

  const tryBuildHeaderMap = (i: number) => {
    const row1 = splitKeep(lines[i])
    // 第二行也为表头（常见：跨两行合并）
    const row2 = i + 1 < lines.length && !isBorderLine(lines[i + 1]) && lines[i + 1].includes('｜') ? splitKeep(lines[i + 1]) : []
    const composite: string[] = []
    const maxLen = Math.max(row1.length, row2.length)
    for (let j = 0; j < maxLen; j++) {
      const a = normLabel(row1[j] || '')
      const b = normLabel(row2[j] || '')
      const label = a + b
      composite.push(label)
    }
    const labels = composite
    const known = [
      '日期',
      '时间',
      '截止日期',
      '名称',
      '公司名称',
      '关联方名称',
      '关联关系',
      '持股比例',
      '持股比率',
      '所占比例',
      '投资期初余额(元)',
      '投资期末余额(元)',
      '投资期初余额',
      '投资期末余额',
      '主营业务',
      '业务'
    ]
    const hasAny = labels.some((l) => known.includes(l))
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
    if (isBorderLine(raw)) {
      if (current) {
        out.push(current)
        current = null
      }
      continue
    }
    if (!raw.includes('｜')) continue
    const cols = splitKeep(raw)

    // 若没有表头映射，则回退到旧逻辑：按固定列+日期格式
    if (Object.keys(colMap).length === 0) {
      const cells = cols
      if (cells.length >= 3 && /^\d{4}[./-]\d{2}[./-]\d{2}$/.test((cells[0] || '').trim())) {
        if (current) out.push(current)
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
        if (cells.length >= 2 && cells[1]) current.name = (current.name ? current.name + cells[1] : cells[1]).replace(/\s+/g, '')
        const tail = cells[cells.length - 1]
        if (tail) current.business = ((current.business ? current.business + ' ' : '') + tail).trim()
      }
      continue
    }

    // 有表头映射：按映射取值
    const getBy = (k: string) => {
      const idx = colMap[k]
      return idx != null && idx < cols.length ? cols[idx] : ''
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
      current = {
        date,
        name: name || '',
        relationship: relationship || '',
        ownership: ownership || '',
        investBegin: investBegin || '',
        investEnd: investEnd || '',
        business: business || ''
      }
    } else if (current) {
      // 续行：补齐缺失字段或拼接业务说明（名称列常续在下一行第二列）
      if (name) current.name = (current.name ? current.name + name : name).replace(/\s+/g, '')
      if (relationship) current.relationship = (current.relationship ? current.relationship + ' ' + relationship : relationship).trim()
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
      if (isBorderLine(raw)) {
        if (cur) {
          out.push(cur)
          cur = null
        }
        continue
      }
      if (!raw.includes('｜')) continue
      const cells = splitKeep(raw)
      // 数据行：第一列像日期
      if (cells.length >= 3 && /^\d{4}[./-]\d{2}[./-]\d{2}$/.test((cells[0] || '').trim())) {
        if (cur) out.push(cur)
        cur = {
          date: (cells[0] || '').replace(/[./]/g, '-').trim(),
          name: (cells[1] || '').trim(),
          relationship: (cells[2] || '').trim(),
          ownership: (cells[3] || '').trim(),
          investBegin: (cells[4] || '').trim(),
          investEnd: (cells[5] || '').trim(),
          business: (cells[6] || '').trim()
        }
        continue
      }
      // 续行：补齐分段名称与业务尾列
      if (cur) {
        if (cells.length >= 2 && cells[1]) cur.name = (cur.name ? cur.name + cells[1] : cells[1]).replace(/\s+/g, '')
        const tail = cells[cells.length - 1]
        if (tail) cur.business = ((cur.business ? cur.business + ' ' : '') + tail).trim()
      }
    }
    if (cur) out.push(cur)
  }

  // 最终兜底：按"｜ YYYY-MM-DD ｜"模式硬解析
  if (out.length === 0) {
    let cur: RelatedCompany | null = null
    const dateRowRe = /^\s*｜\s*(\d{4}[./-]\d{2}[./-]\d{2})\s*｜/
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i]
      if (isBorderLine(raw)) {
        if (cur) {
          out.push(cur)
          cur = null
        }
        continue
      }
      const m = raw.match(dateRowRe)
      if (m) {
        if (cur) out.push(cur)
        const cols = splitKeep(raw)
        cur = {
          date: (m[1] || '').replace(/[./]/g, '-'),
          name: (cols[1] || '').trim(),
          relationship: (cols[2] || '').trim(),
          ownership: (cols[3] || '').trim(),
          investBegin: (cols[4] || '').trim(),
          investEnd: (cols[5] || '').trim(),
          business: (cols[6] || '').trim()
        }
        continue
      }
      // 续行：第一列非日期（通常为空或缩进），拼接名称与末列业务
      if (cur && raw.includes('｜')) {
        const cols = splitKeep(raw)
        if ((cols[0] || '').trim() === '') {
          if (cols[1]) cur.name = (cur.name ? cur.name + cols[1] : cols[1]).replace(/\s+/g, '')
          const tail = cols[cols.length - 1]
          if (tail) cur.business = ((cur.business ? cur.business + ' ' : '') + tail).trim()
        }
      }
    }
    if (cur) out.push(cur)
  }

  // 清洗
  return out.map((r) => ({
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