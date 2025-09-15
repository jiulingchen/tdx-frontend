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
  issueVolumeAbs: '',
  onlineIssueDate: '',
  issueFee: '',
  netProceeds: '',
  oldShareholderRatio: '',
  oldShareholderVolume: '',
  secondaryMarketRate: '',
  onlineOversubscription: '',
  offlineOversubscription: '',
  offlineValidVolume: '',
  paidUpShares: '',
  abandonedShares: '',
  dilutedPe: '',
  weightedPe: '',
  sponsor: ''
}

function isBorderLine(line: string): boolean {
  return /[┌┬┐├┼┤└┴┘─]+/.test(line)
}

function splitColumns(line: string): string[] {
  return line.split('｜').map(col => col.trim())
}

function cleanupValue(value: string): string {
  return (value || '')
    .replace(/[┌┬┐├┼┤└┴┘─]/g, '')
    .replace(/\r/g, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[|｜]+|[|｜]+$/g, '')
    .trim()
}

function normalizeDate(dateStr: string): string {
  if (!dateStr) return ''
  // 处理各种日期格式
  const match = dateStr.match(/(\d{4})[年./-](\d{1,2})[月./-](\d{1,2})日?/)
  if (match) {
    const year = match[1]
    const month = match[2].padStart(2, '0')
    const day = match[3].padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  return dateStr.replace(/[./]/g, '-')
}

function normalizeNumber(numStr: string): string {
  if (!numStr) return ''
  return numStr.replace(/,/g, '').trim()
}

function extractShares(value: string): { value: string; unit: string; abs: string } {
  if (!value) return { value: '', unit: '', abs: '' }
  
  const match = value.trim().match(/([\d,.]+)\s*(万亿|亿股|亿|万股|万|股)?/)
  if (!match) return { value: value.trim(), unit: '', abs: '' }
  
  const numStr = (match[1] || '').replace(/,/g, '')
  const unit = match[2] || ''
  
  // 计算绝对股数
  let n = Number(numStr)
  if (!Number.isFinite(n)) return { value: numStr, unit, abs: '' }
  
  if (unit.includes('万亿')) n *= 1000000000000
  else if (unit.includes('亿')) n *= 100000000
  else if (unit.includes('万')) n *= 10000
  
  const abs = String(Math.round(n))
  return { value: numStr, unit, abs }
}

function extractMoney(value: string): { value: string; unit: string; abs: string } {
  if (!value) return { value: '', unit: '', abs: '' }
  
  const match = value.trim().match(/([\d,.]+)\s*(万亿|亿|万|元)?/)
  if (!match) return { value: value.trim(), unit: '', abs: '' }
  
  const numStr = (match[1] || '').replace(/,/g, '')
  const unit = match[2] || '元'
  
  // 计算绝对金额
  let n = Number(numStr)
  if (!Number.isFinite(n)) return { value: numStr, unit, abs: '' }
  
  if (unit.includes('万亿')) n *= 1000000000000
  else if (unit.includes('亿')) n *= 100000000
  else if (unit.includes('万')) n *= 10000
  
  const abs = String(Math.round(n))
  return { value: numStr, unit, abs }
}

export function parseIpo(section: string): IpoInfo {
  if (!section) return EMPTY_IPO
  
  console.log('=== IPO解析器调试信息 ===')
  console.log('输入数据:', section.substring(0, 200) + '...')
  
  const lines = section.split(/\r\n|\n/)
  const data: Record<string, string> = {}
  
  console.log('总行数:', lines.length)
  
  // 解析表格数据
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    
    // 跳过边框行
    if (isBorderLine(line)) continue
    
    // 跳过不包含分隔符的行
    if (!line.includes('｜')) continue
    
    const columns = splitColumns(line)
    console.log(`解析第${i}行:`, columns)
    
    // 处理普通的4列数据 - 修复逻辑，从索引1开始
    if (columns.length >= 4) {
      for (let j = 1; j < columns.length - 1; j += 2) {
        const label = cleanupValue(columns[j])
        const value = cleanupValue(columns[j + 1])
        
        if (label && value && value !== '-') {
          data[label] = value
          console.log(`提取字段: ${label} = ${value}`)
        }
      }
    }
    // 处理特殊的2列数据（如主承销商、保荐人）
    else if (columns.length >= 2) {
      const label = cleanupValue(columns[0])
      const value = cleanupValue(columns[1])
      
      if (label && value && value !== '-') {
        data[label] = value
        console.log(`提取字段: ${label} = ${value}`)
      }
    }
  }
  
  console.log('解析后的数据:', data)
  
  // 提取发行量信息
  const issueVolumeRaw = data['发行量(股)'] || data['发行量'] || ''
  const issueVolumeInfo = extractShares(issueVolumeRaw)
  
  // 提取发行总市值信息
  const totalMvRaw = data['发行总市值(元)'] || data['发行总市值'] || ''
  const totalMvInfo = extractMoney(totalMvRaw)
  
  // 提取发行费用信息
  const issueFeeRaw = data['发行费用(元)'] || data['发行费用'] || ''
  const issueFeeInfo = extractMoney(issueFeeRaw)
  
  // 提取募集资金净额信息
  const netProceedsRaw = data['募集资金净额(元)'] || data['募集资金净额'] || ''
  const netProceedsInfo = extractMoney(netProceedsRaw)
  
  const result = {
    // 基本信息
    listDate: normalizeDate(data['上市日期'] || ''),
    onlineIssueDate: normalizeDate(data['网上发行日期'] || ''),
    
    // 价格信息
    firstOpen: normalizeNumber(data['上市首日开盘价(元)'] || data['上市首日开盘价'] || ''),
    firstClose: normalizeNumber(data['上市首日收盘价(元)'] || data['上市首日收盘价'] || ''),
    issuePrice: normalizeNumber(data['每股发行价(元)'] || data['每股发行价'] || ''),
    faceValue: normalizeNumber(data['每股面值(元)'] || data['每股面值'] || ''),
    
    // 发行信息
    method: data['发行方式'] || '',
    issueVolume: issueVolumeInfo.value,
    issueVolumeUnit: issueVolumeInfo.unit || '股',
    issueVolumeAbs: issueVolumeInfo.abs,
    
    // 资金信息
    totalMv: totalMvInfo.value,
    issueFee: issueFeeInfo.value,
    netProceeds: netProceedsInfo.value,
    
    // 股东信息
    oldShareholderVolume: data['老股东发售总量(股)'] || data['老股东发售总量'] || '',
    oldShareholderRatio: data['老股东发售总量占总发行量比(%)'] || data['老股东发售总量占总发行量比'] || '',
    
    // 中签率信息
    secondaryMarketRate: data['二级市场配售中签率(%)'] || data['二级市场配售中签率'] || '',
    
    // 认购信息
    onlineOversubscription: data['网上_超额认购倍数'] || data['网上超额认购倍数'] || '',
    offlineOversubscription: data['网下_超额认购倍数'] || data['网下超额认购倍数'] || '',
    offlineValidVolume: data['网下_有效申购总量(股)'] || data['网下有效申购总量(股)'] || '',
    paidUpShares: data['缴款认购股份数(股)'] || data['缴款认购股份数'] || '',
    abandonedShares: data['放弃认购股份数(股)'] || data['放弃认购股份数'] || '',
    
    // 市盈率信息
    dilutedPe: data['每股摊薄市盈率'] || '',
    weightedPe: data['每股加权市盈率'] || '',
    
    // 机构信息
    underwriter: data['主承销商'] || '',
    sponsor: data['保荐人'] || ''
  }
  
  console.log('最终解析结果:', result)
  console.log('=== IPO解析器调试信息结束 ===')
  
  return result
}

// 兼容旧版本的解析方法
export function parseIpoIsolated(sec2Raw: string, fullRaw: string): IpoInfo {
  const fromSec2 = parseIpo(sec2Raw)
  const fromFull = parseIpo(fullRaw)
  
  return {
    listDate: fromSec2.listDate || fromFull.listDate,
    onlineIssueDate: fromSec2.onlineIssueDate || fromFull.onlineIssueDate,
    firstOpen: fromSec2.firstOpen || fromFull.firstOpen,
    firstClose: fromSec2.firstClose || fromFull.firstClose,
    issuePrice: fromSec2.issuePrice || fromFull.issuePrice,
    faceValue: fromSec2.faceValue || fromFull.faceValue,
    method: fromSec2.method || fromFull.method,
    issueVolume: fromSec2.issueVolume || fromFull.issueVolume,
    issueVolumeUnit: fromSec2.issueVolumeUnit || fromFull.issueVolumeUnit,
    issueVolumeAbs: fromSec2.issueVolumeAbs || fromFull.issueVolumeAbs,
    totalMv: fromSec2.totalMv || fromFull.totalMv,
    issueFee: fromSec2.issueFee || fromFull.issueFee,
    netProceeds: fromSec2.netProceeds || fromFull.netProceeds,
    oldShareholderVolume: fromSec2.oldShareholderVolume || fromFull.oldShareholderVolume,
    oldShareholderRatio: fromSec2.oldShareholderRatio || fromFull.oldShareholderRatio,
    secondaryMarketRate: fromSec2.secondaryMarketRate || fromFull.secondaryMarketRate,
    onlineOversubscription: fromSec2.onlineOversubscription || fromFull.onlineOversubscription,
    offlineOversubscription: fromSec2.offlineOversubscription || fromFull.offlineOversubscription,
    offlineValidVolume: fromSec2.offlineValidVolume || fromFull.offlineValidVolume,
    paidUpShares: fromSec2.paidUpShares || fromFull.paidUpShares,
    abandonedShares: fromSec2.abandonedShares || fromFull.abandonedShares,
    dilutedPe: fromSec2.dilutedPe || fromFull.dilutedPe,
    weightedPe: fromSec2.weightedPe || fromFull.weightedPe,
    underwriter: fromSec2.underwriter || fromFull.underwriter,
    sponsor: fromSec2.sponsor || fromFull.sponsor
  }
}
