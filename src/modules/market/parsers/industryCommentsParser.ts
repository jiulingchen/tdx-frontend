import type { IndustryCommentsData, InvestorInteraction, IndustryComment } from '../types/industryCommentsTypes'

/**
 * 解析业内点评内容
 * @param content 原始内容字符串
 * @returns 解析后的业内点评数据
 */
export function parseIndustryComments(content: string): IndustryCommentsData {
  // console.log('开始解析业内点评内容，内容长度:', content.length)
  // console.log('内容预览:', content.substring(0, 200))

  const result: IndustryCommentsData = {
    investorInteractions: [],
    industryComments: []
  }

  try {
    // 解析投资者互动
    result.investorInteractions = parseInvestorInteractions(content)
    
    // 解析业内点评
    result.industryComments = parseIndustryCommentsSection(content)

    // console.log('解析结果汇总:')
    // console.log('- 投资者互动:', result.investorInteractions.length, '条')
    // console.log('- 业内点评:', result.industryComments.length, '条')

  } catch (error) {
    console.error('解析业内点评内容时出错:', error)
  }

  return result
}

/**
 * 解析投资者互动部分
 */
function parseInvestorInteractions(content: string): InvestorInteraction[] {
  const interactions: InvestorInteraction[] = []
  
  try {
    // 提取投资者互动部分
    const sectionContent = extractSection(content, '【1.投资者互动】', '【2.业内点评】')
    if (!sectionContent) {
      return interactions
    }

    // 使用正则表达式匹配每个完整的互动块
    const interactionBlocks = sectionContent.match(/┌─────┬────────────────────────────────────────────────┬────┐[\s\S]*?└─────┴────────────────────────────────────────────────┴────┘/g)
    
    if (!interactionBlocks) {
      return interactions
    }

    for (const block of interactionBlocks) {
      const lines = block.split(/\r?\n/)
      let question = ''
      let answer = ''
      let questionDate = ''
      let answerDate = ''
      
      // 解析问题行
      const questionLine = lines.find(line => line.includes('｜投资者问｜'))
      if (questionLine) {
        const questionMatch = questionLine.match(/｜(\d{4}-\d{2}-\d{2})｜(.+?)｜投资者问｜/)
        if (questionMatch) {
          questionDate = questionMatch[1] || '--'
          question = (questionMatch[2] || '').replace(/｜/g, '').trim()
        }
      }
      
      // 解析答复行（可能跨多行）
      let answerLines: string[] = []
      let inAnswerSection = false
      
      for (const line of lines) {
        if (line.includes('｜公司答复｜')) {
          inAnswerSection = true
          const answerMatch = line.match(/｜(\d{4}-\d{2}-\d{2})｜(.+?)｜公司答复｜/)
          if (answerMatch) {
            answerDate = answerMatch[1] || '--'
            answerLines.push((answerMatch[2] || '').replace(/｜/g, '').trim())
          }
        } else if (inAnswerSection && line.startsWith('｜') && !line.includes('投资者问') && !line.includes('公司答复')) {
          // 继续收集答复内容
          const content = line.replace(/^｜\s*/, '').replace(/｜\s*$/, '').replace(/｜/g, '').trim()
          if (content) {
            answerLines.push(content)
          }
        } else if (inAnswerSection && !line.startsWith('｜')) {
          // 答复结束
          break
        }
      }
      
      answer = answerLines.join('').trim()
      
      // 如果有完整的问题和答复，添加到结果中
      if (question && answer && questionDate) {
        interactions.push({
          date: questionDate,
          question: question,
          answer: answer,
          type: '投资者问'
        })
      }
    }

  } catch (error) {
    console.error('解析投资者互动时出错:', error)
  }

  return interactions
}

/**
 * 解析业内点评部分
 */
function parseIndustryCommentsSection(content: string): IndustryComment[] {
  const comments: IndustryComment[] = []
  
  try {
    console.log('parseIndustryCommentsSection 开始解析，原始内容长度:', content.length)
    console.log('原始内容预览:', content.substring(0, 500))
    
    // 提取业内点评部分
    const sectionContent = extractSection(content, '【2.业内点评】', '')
    if (!sectionContent) {
      console.log('未找到业内点评部分')
      return comments
    }
    
    console.log('提取的业内点评部分长度:', sectionContent.length)
    console.log('业内点评部分预览:', sectionContent.substring(0, 500))

    // 使用正则表达式匹配每个完整的点评块
    // 匹配标准的业内点评格式
    let commentBlocks = sectionContent.match(/┌────────┬─────────────────────────────────────────┬────────┐[\s\S]*?└───────────────────────────────────────────────────────────┘/g)
    
    // 如果没有匹配到标准格式，尝试匹配其他格式
    if (!commentBlocks) {
      // 按段落分割内容，每个段落作为一个点评块
      const paragraphs = sectionContent.split(/\n\s*\n/).filter(p => p.trim())
      commentBlocks = paragraphs
    }
    
    if (!commentBlocks) {
      return comments
    }

    for (const block of commentBlocks) {
      const lines = block.split(/\r?\n/)
      let date = ''
      let title = ''
      let source = ''
      let content = ''
      
      // 解析标题行 - 支持标准格式
      const titleLine = lines.find(line => 
        line.includes('｜') && line.includes('证券时报') || line.includes('上海证券报') || line.includes('中国证券报')
      )
      
      if (titleLine) {
        // 匹配标准格式：｜   2025-09-24   ｜标题内容｜   来源   ｜
        const titleMatch = titleLine.match(/｜\s*(\d{4}-\d{2}-\d{2})\s*｜(.+?)｜\s*([^｜]+?)\s*｜/)
        if (titleMatch) {
          date = titleMatch[1] || '--'
          title = (titleMatch[2] || '').replace(/｜/g, '').trim()
          source = (titleMatch[3] || '').replace(/｜/g, '').trim()
        }
      }
      
      // 解析内容行
      let contentLines: string[] = []
      let inContentSection = false
      
      for (const line of lines) {
        // 检测内容开始 - 标准格式的分隔线
        if (line.includes('├────────┴─────────────────────────────────────────┴────────┤')) {
          inContentSection = true
          continue
        }
        
        if (inContentSection) {
          // 检测内容结束 - 下一个点评开始或文件结束
          if (line.includes('┌────────┬─────────────────────────────────────────┬────────┐')) {
            break
          }
          
          // 跳过表格边框线
          if (line.includes('┌') || line.includes('└') || line.includes('├') || line.includes('┤')) {
            continue
          }
          
          // 清理内容行
          let contentLine = line.replace(/^｜\s*/, '').replace(/｜\s*$/, '').trim()
          if (contentLine) {
            contentLines.push(contentLine)
          }
        }
      }
      
      content = contentLines.join('\n').trim()
      
      // 如果有完整信息，添加到结果中
      if (date && title && content) {
        console.log(`添加点评条目 ${comments.length + 1}:`, {
          date,
          title,
          source,
          contentLength: content.length,
          contentPreview: content.substring(0, 200) + '...'
        })
        
        comments.push({
          date: date,
          title: title,
          source: source,
          content: content
        })
      }
    }

  } catch (error) {
    console.error('解析业内点评时出错:', error)
  }

  console.log('parseIndustryCommentsSection 解析完成，总条目数:', comments.length)
  comments.forEach((comment, index) => {
    console.log(`条目 ${index + 1} 内容长度:`, comment.content.length)
  })

  return comments
}

/**
 * 提取指定部分的内容
 */
function extractSection(content: string, startMarker: string, endMarker: string): string | null {
  const lines = content.split(/\r?\n/)
  let startIndex = -1
  let endIndex = lines.length
  
  // 查找开始标记
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]?.trim() === startMarker) {
      startIndex = i
      break
    }
  }
  
  if (startIndex === -1) {
    return null
  }
  
  // 查找结束标记
  if (endMarker) {
    for (let i = startIndex + 1; i < lines.length; i++) {
      if (lines[i]?.trim() === endMarker) {
        endIndex = i
        break
      }
    }
  }
  
  // 提取内容
  const sectionLines = lines.slice(startIndex, endIndex)
  return sectionLines.join('\n')
}
