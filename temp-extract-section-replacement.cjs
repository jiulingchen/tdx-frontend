const fs = require('fs')

// 读取原始文件
const content = fs.readFileSync('src/utils/companyProfileParser.ts', 'utf8')

// 新的extractSection函数
const newExtractSection = `export function extractSection(content: string, startPattern: string, endPattern: string): string {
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
}`

// 替换函数
const oldFunction = /export function extractSection\(content: string, startPattern: string, endPattern: string\): string \{\s*const re = new RegExp\(\`\$\{startPattern\}\\r\?\\n\(\[\\n\\r\\s\\S\]\*?\)\(\?=\$\{endPattern\}\)\`, 'm'\)\s*const m = content\.match\(re\)\s*return m \? m\[1\]\.trim\(\) : ''\s*\}/
const newContent = content.replace(oldFunction, newExtractSection)

// 写入新文件
fs.writeFileSync('src/utils/companyProfileParser.ts', newContent)

console.log('extractSection函数已修复')
