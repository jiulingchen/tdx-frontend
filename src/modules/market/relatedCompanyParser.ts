// 关联公司信息解析器
import type { RelatedCompany } from './companyProfile'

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
  // 使用更简单的正则表达式
  const re = /【[^】]*关联企业[^】]*】([\s\S]*?)(?=【|\Z)/m
  const m = content.match(re)
  if (m) return m[1].trim()
  
  // 兜底：使用indexOf
  const index = content.indexOf('【4.关联企业】')
  if (index >= 0) {
    const after = content.substring(index + '【4.关联企业】'.length)
    return after.trim()
  }
  
  return ''
}

export function parseRelated(section: string): RelatedCompany[] {
  if (!section) return []
  const lines = section.split(/\r\n|\n/)
  const out: RelatedCompany[] = []

  console.log("=== 开始解析关联企业数据 ===")
  console.log("总行数:", lines.length)

  let current: RelatedCompany | null = null

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    console.log(`处理第${i}行:`, raw)

    // 跳过边框行
    if (isBorderLine(raw)) {
      console.log('检测到边框行，结束当前记录')
      if (current) {
        out.push(current)
        current = null
      }
      continue
    }

    // 跳过不包含分隔符的行
    if (!raw.includes('｜')) {
      console.log('不包含分隔符，跳过')
      continue
    }

    const cols = splitKeep(raw)
    console.log('分割后的列:', cols)

    // 如果列数少于7列，跳过（可能是表头或无效行）
    if (cols.length < 7) {
      console.log('列数不足，跳过')
      continue
    }

    // 检查第一列是否是日期（格式：YYYY-MM-DD）
    const dateStr = cols[1] ? cols[1].trim() : ''
    const isDateRow = /^\d{4}[./-]\d{2}[./-]\d{2}$/.test(dateStr)
    console.log('是否为日期行:', isDateRow, '日期:', dateStr)

    if (isDateRow) {
      // 这是一个新记录的开始
      console.log('创建新记录')
      if (current) {
        out.push(current)
      }

      current = {
        date: dateStr.replace(/[./]/g, '-'),
        name: (cols[2] || '').trim(),
        relationship: (cols[3] || '').trim(),
        ownership: (cols[4] || '').trim(),
        investBegin: (cols[5] || '').trim(),
        investEnd: (cols[6] || '').trim(),
        business: (cols[7] || '').trim()
      }
      console.log('创建新记录:', current)
    } else if (current) {
      // 这是一个续行，需要追加到当前记录
      console.log('处理续行')
      console.log('续行处理 - 当前行:', raw)

      // 追加关联关系（第3列）
      const relationshipPart = (cols[3] || '').trim()
      if (relationshipPart) {
        current.relationship = (current.relationship + relationshipPart).trim()
        console.log('更新关联关系:', current.relationship)
      }

      // 追加主营业务（第7列）
      const businessPart = (cols[7] || '').trim()
      if (businessPart) {
        current.business = (current.business + businessPart).trim()
        console.log('更新主营业务:', current.business)
      }

      console.log('续行处理完成:', current)
    } else {
      console.log('没有当前记录，跳过')
    }
  }

  // 添加最后一个记录
  if (current) {
    out.push(current)
  }

  console.log('解析完成，共解析出', out.length, '条记录')
  console.log('解析结果:', out)

  // 清理数据
  return out.map((r) => ({
    ...r,
    date: (r.date || '').trim(),
    name: (r.name || '').replace(/^[|｜]+|[|｜]+$/g, '').trim(),
    relationship: (r.relationship || '').replace(/\s+/g, ' ').trim(),
    ownership: (r.ownership || '').replace(/\s+/g, '').replace(/%$/, '').replace(/％$/, ''),
    investBegin: (r.investBegin || '').trim(),
    investEnd: (r.investEnd || '').trim(),
    business: (r.business || '').replace(/[|｜]/g, '').replace(/\s+/g, ' ').trim()
  }))
}
