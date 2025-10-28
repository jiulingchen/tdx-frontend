// 基本信息解析器
import type {BasicInfo} from './companyProfile'

const EMPTY_BASIC: BasicInfo = {
  companyName: '',
  englishName: '',
  shortName: '',
  formerName: '',  // 添加曾用简称字段
  relatedListing: '',  // 添加关联上市字段
  code: '',
  industry: '',
  securityCategory: '',  // 添加证券类别字段
  relatedIndices: '',  // 添加相关指数字段
  listDate: '',
  foundDate: '',
  capital: '',
  legal: '',
  generalManager: '',  // 添加总经理字段
  secretary: '',
  securitiesRepresentative: '',  // 添加证券事务代表字段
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
    if (!line || isBorder(line)) {
      if (inCapture) break
      else continue
    }
    if (!line.includes('｜')) continue
    const parts = splitColumnsKeepEmpty(line)
    // try find label cell on this line
    if (!inCapture) {
      for (let j = 0; j < parts.length; j++) {
        if (parts[j] !== undefined && normalizeLabelText(parts[j]!) === label) {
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
  // 改进正则表达式以处理不同类型的分隔符和空格
  const re = new RegExp(`${label}\\s*[|｜]\\s*([^\\r\\n|｜]+)`, 'm');
  const m = section.match(re);
  return m && m[1] ? cleanupCell(m[1]) : '';
}

function pickMultiline(section: string, label: string): string {
  const re = new RegExp(`${label}\\s*｜([\\s\\S]*?)(?=\\n├|\\n└|\\n[\\u2500-\\u257F]|\\n\\S+?\\s*｜|$)`, 'm')
  const m = section.match(re)
  return m && m[1] ? cleanupCell(m[1]) : ''
}

function pickMultilinePreserve(section: string, label: string): string {
  const re = new RegExp(`${label}\\s*｜([\\s\\S]*?)(?=\\n├|\\n└|\\n[\\u2500-\\u257F]|\\n\\S+?\\s*｜|$)`, 'm')
  const m = section.match(re)
  return m && m[1] ? cleanupPreserveNewlines(m[1]) : ''
}

function cleanupPreserveNewlines(text: string): string {
  // 统一换行符处理
  return (text || '')
    .replace(/\r\n/g, '\n')        // Windows换行符转换为Unix格式
    .replace(/\r/g, '\n')          // Mac换行符转换为Unix格式
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')  // 移除表格边框字符
    .replace(/[ \t]+\n/g, '\n')    // 移除行尾空格和制表符
    .replace(/[|｜]/g, '')         // 删除所有类型的竖线符号
    .replace(/\n{3,}/g, '\n\n')    // 将3个或更多连续换行符合并为2个
    .split(/\n/)                   // 按换行符分割
    .map((line) => {
      // 进一步清理行内容，去除多余空格，但保留中文字符间的必要空格
      return line.trim().replace(/\s+/g, ' ');
    })
    .filter((l) => l.length > 0)   // 过滤空行
    .join('\n');                   // 用单个换行符连接
}

function collectFollowingLines(section: string, label: string): string {
  const lines = section.split(/\n/)
  let start = -1
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i]
    if (ln && normalizeLabelText(ln).includes(label)) {
      start = i
      break
    }
  }
  if (start === -1) return ''
  const acc: string[] = []
  for (let i = start + 1; i < lines.length; i++) {
    const ln = lines[i]
    if (!ln || isBorder(ln)) break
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
  // Security category: prefer column-accurate stitching, then multiline fallback, then single-line
  const securityCategory = collectFieldByColumn(section, '证券类别') || pickMultiline(section, '证券类别') || pickField(section, '证券类别')
  // Related indices: prefer column-accurate stitching, then multiline fallback, then single-line
  const relatedIndices = collectFieldByColumn(section, '相关指数') || pickMultiline(section, '相关指数') || pickField(section, '相关指数')
  return {
    companyName: pick('公司名称', '公司名称') || pickField(section, '公司名称'),
    englishName: pick('英文名称', '英文名称'),
    shortName: pick('证券简称', '证券简称'),
    formerName: pick('曾用简称', '曾用简称'),  // 添加曾用简称解析
    relatedListing: pick('关联上市', '关联上市'),  // 添加关联上市解析
    code: pick('证券代码', '证券代码'),
    industry,
    securityCategory,  // 添加证券类别解析
    relatedIndices,  // 添加相关指数解析
    listDate: collectFieldByColumn(section, '上市日期') || pick('上市日期', '上市日期'),
    foundDate: collectFieldByColumn(section, '成立日期') || pick('成立日期', '成立日期'),
    capital: collectFieldByColumn(section, '注册资本') || pick('注册资本', '注册资本'),
    legal: collectFieldByColumn(section, '法人代表') || pick('法人代表', '法人代表'),
    generalManager: collectFieldByColumn(section, '总经理') || pickField(section, '总经理'),  // 添加总经理解析
    secretary: collectFieldByColumn(section, '公司董秘') || pickMultilinePreserve(section, '公司董秘') || pick('公司董秘', '公司董秘'),
    securitiesRepresentative: collectFieldByColumn(section, '证券事务代表') || pickField(section, '证券事务代表'),  // 添加证券事务代表解析
    phone: collectFieldByColumn(section, '联系电话') || pickMultilinePreserve(section, '联系电话') || pick('联系电话', '联系电话'),
    fax: collectFieldByColumn(section, '传真') || pickMultilinePreserve(section, '传真') || pick('传真', '传\\s*真'),
    website: collectFieldByColumn(section, '公司网址') || pickMultilinePreserve(section, '公司网址') || pick('公司网址', '公司网址'),
    email: collectFieldByColumn(section, '电子信箱') || pickMultilinePreserve(section, '电子信箱') || pick('电子信箱', '电子信箱'),
    regAddress: collectFollowingLines(section, '注册地址') || collectFieldByColumn(section, '注册地址') || pickMultilinePreserve(section, '注册地址') || pick('注册地址', '注册地址'),
    officeAddress: collectFollowingLines(section, '办公地址') || collectFieldByColumn(section, '办公地址') || pickMultilinePreserve(section, '办公地址') || pick('办公地址', '办公地址'),
    auditFirm: collectFieldByColumn(section, '会计事务所') || pickMultilinePreserve(section, '会计事务所') || pick('会计事务所', '会计事务所')
  }
}

function parseKeyValuesFromTable(section: string): Record<string, string> {
  const map: Record<string, string> = {}
  const lines = section.split(/\r\n|\n/)
  for (const line of lines) {
    if (!line || isBorder(line)) continue
    if (!line.includes('｜')) continue
    const parts = splitColumnsKeepEmpty(line)
    for (let i = 1; i + 1 < parts.length; i += 2) {
      const label = parts[i] !== undefined ? normalizeLabelText(parts[i]!) : ''
      const value = parts[i + 1] !== undefined ? cleanupCell(parts[i + 1]!) : ''
      if (!label) continue
      if (!map[label]) map[label] = value
      else if (value) map[label] = (map[label] + ' ' + value).trim()
    }
  }
  return map
}
