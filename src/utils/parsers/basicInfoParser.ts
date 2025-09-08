// 基本信息解析器
import type { BasicInfo } from '../../types/companyProfile'

const EMPTY_BASIC: BasicInfo = {
  companyName: '',
  englishName: '',
  shortName: '',
  code: '',
  industry: '',
  listDate: '',
  foundDate: '',
  capital: '',
  legal: '',
  secretary: '',
  phone: '',
  fax: '',
  website: '',
  email: '',
  regAddress: '',
  officeAddress: '',
  auditFirm: ''
}

function isBorder(line: string): boolean {
  return /[┌┬┐├┼┤└┴┘─]+/.test(line)
}

function normalizeLabelText(s: string): string {
  return s
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')
    .replace(/\s+/g, '')
    .replace(/^[|｜]+|[|｜]+$/g, '')
    .trim()
}

function splitColumnsKeepEmpty(line: string): string[] {
  return line.split('｜').map((p) => p.trim())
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

function collectFieldByColumn(section: string, label: string): string {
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

function pickField(section: string, label: string): string {
  const re = new RegExp(`${label}\\s*｜([^\\r\\n｜]+)`, 'm')
  const m = section.match(re)
  return m ? cleanupCell(m[1]) : ''
}

function pickMultiline(section: string, label: string): string {
  const re = new RegExp(`${label}\\s*｜([\\s\\S]*?)(?=\\n├|\\n└|\\n[\\u2500-\\u257F]|\\n\\S+?\\s*｜|$)`, 'm')
  const m = section.match(re)
  return m ? cleanupCell(m[1]) : ''
}

function pickMultilinePreserve(section: string, label: string): string {
  const re = new RegExp(`${label}\\s*｜([\\s\\S]*?)(?=\\n├|\\n└|\\n[\\u2500-\\u257F]|\\n\\S+?\\s*｜|$)`, 'm')
  const m = section.match(re)
  return m ? cleanupPreserveNewlines(m[1]) : ''
}

function cleanupPreserveNewlines(text: string): string {
  return (text || '')
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .split(/\n/)
    .map((line) => {
      const cells = line.split('｜').map((s) => s.replace(/^[|｜]+|[|｜]+$/g, '').trim())
      const firstNonEmpty = cells.find((c) => c.length > 0) || ''
      return firstNonEmpty
    })
    .filter((l) => l.length > 0)
    .join('\n')
}

function collectFollowingLines(section: string, label: string): string {
  const lines = section.split(/\n/)
  let start = -1
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i]
    if (normalizeLabelText(ln).includes(label)) {
      start = i
      break
    }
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

export function parseBasic(section: string): BasicInfo {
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

function parseKeyValuesFromTable(section: string): Record<string, string> {
  const map: Record<string, string> = {}
  const lines = section.split(/\r\n|\n/)
  for (const line of lines) {
    if (isBorder(line)) continue
    if (!line.includes('｜')) continue
    const parts = splitColumnsKeepEmpty(line)
    for (let i = 0; i + 1 < parts.length; i += 2) {
      const label = normalizeLabelText(parts[i])
      const value = cleanupCell(parts[i + 1])
      if (!label) continue
      if (!map[label]) map[label] = value
      else if (value) map[label] = (map[label] + ' ' + value).trim()
    }
  }
  return map
}