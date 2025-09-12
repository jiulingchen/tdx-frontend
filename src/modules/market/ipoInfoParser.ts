// IPO信息解析器
import type { IpoInfo } from './companyProfile'

const EMPTY_IPO: IpoInfo = {
  listDate: '',
  firstOpen: '',
  firstClose: '',
  issueVolume: '',
  issuePrice: '',
  faceValue: '',
  method: '',
  totalMv: '',
  underwriter: '',
  issueVolumeUnit: '',
  issueVolumeAbs: ''
}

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

export function parseIpo(section: string): IpoInfo {
  if (!section) return EMPTY_IPO
  return {
    // 上市日期：列对齐 → 精确标签 → 别名 → 就近日期正则
    listDate:
      collectFieldByColumn(section, '上市日期') ||
      pickField(section, '上市日期') ||
      pickField(section, '挂牌日期') ||
      pickField(section, '上市时间') ||
      (() => {
        const m = section.match(/上市(?:日期|时间)?\s*[：:｜]\s*([0-9]{4}[./-][0-9]{2}[./-][0-9]{2})/)
        return m ? m[1] : ''
      })(),
    firstOpen: pickField(section, '上市首日开盘价\\(元\\)'),
    firstClose: pickField(section, '上市首日收盘价\\(元\\)'),
    issueVolume: pickField(section, '首发发行量\\(股\\)'),
    issuePrice: pickField(section, '首发每股发行价\\(元\\)'),
    faceValue: pickField(section, '首发每股面值\\(元\\)'),
    method: pickField(section, '首发发行方式'),
    totalMv: pickField(section, '发行总市值\\(元\\)'),
    underwriter: pickField(section, '主承销商')
  }
}

// 独立的"发行上市"解析方法：不影响其它解析逻辑
export function parseIpoIsolated(sec2Raw: string, fullRaw: string): IpoInfo {
  const normalizeCnDate = (s: string): string => {
    const m = (s || '').match(/(\d{4})[年./-](\d{1,2})[月./-](\d{1,2})日?/)
    if (!m) return (s || '').trim()
    const y = m[1]
    const mm = m[2].padStart(2, '0')
    const dd = m[3].padStart(2, '0')
    return `${y}-${mm}-${dd}`
  }
  const normalizeNum = (s: string): string => (s || '').replace(/,/g, '').trim()
  // 同时提供：1) 原始单位的值；2) 折算为"股"的绝对值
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
    let listDate = collectFieldByColumn(section, '上市日期') || pickField(section, '上市日期') || pickField(section, '挂牌日期') || pickField(section, '上市时间')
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
      '首发发行量(股)',
      '首发发行量（股）',
      '首发发行量',
      '发行数量(股)',
      '发行数量（股）',
      '发行数量',
      '实际发行量(股)',
      '实际发行量（股）',
      '实际发行量',
      '发行股数(股)',
      '发行股数（股）',
      '发行股数',
      '本次发行数量(股)',
      '本次发行数量（股）',
      '本次发行数量',
      '本次发行量(股)',
      '本次发行量（股）',
      '本次发行量',
      '首发发行量(万股)',
      '首发发行量（万股）',
      '发行数量(万股)',
      '发行数量（万股）',
      '首发发行量(亿股)',
      '首发发行量（亿股）',
      '发行数量(亿股)',
      '发行数量（亿股）',
      '发行量(股)',
      '发行量（股）'
    ]
    const { v: issueVolumeRaw, lab: volLab } = pickByLabels(section, volLabels)
    let issueVolume = ''
    let issueVolumeUnit = ''
    let issueVolumeAbs = ''
    if (issueVolumeRaw) {
      const parsed = extractShares(issueVolumeRaw)
      issueVolume = parsed.value
      issueVolumeUnit = parsed.unit || (volLab.includes('亿股') ? '亿股' : volLab.includes('万股') ? '万股' : '股')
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

    const firstOpen = normalizeNum(pickField(section, '上市首日开盘价\\(元\\)') || collectFieldByColumn(section, '上市首日开盘价(元)') || pickField(section, '上市首日开盘价') || collectFieldByColumn(section, '上市首日开盘价'))
    const firstClose = normalizeNum(pickField(section, '上市首日收盘价\\(元\\)') || collectFieldByColumn(section, '上市首日收盘价(元)') || pickField(section, '上市首日收盘价') || collectFieldByColumn(section, '上市首日收盘价'))
    const issuePrice = normalizeNum(pickField(section, '首发每股发行价\\(元\\)') || collectFieldByColumn(section, '首发每股发行价(元)') || pickField(section, '每股发行价\\(元\\)') || collectFieldByColumn(section, '每股发行价(元)') || pickField(section, '每股发行价') || collectFieldByColumn(section, '每股发行价'))
    const faceValue = normalizeNum(pickField(section, '首发每股面值\\(元\\)') || collectFieldByColumn(section, '首发每股面值(元)') || pickField(section, '每股面值\\(元\\)') || collectFieldByColumn(section, '每股面值(元)') || pickField(section, '每股面值') || collectFieldByColumn(section, '每股面值'))
    const method = (pickField(section, '首发发行方式') || collectFieldByColumn(section, '首发发行方式') || pickField(section, '发行方式') || collectFieldByColumn(section, '发行方式')).trim()
    const totalMv = normalizeNum(pickField(section, '发行总市值\\(元\\)') || collectFieldByColumn(section, '发行总市值(元)') || pickField(section, '发行总市 值\\(元\\)') || collectFieldByColumn(section, '发行总市 值(元)') || pickField(section, '发行总市值') || collectFieldByColumn(section, '发行总市值') || pickField(section, '发行总市 值') || collectFieldByColumn(section, '发行总市 值')).trim()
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
    issueVolumeAbs: fromSec2.issueVolumeAbs || fromFull.issueVolumeAbs
  }
}