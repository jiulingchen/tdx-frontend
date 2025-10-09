/**
 * 资本运作数据解析器
 */

import type { 
  CapitalOperationsData,
  FundingSourceItem,
  ProjectInvestmentItem,
  EquityInvestmentItem,
  EquityTransferItem,
  MergerAcquisitionItem,
  AssetSaleItem,
  EquityPledgeItem,
  EquityFreezeItem,
  ShareRepurchaseItem,
  MajorGuaranteeItem
} from '../types/capitalOperationsTypes'

/**
 * 解析资本运作内容数据
 * @param content 原始内容
 * @returns 解析后的资本运作数据
 */
export function parseCapitalOperationsContent(content: string): CapitalOperationsData | null {
  if (!content || typeof content !== 'string') {
    return null
  }

  try {
    // 解析各个部分的数据
    const fundingSource = parseFundingSource(content)
    const projectInvestment = parseProjectInvestment(content)
    const equityInvestment = parseEquityInvestment(content)
    const equityTransfer = parseEquityTransfer(content)
    const mergerAcquisition = parseMergerAcquisition(content)
    const assetSale = parseAssetSale(content)
    const equityPledge = parseEquityPledge(content)
    const equityFreeze = parseEquityFreeze(content)
    const shareRepurchase = parseShareRepurchase(content)
    const majorGuarantee = parseMajorGuarantee(content)

    return {
      fundingSource,
      projectInvestment,
      equityInvestment,
      equityTransfer,
      mergerAcquisition,
      assetSale,
      equityPledge,
      equityFreeze,
      shareRepurchase,
      majorGuarantee,
      updateDate: new Date().toISOString().split('T')[0] || '--'
    }
  } catch (error) {
    console.error('解析资本运作内容失败:', error)
    return null
  }
}

/**
 * 解析募集资金来源
 */
function parseFundingSource(content: string): FundingSourceItem[] {
  const items: FundingSourceItem[] = []
  
  // 查找【1.募集资金来源】部分
  const fundingSection = extractSection(content, '【1.募集资金来源】', '【2.项目投资】')
  if (!fundingSection) {
    return items
  }

  // 解析表格数据
  const tableRows = parseTableRows(fundingSection)
  
  tableRows.forEach((row, index) => {
    // 根据样例数据，表格列顺序为：公告日期、资金来源类别、发行起始日、发行价、实际募集资金净额
    if (row.length >= 3) {
      const announcementDate = row[0] || '--'
      const sourceType = row[1] || '--'
      const issueStartDate = row[2] || '--'
      const issuePrice = row[3] || '--'
      const netAmount = row[4] || '--'
      
      
        items.push({
        id: `funding_${index + 1}`,
        date: announcementDate,
          title: '募集资金来源',
        content: `${sourceType}，发行起始日${issueStartDate}，发行价${issuePrice}元，实际募集资金净额${netAmount}`,
        sourceType: sourceType,
        issueStartDate: issueStartDate,
        issuePrice: issuePrice,
        amount: netAmount
      })
    }
  })

  return items
}

/**
 * 解析项目投资
 */
function parseProjectInvestment(content: string): ProjectInvestmentItem[] {
  const items: ProjectInvestmentItem[] = []
  
  // 查找【2.项目投资】部分
  const projectSection = extractSection(content, '【2.项目投资】', '【3.股权投资】')
  if (!projectSection) {
    // 尝试不同的结束标记
    const projectSection2 = extractSection(content, '【2.项目投资】', '【4.股权转让】')
    const projectSection3 = extractSection(content, '【2.项目投资】', '【5.收购兼并】')
    const projectSection4 = extractSection(content, '【2.项目投资】', '【6.资产出售】')
    
    // 使用第一个找到的部分
    const finalSection = projectSection2 || projectSection3 || projectSection4
    if (!finalSection) {
      return items
    }
    const tableRows = parseTableRows(finalSection)
    
    tableRows.forEach((row, index) => {
      if (row.length >= 5) {
        const projectName = (row[0] || '').trim()
        const announcementDate = (row[1] || '').trim()
        const investmentAmount = (row[2] || '').trim()
        const constructionPeriod = (row[3] || '').trim()
        const averageProfitRate = (row[4] || '').trim()
        
        const displayProjectName = projectName || '--'
        const displayDate = announcementDate || '--'
        const displayAmount = investmentAmount || '--'
        const displayPeriod = constructionPeriod || '--'
        const displayProfitRate = averageProfitRate || '--'
        
        items.push({
          id: `project_${index + 1}`,
          date: displayDate,
          title: '项目投资',
          content: `${displayProjectName}，计划投入资金${displayAmount}，建设期${displayPeriod}，平均投资利润率${displayProfitRate}`,
          projectName: displayProjectName,
          investmentAmount: displayAmount,
          constructionPeriod: displayPeriod,
          averageProfitRate: displayProfitRate
        })
      }
    })
    
    return items
  }

  // 解析表格数据
  const tableRows = parseTableRows(projectSection)
  
  // 如果仍然没有数据，尝试直接搜索项目投资内容
  if (tableRows.length === 0) {
    const projectIndex = content.indexOf('【2.项目投资】')
    if (projectIndex !== -1) {
      const nextSectionIndex = content.indexOf('【3.股权投资】', projectIndex)
      if (nextSectionIndex !== -1) {
        const projectContent = content.substring(projectIndex, nextSectionIndex)
        const directTableRows = parseTableRows(projectContent)
        
        directTableRows.forEach((row, index) => {
          if (row.length >= 5) {
            const projectName = (row[0] || '').trim()
            const announcementDate = (row[1] || '').trim()
            const investmentAmount = (row[2] || '').trim()
            const constructionPeriod = (row[3] || '').trim()
            const averageProfitRate = (row[4] || '').trim()
            
            const displayProjectName = projectName || '--'
            const displayDate = announcementDate || '--'
            const displayAmount = investmentAmount || '--'
            const displayPeriod = constructionPeriod || '--'
            const displayProfitRate = averageProfitRate || '--'
            
            items.push({
              id: `project_${index + 1}`,
              date: displayDate,
              title: '项目投资',
              content: `${displayProjectName}，计划投入资金${displayAmount}，建设期${displayPeriod}，平均投资利润率${displayProfitRate}`,
              projectName: displayProjectName,
              investmentAmount: displayAmount,
              constructionPeriod: displayPeriod,
              averageProfitRate: displayProfitRate
            })
          }
        })
      }
    }
  }
  
  tableRows.forEach((row, index) => {
    if (row.length >= 5) { // 确保有足够的列
      const projectName = (row[0] || '').trim()
      const announcementDate = (row[1] || '').trim()
      const investmentAmount = (row[2] || '').trim()
      const constructionPeriod = (row[3] || '').trim()
      const averageProfitRate = (row[4] || '').trim()
      
      // 处理空值显示
      const displayProjectName = projectName || '--'
      const displayDate = announcementDate || '--'
      const displayAmount = investmentAmount || '--'
      const displayPeriod = constructionPeriod || '--'
      const displayProfitRate = averageProfitRate || '--'
      
      items.push({
        id: `project_${index + 1}`,
        date: displayDate,
        title: '项目投资',
        content: `${displayProjectName}，计划投入资金${displayAmount}，建设期${displayPeriod}，平均投资利润率${displayProfitRate}`,
        projectName: displayProjectName,
        investmentAmount: displayAmount,
        constructionPeriod: displayPeriod,
        averageProfitRate: displayProfitRate
      })
    }
  })
  
  return items
}

/**
 * 解析股权投资
 */
function parseEquityInvestment(content: string): EquityInvestmentItem[] {
  const items: EquityInvestmentItem[] = []
  
  const equitySection = extractSection(content, '【3.股权投资】', '【4.股权转让】')
  if (!equitySection) {
    return items
  }

  // 提取截止日期
  const endDateMatch = equitySection.match(/【截止日期】(\d{4}-\d{2}-\d{2})/)
  const endDate = endDateMatch ? endDateMatch[1] : null
  
  // 解析表格数据
  const tableRows = parseTableRows(equitySection)
  
  tableRows.forEach((row, index) => {
    if (row.length >= 6) { // 确保有足够的列（6列数据，没有截止日期列）
      const targetCompanyName = (row[0] || '').trim()
      const initialInvestmentAmount = (row[1] || '').trim()
      const initialShareCount = (row[2] || '').trim()
      const endBookValue = (row[3] || '').trim()
      const endShareCount = (row[4] || '').trim()
      const reportPeriodProfitLoss = (row[5] || '').trim()
      
      const displayEndDate = endDate || '--'
      const displayTargetCompanyName = targetCompanyName || '--'
      const displayInitialInvestmentAmount = initialInvestmentAmount || '--'
      const displayInitialShareCount = initialShareCount || '--'
      const displayEndBookValue = endBookValue || '--'
      const displayEndShareCount = endShareCount || '--'
      const displayReportPeriodProfitLoss = reportPeriodProfitLoss || '--'
      
        items.push({
        id: `equity_investment_${index + 1}`,
        date: displayEndDate,
          title: '股权投资',
        content: `${displayTargetCompanyName}，初始投资${displayInitialInvestmentAmount}，期末账面价值${displayEndBookValue}，报告期损益${displayReportPeriodProfitLoss}`,
        endDate: displayEndDate,
        targetCompanyName: displayTargetCompanyName,
        initialInvestmentAmount: displayInitialInvestmentAmount,
        initialShareCount: displayInitialShareCount,
        endBookValue: displayEndBookValue,
        endShareCount: displayEndShareCount,
        reportPeriodProfitLoss: displayReportPeriodProfitLoss
      })
    }
  })
  
  return items
}

/**
 * 解析股权转让
 */
function parseEquityTransfer(content: string): EquityTransferItem[] {
  const items: EquityTransferItem[] = []
  
  const transferSection = extractSection(content, '【4.股权转让】', '【5.收购兼并】')
  if (!transferSection) {
    return items
  }

  // 解析特殊格式的股权转让数据
  // 每个股权转让项目用表格分隔符分割
  const sections = transferSection.split('┌───────┬────────────────────┬────────┬─────────────────────┐')
  
  sections.forEach((section, index) => {
    if (section.trim() && index > 0) { // 跳过第一个空部分
      
      let announcementDate = '--'
      let transactionProgress = '--'
      let transferor = '--'
      let transferee = '--'
      let transactionTarget = '--'
      let transactionAmount = '--'
      let transactionShares = '--'
      let transactionOverview = ''
      let isInOverview = false
      
      const lines = section.split('\n')
      for (const line of lines) {
        const trimmedLine = line.trim()
        
        // 解析公告日期
        if (trimmedLine.includes('公告日期')) {
          const dateMatch = trimmedLine.match(/(\d{4}-\d{2}-\d{2})/)
          if (dateMatch) {
            announcementDate = dateMatch[1] || '--'
          }
        }
        
        // 解析交易进度
        if (trimmedLine.includes('交易进度')) {
          const progressMatch = trimmedLine.match(/交易进度.*?｜\s*([^｜]+)/)
          if (progressMatch) {
            transactionProgress = (progressMatch[1] || '').trim()
          }
        }
        
        // 解析出让方
        if (trimmedLine.includes('出让方')) {
          const transferorMatch = trimmedLine.match(/出让方.*?｜\s*([^｜]+)/)
          if (transferorMatch) {
            transferor = (transferorMatch[1] || '').trim()
          }
        }
        
        // 解析受让方
        if (trimmedLine.includes('受让方')) {
          const transfereeMatch = trimmedLine.match(/受让方.*?｜\s*([^｜]+)/)
          if (transfereeMatch) {
            transferee = (transfereeMatch[1] || '').trim()
          }
        }
        
        // 解析交易标的
        if (trimmedLine.includes('交易标的')) {
          const targetMatch = trimmedLine.match(/交易标的.*?｜\s*([^｜]+)/)
          if (targetMatch) {
            transactionTarget = (targetMatch[1] || '').trim()
          }
        }
        
        // 解析交易金额
        if (trimmedLine.includes('交易金额')) {
          const amountMatch = trimmedLine.match(/交易金额.*?｜\s*([^｜]+)/)
          if (amountMatch) {
            transactionAmount = amountMatch[1] || '--'.trim()
          }
        }
        
        // 解析交易股数
        if (trimmedLine.includes('交易股数')) {
          const sharesMatch = trimmedLine.match(/交易股数.*?｜\s*([^｜]+)/)
          if (sharesMatch) {
            transactionShares = (sharesMatch[1] || '').trim()
          }
        }
        
        // 解析交易概述
        if (trimmedLine.includes('交易概述')) {
          isInOverview = true
          // 提取交易概述的第一行内容
          const overviewMatch = trimmedLine.match(/交易概述.*?｜\s*([^｜]+)/)
          if (overviewMatch) {
            transactionOverview = (overviewMatch[1] || '').trim()
          } else {
            // 如果正则匹配失败，尝试更简单的方式
            const parts = trimmedLine.split('｜')
            if (parts.length >= 2) {
              transactionOverview = (parts[1] || '').trim()
            }
          }
          continue
        }
        
        // 如果正在解析交易概述，继续收集内容
        if (isInOverview && trimmedLine && !trimmedLine.includes('└') && !trimmedLine.includes('├')) {
          // 清理行内容，移除表格边框字符
          const cleanLine = trimmedLine.replace(/^[｜\s]*/, '').replace(/[｜\s]*$/, '').trim()
          if (cleanLine) {
            transactionOverview += cleanLine + '\n'
          }
        }
        
        // 如果遇到表格结束符，停止收集交易概述
        if (trimmedLine.includes('└')) {
          isInOverview = false
        }
      }
      
      // 清理和格式化交易概述内容
      transactionOverview = formatTransactionOverview(transactionOverview.trim())
      
      
      if (announcementDate !== '--' || transactionProgress !== '--') {
        items.push({
          id: `equity_transfer_${index}`,
          date: announcementDate,
          title: '股权转让',
          content: transactionOverview || '暂无详细说明',
          announcementDate: announcementDate,
          transactionProgress: transactionProgress,
          transferor: transferor,
          transferee: transferee,
          transactionTarget: transactionTarget,
          transactionAmount: transactionAmount,
          transactionShares: transactionShares,
          transactionOverview: transactionOverview || '暂无详细说明'
        })
      }
    }
  })

  return items
}

/**
 * 格式化交易概述内容
 * @param text 原始文本
 * @returns 格式化后的文本
 */
function formatTransactionOverview(text: string): string {
  if (!text) return ''
  
  // 1. 移除多余的换行符和空格，合并为连续文本
  let formatted = text.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim()
  
  // 2. 在句号、问号、感叹号后添加换行，形成自然段落
  formatted = formatted.replace(/[。！？]\s*/g, '$&\n')
  
  // 3. 清理多余的换行符和空格
  formatted = formatted.replace(/\n\s*\n/g, '\n').trim()
  
  // 4. 确保每行开头没有多余空格
  formatted = formatted.split('\n').map(line => line.trim()).join('\n')
  
  return formatted
}

/**
 * 解析收购兼并
 */
function parseMergerAcquisition(content: string): MergerAcquisitionItem[] {
  const items: MergerAcquisitionItem[] = []
  
  const mergerSection = extractSection(content, '【5.收购兼并】', '【6.资产出售】')
  if (!mergerSection) {
    return items
  }

  // 解析特殊格式的收购兼并数据
  // 每个收购兼并项目用表格分隔符分割
  const sections = mergerSection.split('┌───────┬────────────────────┬────────┬─────────────────────┐')
  
  sections.forEach((section, index) => {
    if (section.trim() && index > 0) { // 跳过第一个空部分
      
      const lines = section.split('\n')
      let announcementDate = '--'
      let transactionAmount = '--'
      let transactionOverview = ''
      let isInOverview = false
      
      for (const line of lines) {
        const trimmedLine = line.trim()
        
        // 解析公告日期
        if (trimmedLine.includes('公告日期')) {
          const dateMatch = trimmedLine.match(/(\d{4}-\d{2}-\d{2})/)
          if (dateMatch) {
            announcementDate = dateMatch[1] || '--'
          }
        }
        
        // 解析交易金额
        if (trimmedLine.includes('交易金额')) {
          const amountMatch = trimmedLine.match(/(\d+(?:\.\d+)?[万亿]?元)/)
          if (amountMatch) {
            transactionAmount = amountMatch[1] || '--'
          }
        }
        
        // 如果当前行包含金额信息，也尝试提取
        if (trimmedLine.includes('亿') && !transactionAmount.includes('亿')) {
          const amountMatch = trimmedLine.match(/(\d+(?:\.\d+)?亿)/)
          if (amountMatch) {
            transactionAmount = amountMatch[1] || '--' + '元'
          }
        }
        
        // 解析交易概述
        if (trimmedLine.includes('交易概述')) {
          isInOverview = true
          // 提取交易概述的第一行内容
          const overviewMatch = trimmedLine.match(/交易概述.*?｜\s*([^｜]+)/)
          if (overviewMatch) {
            transactionOverview = (overviewMatch[1] || '').trim()
          } else {
            // 如果正则匹配失败，尝试更简单的方式
            const parts = trimmedLine.split('｜')
            if (parts.length >= 2) {
              transactionOverview = (parts[1] || '').trim()
            }
          }
          continue
        }
        
        // 如果正在解析交易概述，继续收集内容
        if (isInOverview && trimmedLine && !trimmedLine.includes('└') && !trimmedLine.includes('├')) {
          // 清理行内容，移除表格边框字符
          const cleanLine = trimmedLine.replace(/^[｜\s]*/, '').replace(/[｜\s]*$/, '').trim()
          if (cleanLine) {
            transactionOverview += cleanLine + '\n'
          }
        }
        
        // 如果遇到表格结束符，停止收集交易概述
        if (trimmedLine.includes('└')) {
          isInOverview = false
        }
      }
      
      // 清理和格式化交易概述内容
      transactionOverview = formatTransactionOverview(transactionOverview.trim())
      
      
      if (announcementDate !== '--' || transactionAmount !== '--') {
        items.push({
          id: `merger_${index}`,
          date: announcementDate,
          title: '收购兼并',
          content: transactionOverview || '暂无详细说明',
          announcementDate: announcementDate,
          transactionAmount: transactionAmount,
          transactionOverview: transactionOverview || '暂无详细说明'
        })
      }
    }
  })

  return items
}

/**
 * 解析资产出售
 */
function parseAssetSale(content: string): AssetSaleItem[] {
  const items: AssetSaleItem[] = []
  
  // 查找【6.资产出售】部分
  const saleSection = extractSection(content, '【6.资产出售】', '【7.股权质押】')
  if (!saleSection || saleSection.includes('暂无数据')) {
    return items
  }

  // 如果有数据，解析表格
  const tableRows = parseTableRows(saleSection)
  
  tableRows.forEach((row, index) => {
    if (row.length >= 3) {
        items.push({
        id: `asset_sale_${index + 1}`,
        date: row[0] || '--',
          title: '资产出售',
        content: row.join(' - '),
        assetType: row[1] || '--',
        saleAmount: row[2] || '--',
        buyer: row[3] || '--',
        saleReason: row[4] || '--'
      })
    }
  })

  return items
}

/**
 * 解析股权质押
 */
function parseEquityPledge(content: string): EquityPledgeItem[] {
  const items: EquityPledgeItem[] = []
  
  // 查找【7.股权质押】部分
  const pledgeSection = extractSection(content, '【7.股权质押】', '【8.股权冻结】')
  if (!pledgeSection || pledgeSection.includes('暂无数据')) {
    return items
  }

  // 如果有数据，解析表格
  const tableRows = parseTableRows(pledgeSection)
  
  tableRows.forEach((row, index) => {
    if (row.length >= 3) {
        items.push({
        id: `pledge_${index + 1}`,
        date: row[0] || '--',
          title: '股权质押',
        content: row.join(' - '),
        pledgor: row[1] || '--',
        pledgee: row[2] || '--',
        pledgeAmount: row[3] || '--',
        pledgeRatio: row[4] || '--',
        pledgeDate: row[0] || '--',
        releaseDate: '--'
      })
    }
  })

  return items
}

/**
 * 解析股权冻结
 */
function parseEquityFreeze(content: string): EquityFreezeItem[] {
  const items: EquityFreezeItem[] = []
  
  // 查找【8.股权冻结】部分
  const freezeSection = extractSection(content, '【8.股权冻结】', '【9.股份回购】')
  if (!freezeSection || freezeSection.includes('暂无数据')) {
    return items
  }

  // 如果有数据，解析表格
  const tableRows = parseTableRows(freezeSection)
  
  tableRows.forEach((row, index) => {
    if (row.length >= 3) {
        items.push({
        id: `freeze_${index + 1}`,
        date: row[0] || '--',
          title: '股权冻结',
        content: row.join(' - '),
        frozenParty: row[1] || '--',
        freezeAmount: row[2] || '--',
        freezeRatio: row[3] || '--',
        freezeDate: row[0] || '--',
        releaseDate: '--',
        freezeReason: row[4] || '--'
      })
    }
  })

  return items
}

/**
 * 解析股份回购
 */
function parseShareRepurchase(content: string): ShareRepurchaseItem[] {
  const items: ShareRepurchaseItem[] = []
  
  const repurchaseSection = extractSection(content, '【9.股份回购】', '【10.重大担保】')
  if (!repurchaseSection) {
    return items
  }

  // 解析特殊格式的股份回购数据
  // 每个股份回购项目用表格分隔符分割
  const sections = repurchaseSection.split('┌──────────┬──────────────────┬──────────┬──────────────────┐')
  
  sections.forEach((section, index) => {
    if (section.trim() && index > 0) { // 跳过第一个空部分
      
      let announcementDate = '--'
      let transactionProgress = '--'
      let maxRepurchaseShares = '--'
      let minRepurchaseShares = '--'
      let maxRepurchaseAmount = '--'
      let minRepurchaseAmount = '--'
      let maxRepurchasePrice = '--'
      let minRepurchasePrice = '--'
      let deadlineDate = '--'
      let actualRepurchaseShares = '--'
      let actualRepurchaseAmount = '--'
      let actualMinPrice = '--'
      let actualMaxPrice = '--'
      
      const lines = section.split('\n')
      for (const line of lines) {
        const trimmedLine = line.trim()
        
        // 解析公告日期
        if (trimmedLine.includes('公告日期')) {
          const dateMatch = trimmedLine.match(/(\d{4}-\d{2}-\d{2})/)
          if (dateMatch) {
            announcementDate = dateMatch[1] || '--'
          }
        }
        
        // 解析交易进度
        if (trimmedLine.includes('交易进度')) {
          const progressMatch = trimmedLine.match(/交易进度.*?｜\s*([^｜]+)/)
          if (progressMatch) {
            transactionProgress = (progressMatch[1] || '').trim()
          }
        }
        
        // 解析回购数量上限
        if (trimmedLine.includes('回购数量上限')) {
          const maxSharesMatch = trimmedLine.match(/回购数量上限.*?｜\s*([^｜]+)/)
          if (maxSharesMatch) {
            maxRepurchaseShares = (maxSharesMatch[1] || '').trim()
          }
        }
        
        // 解析回购数量下限
        if (trimmedLine.includes('回购数量下限')) {
          const minSharesMatch = trimmedLine.match(/回购数量下限.*?｜\s*([^｜]+)/)
          if (minSharesMatch) {
            minRepurchaseShares = (minSharesMatch[1] || '').trim()
          }
        }
        
        // 解析回购金额上限
        if (trimmedLine.includes('回购金额上限')) {
          const maxAmountMatch = trimmedLine.match(/回购金额上限.*?｜\s*([^｜]+)/)
          if (maxAmountMatch) {
            maxRepurchaseAmount = (maxAmountMatch[1] || '').trim()
          }
        }
        
        // 解析回购金额下限
        if (trimmedLine.includes('回购金额下限')) {
          const minAmountMatch = trimmedLine.match(/回购金额下限.*?｜\s*([^｜]+)/)
          if (minAmountMatch) {
            minRepurchaseAmount = (minAmountMatch[1] || '').trim()
          }
        }
        
        // 解析回购价格上限
        if (trimmedLine.includes('回购价格上限')) {
          const maxPriceMatch = trimmedLine.match(/回购价格上限.*?｜\s*([^｜]+)/)
          if (maxPriceMatch) {
            maxRepurchasePrice = (maxPriceMatch[1] || '').trim()
          }
        }
        
        // 解析回购价格下限
        if (trimmedLine.includes('回购价格下限')) {
          const minPriceMatch = trimmedLine.match(/回购价格下限.*?｜\s*([^｜]+)/)
          if (minPriceMatch) {
            minRepurchasePrice = (minPriceMatch[1] || '').trim()
          }
        }
        
        // 解析截止日期
        if (trimmedLine.includes('截止日期')) {
          const deadlineMatch = trimmedLine.match(/截止日期.*?｜\s*([^｜]+)/)
          if (deadlineMatch) {
            deadlineDate = (deadlineMatch[1] || '').trim()
          }
        }
        
        // 解析已回购股数
        if (trimmedLine.includes('已回购股数')) {
          const actualSharesMatch = trimmedLine.match(/已回购股数.*?｜\s*([^｜]+)/)
          if (actualSharesMatch) {
            actualRepurchaseShares = (actualSharesMatch[1] || '').trim()
          }
        }
        
        // 解析已回购金额
        if (trimmedLine.includes('已回购金额')) {
          const actualAmountMatch = trimmedLine.match(/已回购金额.*?｜\s*([^｜]+)/)
          if (actualAmountMatch) {
            actualRepurchaseAmount = (actualAmountMatch[1] || '').trim()
          }
        }
        
        // 解析回购价格最低
        if (trimmedLine.includes('回购价格最低')) {
          const actualMinPriceMatch = trimmedLine.match(/回购价格最低.*?｜\s*([^｜]+)/)
          if (actualMinPriceMatch) {
            actualMinPrice = (actualMinPriceMatch[1] || '').trim()
          }
        }
        
        // 解析回购价格最高
        if (trimmedLine.includes('回购价格最高')) {
          const actualMaxPriceMatch = trimmedLine.match(/回购价格最高.*?｜\s*([^｜]+)/)
          if (actualMaxPriceMatch) {
            actualMaxPrice = (actualMaxPriceMatch[1] || '').trim()
          }
        }
      }
    
      
      if (announcementDate !== '--' || transactionProgress !== '--') {
        items.push({
          id: `share_repurchase_${index}`,
          date: announcementDate,
          title: '股份回购',
          content: `回购进度: ${transactionProgress}`,
          announcementDate: announcementDate,
          transactionProgress: transactionProgress,
          maxRepurchaseShares: maxRepurchaseShares,
          minRepurchaseShares: minRepurchaseShares,
          maxRepurchaseAmount: maxRepurchaseAmount,
          minRepurchaseAmount: minRepurchaseAmount,
          maxRepurchasePrice: maxRepurchasePrice,
          minRepurchasePrice: minRepurchasePrice,
          deadlineDate: deadlineDate,
          actualRepurchaseShares: actualRepurchaseShares,
          actualRepurchaseAmount: actualRepurchaseAmount,
          actualMinPrice: actualMinPrice,
          actualMaxPrice: actualMaxPrice
        })
      }
    }
  })

  return items
}

/**
 * 解析重大担保
 */
function parseMajorGuarantee(content: string): MajorGuaranteeItem[] {
  const items: MajorGuaranteeItem[] = []
  
  // 查找【10.重大担保】部分
  const guaranteeSection = extractSection(content, '【10.重大担保】', '')
  if (!guaranteeSection || guaranteeSection.includes('暂无数据')) {
    return items
  }

  // 如果有数据，解析表格
  const tableRows = parseTableRows(guaranteeSection)
  
  tableRows.forEach((row, index) => {
    if (row.length >= 3) {
        items.push({
        id: `guarantee_${index + 1}`,
        date: row[0] || '--',
          title: '重大担保',
        content: row.join(' - '),
        guarantor: row[1] || '--',
        guaranteeAmount: row[2] || '--',
        guaranteeType: row[3] || '--',
        guaranteePeriod: row[4] || '--',
        guaranteePurpose: row[5] || '--'
      })
    }
  })

  return items
}

// 辅助函数
/**
 * 提取指定部分的内容
 */
function extractSection(content: string, startMarker: string, endMarker: string): string | null {
  // 先清理换行符
  const cleanContent = content.replace(/\r\n/g, '\n')
  
  // 查找独立的标记行（不是包含在介绍中的）
  const lines = cleanContent.split('\n')
  let startIndex = -1
  let endIndex = -1
  
  // 查找开始标记
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]?.trim() === startMarker) {
      // 计算到该行的位置
      let currentPos = 0
      for (let j = 0; j < i; j++) {
        currentPos += (lines[j]?.length || 0) + 1 // +1 for newline
      }
      startIndex = currentPos
      break
    }
  }
  
  if (startIndex === -1) {
    return null
  }
  
  // 查找结束标记
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]?.trim() === endMarker) {
      // 计算到该行的位置
      let currentPos = 0
      for (let j = 0; j < i; j++) {
        currentPos += (lines[j]?.length || 0) + 1 // +1 for newline
      }
      endIndex = currentPos
      break
    }
  }
  
  if (endIndex === -1) {
    return cleanContent.substring(startIndex) || ''
  }
  
  const result = cleanContent.substring(startIndex, endIndex) || ''
  return result
}

/**
 * 解析表格行数据
 */
function parseTableRows(section: string): string[][] {
  const rows: string[][] = []
  const lines = section.split('\n')
  let isHeaderFound = false
  
  for (const line of lines) {
    // 跳过分隔线和空行
    if (line.includes('┌') || line.includes('├') || line.includes('└') || 
        !line.includes('｜') || line.trim() === '') {
      continue
    }
    
    // 检查是否是表头行
    if (!isHeaderFound && (line.includes('公告日期') || line.includes('资金来源类别') || 
        line.includes('项目名称') || line.includes('计划投入资金') || 
        line.includes('建设期') || line.includes('平均投资利润率') ||
        line.includes('所持对象名称') || line.includes('初始投资金额') || 
        line.includes('期初股份数') || line.includes('期末账面价值') || 
        line.includes('期末持股数') || line.includes('报告期投资损益'))) {
      isHeaderFound = true
      continue // 跳过表头
    }
    
    // 解析数据行
    const cells = line.split('｜')
      .map(cell => cell.trim())
      .filter(cell => cell && cell !== '')
    
    // 确保有足够的数据列且不是表头
    if (cells.length >= 2 && 
        !cells.some(cell => cell.includes('日期') || cell.includes('类别') || 
                           cell.includes('项目名称') || cell.includes('计划投入资金') || 
                           cell.includes('建设期') || cell.includes('平均投资利润率') ||
                           cell.includes('所持对象名称') || cell.includes('初始投资金额') || 
                           cell.includes('期初股份数') || cell.includes('期末账面价值') || 
                           cell.includes('期末持股数') || cell.includes('报告期投资损益'))) {
      rows.push(cells)
    }
  }
  
  return rows
}