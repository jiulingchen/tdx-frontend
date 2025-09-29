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
    // 清理内容
    const cleanContent = content.trim().replace(/\s+/g, ' ')
    
    // 解析各个部分的数据
    const fundingSource = parseFundingSource(cleanContent)
    const projectInvestment = parseProjectInvestment(cleanContent)
    const equityInvestment = parseEquityInvestment(cleanContent)
    const equityTransfer = parseEquityTransfer(cleanContent)
    const mergerAcquisition = parseMergerAcquisition(cleanContent)
    const assetSale = parseAssetSale(cleanContent)
    const equityPledge = parseEquityPledge(cleanContent)
    const equityFreeze = parseEquityFreeze(cleanContent)
    const shareRepurchase = parseShareRepurchase(cleanContent)
    const majorGuarantee = parseMajorGuarantee(cleanContent)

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
  
  // 查找募集资金来源相关的内容
  const patterns = [
    /募集资金[^。]*?来源[^。]*?：([^。]+)/g,
    /资金来源[^。]*?：([^。]+)/g,
    /融资[^。]*?来源[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const sourceInfo = match[1]?.trim()
      if (sourceInfo) {
        items.push({
          id: `funding_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '募集资金来源',
          content: sourceInfo,
          sourceType: extractSourceType(sourceInfo),
          amount: extractAmount(sourceInfo),
          purpose: extractPurpose(sourceInfo)
        })
      }
    }
  })

  return items
}

/**
 * 解析项目投资
 */
function parseProjectInvestment(content: string): ProjectInvestmentItem[] {
  const items: ProjectInvestmentItem[] = []
  
  const patterns = [
    /项目投资[^。]*?：([^。]+)/g,
    /投资项目[^。]*?：([^。]+)/g,
    /投资[^。]*?项目[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const projectInfo = match[1]?.trim()
      if (projectInfo) {
        items.push({
          id: `project_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '项目投资',
          content: projectInfo,
          projectName: extractProjectName(projectInfo),
          investmentAmount: extractAmount(projectInfo),
          projectType: extractProjectType(projectInfo),
          progress: extractProgress(projectInfo)
        })
      }
    }
  })

  return items
}

/**
 * 解析股权投资
 */
function parseEquityInvestment(content: string): EquityInvestmentItem[] {
  const items: EquityInvestmentItem[] = []
  
  const patterns = [
    /股权投资[^。]*?：([^。]+)/g,
    /投资[^。]*?股权[^。]*?：([^。]+)/g,
    /参股[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const investmentInfo = match[1]?.trim()
      if (investmentInfo) {
        items.push({
          id: `equity_investment_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '股权投资',
          content: investmentInfo,
          targetCompany: extractTargetCompany(investmentInfo),
          investmentAmount: extractAmount(investmentInfo),
          shareRatio: extractShareRatio(investmentInfo),
          investmentType: extractInvestmentType(investmentInfo)
        })
      }
    }
  })

  return items
}

/**
 * 解析股权转让
 */
function parseEquityTransfer(content: string): EquityTransferItem[] {
  const items: EquityTransferItem[] = []
  
  const patterns = [
    /股权转让[^。]*?：([^。]+)/g,
    /转让[^。]*?股权[^。]*?：([^。]+)/g,
    /股权[^。]*?转让[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const transferInfo = match[1]?.trim()
      if (transferInfo) {
        items.push({
          id: `equity_transfer_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '股权转让',
          content: transferInfo,
          transferor: extractTransferor(transferInfo),
          transferee: extractTransferee(transferInfo),
          transferAmount: extractAmount(transferInfo),
          shareRatio: extractShareRatio(transferInfo),
          transferType: extractTransferType(transferInfo)
        })
      }
    }
  })

  return items
}

/**
 * 解析收购兼并
 */
function parseMergerAcquisition(content: string): MergerAcquisitionItem[] {
  const items: MergerAcquisitionItem[] = []
  
  const patterns = [
    /收购[^。]*?：([^。]+)/g,
    /兼并[^。]*?：([^。]+)/g,
    /并购[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const acquisitionInfo = match[1]?.trim()
      if (acquisitionInfo) {
        items.push({
          id: `merger_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '收购兼并',
          content: acquisitionInfo,
          targetCompany: extractTargetCompany(acquisitionInfo),
          transactionAmount: extractAmount(acquisitionInfo),
          acquisitionType: extractAcquisitionType(acquisitionInfo),
          completionDate: extractCompletionDate(acquisitionInfo)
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
  
  const patterns = [
    /资产出售[^。]*?：([^。]+)/g,
    /出售[^。]*?资产[^。]*?：([^。]+)/g,
    /资产[^。]*?处置[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const saleInfo = match[1]?.trim()
      if (saleInfo) {
        items.push({
          id: `asset_sale_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '资产出售',
          content: saleInfo,
          assetType: extractAssetType(saleInfo),
          saleAmount: extractAmount(saleInfo),
          buyer: extractBuyer(saleInfo),
          saleReason: extractSaleReason(saleInfo)
        })
      }
    }
  })

  return items
}

/**
 * 解析股权质押
 */
function parseEquityPledge(content: string): EquityPledgeItem[] {
  const items: EquityPledgeItem[] = []
  
  const patterns = [
    /股权质押[^。]*?：([^。]+)/g,
    /质押[^。]*?股权[^。]*?：([^。]+)/g,
    /股权[^。]*?质押[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const pledgeInfo = match[1]?.trim()
      if (pledgeInfo) {
        items.push({
          id: `pledge_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '股权质押',
          content: pledgeInfo,
          pledgor: extractPledgor(pledgeInfo),
          pledgee: extractPledgee(pledgeInfo),
          pledgeAmount: extractAmount(pledgeInfo),
          pledgeRatio: extractShareRatio(pledgeInfo),
          pledgeDate: extractPledgeDate(pledgeInfo),
          releaseDate: extractReleaseDate(pledgeInfo)
        })
      }
    }
  })

  return items
}

/**
 * 解析股权冻结
 */
function parseEquityFreeze(content: string): EquityFreezeItem[] {
  const items: EquityFreezeItem[] = []
  
  const patterns = [
    /股权冻结[^。]*?：([^。]+)/g,
    /冻结[^。]*?股权[^。]*?：([^。]+)/g,
    /股权[^。]*?冻结[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const freezeInfo = match[1]?.trim()
      if (freezeInfo) {
        items.push({
          id: `freeze_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '股权冻结',
          content: freezeInfo,
          frozenParty: extractFrozenParty(freezeInfo),
          freezeAmount: extractAmount(freezeInfo),
          freezeRatio: extractShareRatio(freezeInfo),
          freezeDate: extractFreezeDate(freezeInfo),
          releaseDate: extractReleaseDate(freezeInfo),
          freezeReason: extractFreezeReason(freezeInfo)
        })
      }
    }
  })

  return items
}

/**
 * 解析股份回购
 */
function parseShareRepurchase(content: string): ShareRepurchaseItem[] {
  const items: ShareRepurchaseItem[] = []
  
  const patterns = [
    /股份回购[^。]*?：([^。]+)/g,
    /回购[^。]*?股份[^。]*?：([^。]+)/g,
    /股份[^。]*?回购[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const repurchaseInfo = match[1]?.trim()
      if (repurchaseInfo) {
        items.push({
          id: `repurchase_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '股份回购',
          content: repurchaseInfo,
          repurchaseAmount: extractAmount(repurchaseInfo),
          repurchasePrice: extractRepurchasePrice(repurchaseInfo),
          repurchaseRatio: extractShareRatio(repurchaseInfo),
          repurchasePurpose: extractRepurchasePurpose(repurchaseInfo),
          completionDate: extractCompletionDate(repurchaseInfo)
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
  
  const patterns = [
    /重大担保[^。]*?：([^。]+)/g,
    /担保[^。]*?：([^。]+)/g,
    /保证[^。]*?：([^。]+)/g
  ]

  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const guaranteeInfo = match[1]?.trim()
      if (guaranteeInfo) {
        items.push({
          id: `guarantee_${items.length + 1}`,
          date: extractDate(content) || '--',
          title: '重大担保',
          content: guaranteeInfo,
          guarantor: extractGuarantor(guaranteeInfo),
          guaranteeAmount: extractAmount(guaranteeInfo),
          guaranteeType: extractGuaranteeType(guaranteeInfo),
          guaranteePeriod: extractGuaranteePeriod(guaranteeInfo),
          guaranteePurpose: extractGuaranteePurpose(guaranteeInfo)
        })
      }
    }
  })

  return items
}

// 辅助函数
function extractDate(content: string): string | null {
  const datePattern = /(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?)/g
  const match = datePattern.exec(content)
  return match ? match[1] : null
}

function extractAmount(content: string): string {
  const amountPattern = /(\d+(?:\.\d+)?[万亿]?元?)/g
  const match = amountPattern.exec(content)
  return match ? match[1] : '--'
}

function extractSourceType(content: string): string {
  if (content.includes('银行')) return '银行贷款'
  if (content.includes('债券')) return '债券发行'
  if (content.includes('股权')) return '股权融资'
  if (content.includes('增发')) return '增发股票'
  return '其他'
}

function extractPurpose(content: string): string {
  if (content.includes('项目')) return '项目投资'
  if (content.includes('运营')) return '运营资金'
  if (content.includes('偿还')) return '偿还债务'
  return '其他用途'
}

function extractProjectName(content: string): string {
  const namePattern = /([^，。]+项目)/g
  const match = namePattern.exec(content)
  return match ? match[1] : '--'
}

function extractProjectType(content: string): string {
  if (content.includes('基建')) return '基础设施'
  if (content.includes('研发')) return '研发项目'
  if (content.includes('生产')) return '生产项目'
  return '其他项目'
}

function extractProgress(content: string): string {
  if (content.includes('完成')) return '已完成'
  if (content.includes('进行')) return '进行中'
  if (content.includes('计划')) return '计划中'
  return '--'
}

function extractTargetCompany(content: string): string {
  const companyPattern = /([^，。]+公司)/g
  const match = companyPattern.exec(content)
  return match ? match[1] : '--'
}

function extractShareRatio(content: string): string {
  const ratioPattern = /(\d+(?:\.\d+)?%)/g
  const match = ratioPattern.exec(content)
  return match ? match[1] : '--'
}

function extractInvestmentType(content: string): string {
  if (content.includes('参股')) return '参股投资'
  if (content.includes('控股')) return '控股投资'
  if (content.includes('全资')) return '全资投资'
  return '股权投资'
}

function extractTransferor(content: string): string {
  const transferorPattern = /([^，。]+转让)/g
  const match = transferorPattern.exec(content)
  return match ? match[1] : '--'
}

function extractTransferee(content: string): string {
  const transfereePattern = /转让给([^，。]+)/g
  const match = transfereePattern.exec(content)
  return match ? match[1] : '--'
}

function extractTransferType(content: string): string {
  if (content.includes('协议')) return '协议转让'
  if (content.includes('拍卖')) return '拍卖转让'
  if (content.includes('司法')) return '司法转让'
  return '股权转让'
}

function extractAcquisitionType(content: string): string {
  if (content.includes('收购')) return '收购'
  if (content.includes('兼并')) return '兼并'
  if (content.includes('合并')) return '合并'
  return '收购兼并'
}

function extractCompletionDate(content: string): string {
  const datePattern = /(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?完成)/g
  const match = datePattern.exec(content)
  return match ? match[1] : '--'
}

function extractAssetType(content: string): string {
  if (content.includes('土地')) return '土地资产'
  if (content.includes('设备')) return '设备资产'
  if (content.includes('股权')) return '股权资产'
  return '其他资产'
}

function extractBuyer(content: string): string {
  const buyerPattern = /出售给([^，。]+)/g
  const match = buyerPattern.exec(content)
  return match ? match[1] : '--'
}

function extractSaleReason(content: string): string {
  if (content.includes('优化')) return '优化资产结构'
  if (content.includes('资金')) return '回笼资金'
  if (content.includes('剥离')) return '资产剥离'
  return '其他原因'
}

function extractPledgor(content: string): string {
  const pledgorPattern = /([^，。]+质押)/g
  const match = pledgorPattern.exec(content)
  return match ? match[1] : '--'
}

function extractPledgee(content: string): string {
  const pledgeePattern = /质押给([^，。]+)/g
  const match = pledgeePattern.exec(content)
  return match ? match[1] : '--'
}

function extractPledgeDate(content: string): string {
  const datePattern = /(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?质押)/g
  const match = datePattern.exec(content)
  return match ? match[1] : '--'
}

function extractReleaseDate(content: string): string {
  const datePattern = /(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?解除)/g
  const match = datePattern.exec(content)
  return match ? match[1] : '--'
}

function extractFrozenParty(content: string): string {
  const frozenPattern = /([^，。]+冻结)/g
  const match = frozenPattern.exec(content)
  return match ? match[1] : '--'
}

function extractFreezeDate(content: string): string {
  const datePattern = /(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?冻结)/g
  const match = datePattern.exec(content)
  return match ? match[1] : '--'
}

function extractFreezeReason(content: string): string {
  if (content.includes('诉讼')) return '诉讼冻结'
  if (content.includes('执行')) return '执行冻结'
  if (content.includes('保全')) return '保全冻结'
  return '其他原因'
}

function extractRepurchasePrice(content: string): string {
  const pricePattern = /(\d+(?:\.\d+)?元\/股)/g
  const match = pricePattern.exec(content)
  return match ? match[1] : '--'
}

function extractRepurchasePurpose(content: string): string {
  if (content.includes('激励')) return '员工激励'
  if (content.includes('注销')) return '注销股份'
  if (content.includes('稳定')) return '稳定股价'
  return '其他目的'
}

function extractGuarantor(content: string): string {
  const guarantorPattern = /([^，。]+担保)/g
  const match = guarantorPattern.exec(content)
  return match ? match[1] : '--'
}

function extractGuaranteeType(content: string): string {
  if (content.includes('连带')) return '连带责任担保'
  if (content.includes('一般')) return '一般担保'
  if (content.includes('抵押')) return '抵押担保'
  return '担保'
}

function extractGuaranteePeriod(content: string): string {
  const periodPattern = /(\d+年)/g
  const match = periodPattern.exec(content)
  return match ? match[1] : '--'
}

function extractGuaranteePurpose(content: string): string {
  if (content.includes('贷款')) return '贷款担保'
  if (content.includes('债券')) return '债券担保'
  if (content.includes('融资')) return '融资担保'
  return '其他担保'
}
