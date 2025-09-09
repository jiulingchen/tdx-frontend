// 经营信息解析器
import type { BusinessInfo } from '../../types/companyProfile'

const EMPTY_BUSINESS: BusinessInfo = { scope: '', main: '', intro: '', history: '' }

function isBorder(line: string): boolean {
  return /[┌┬┐├┼┤└┴┘─]+/.test(line)
}

function normalizeLabelText(s: string): string {
  return s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^[|｜]+|[|｜]+$/g, '').trim()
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

export function parseBusiness(section: string): BusinessInfo {
  if (!section) return EMPTY_BUSINESS
  // 兼容多种"经营范围"标签变体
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
  // 再尝试宽松匹配：以"经营范围"开头，允许后缀词语/括号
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
  const mainLabelVariants = ['主营业务', '主要业务', '主营产品', '主营业务构成', '主营业务情况', '主要业务情况', '业务范围']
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

function pickMultilinePreserve(section: string, label: string): string {
  const re = new RegExp(`${label}\\s*｜([\\s\\S]*?)(?=\\n├|\\n└|\\n[\\u2500-\\u257F]|\\n\\S+?\\s*｜|$)`, 'm')
  const m = section.match(re)
  return m ? cleanupPreserveNewlines(m[1]) : ''
}

function pickMultiline(section: string, label: string): string {
  const re = new RegExp(`${label}\\s*｜([\\s\\S]*?)(?=\\n├|\\n└|\\n[\\u2500-\\u257F]|\\n\\S+?\\s*｜|$)`, 'm')
  const m = section.match(re)
  return m ? cleanupCell(m[1]) : ''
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

// 仅用于"主营业务"的表格列解析兜底
function parseMainBusinessFromTable(section: string): string {
  // 1) 预处理：统一换行，保留原文
  const text = section.replace(/\r\n/g, '\n')

  // 2) 切行，并准备辅助判断
  const lines = text.split('\n')
  const isBorder = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln: string) => ln.split('｜').map((s) => s.trim())
  const normLabel = (s: string) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  // 3) 定位"主营业务"这一行以及其值列索引（label列后一列）
  let capturing = false
  let valueCol = -1
  let acc: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.includes('｜')) {
      if (capturing && isBorder(raw)) break
      continue
    }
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

    // 本表格通常第二行第一列为空，并在最后一列续写
    const next = (valueCol >= 0 && valueCol < cols.length) ? cols[valueCol] : (cols[cols.length - 1] || '')
    if (next) acc.push(next)
  }

  // 4) 合并清洗（去竖线碎片、合并空格），然后按"；/。"断行
  let out = acc.join(' ')
  out = out
    .replace(/[|｜]/g, '')
    .replace(/\s+/g, ' ')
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

// 仅用于"公司简介"的表格列解析兜底
function parseCompanyIntroFromTable(section: string): string {
  const text = section.replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const isBorder = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln: string) => ln.split('｜').map((s) => s.trim())
  const normLabel = (s: string) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  let capturing = false
  let valueCol = -1
  const acc: string[] = []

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

// 仅用于"历史介绍"的表格列解析兜底
function parseHistoryFromTable(section: string): string {
  const text = section.replace(/\r\n/g, '\n')
  const lines = text.split('\n')
  const isBorder = (ln: string) => /[┌┬┐├┼┤└┴┘─]+/.test(ln)
  const splitColsKeepEmpty = (ln: string) => ln.split('｜').map((s) => s.trim())
  const normLabel = (s: string) => s.replace(/[┌┬┐├┼┤└┴┘─]/g, '').replace(/\s+/g, '').replace(/^([|｜])+|([|｜])+$/g, '').trim()

  let capturing = false
  let valueCol = -1
  const acc: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.includes('｜')) {
      if (capturing && isBorder(raw)) break
      continue
    }
    const cols = splitColumnsKeepEmpty(raw)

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