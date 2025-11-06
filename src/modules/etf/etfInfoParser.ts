/**
 * ETF信息解析工具
 */

// 定义ETF概况数据结构
export interface EtfOverview {
  // 使用索引签名允许动态属性
  [key: string]: string | undefined;
  
  // 基本信息
  fundName?: string;          // 基金名称
  fundShortName?: string;     // 基金简称
  fundCode?: string;          // 基金代码
  fundType?: string;          // 基金类型
  classificationMode?: string; // 分级模式
  investmentType?: string;     // 投资类型
  fundLevel?: string;         // 基金级别
  fundSize?: string;          // 基金规模
  listingDate?: string;       // 上市日期
  issueDate?: string;         // 成立日期
  maturityDate?: string;      // 到期日期
  fundCustodian?: string;     // 托管人
  
  // 管理人资料
  fundManager?: string;       // 管理人
  legalRepresentative?: string; // 法人代表
  registeredCapital?: string;  // 注册资本(万元)
  contactPhone?: string;       // 联系电话
  fax?: string;                // 传真
  website?: string;            // 公司网址
  registeredAddress?: string;  // 注册地址
  
  // 投资概要
  investmentObjective?: string; // 投资目标
  investmentScope?: string;     // 投资范围
  assetAllocation?: string;     // 资产配置
  
  // 基金简介
  fundIntroduction?: string;    // 基金简介
}

// 定义基金管理人信息数据结构
export interface FundManagerInfo {
  // 基金管理人信息（示例字段，根据实际数据结构调整）
  [key: string]: string;
}

// 定义跟踪指数信息数据结构
export interface IndexInfo {
  // 跟踪指数信息（示例字段，根据实际数据结构调整）
  [key: string]: string;
}

// 定义申购赎回信息数据结构
export interface SubscriptionRedemptionInfo {
  // 使用索引签名允许动态属性
  [key: string]: string | undefined;
  
  // 基金信息
  fundName?: string;            // 基金名称
  
  // 认购信息
  subscriptionStartDate?: string;  // 认购起始日
  subscriptionEndDate?: string;    // 认购截止日
  subscriptionFee?: string;        // 认购费率
  
  // 申购信息
  minPurchase?: string;        // 最小申购单位(份)
  purchaseUnit?: string;        // 申购单位(份)
  purchaseFee?: string;         // 申购费率(%)
  purchaseStartDate?: string;   // 申购起始日
  purchaseCode?: string;        // 申购代码
  purchaseTime?: string;        // 申购时间
  purchaseMethod?: string;      // 申购方式
  purchaseChannel?: string;     // 申购渠道
  
  // 赎回信息
  minRedemption?: string;       // 最小赎回单位(份)
  redemptionUnit?: string;      // 赎回单位(份)
  redemptionFee?: string;       // 赎回费率(%)
  redemptionStartDate?: string; // 赎回起始日
  redemptionTime?: string;      // 赎回时间
  redemptionMethod?: string;    // 赎回方式
  redemptionChannel?: string;   // 赎回渠道
  
  // 交易信息
  tradingUnit?: string;          // 交易单位(份)
  settlementDays?: string;     // 结算周期(天)
  tradingHours?: string;        // 交易时间
  tradingMarket?: string;       // 交易市场
  
  // 备注信息
  notes?: string;               // 备注
}

// 定义完整的ETF信息结构
export interface ParsedEtfInfo {
  etfOverview: EtfOverview;
  fundManagerInfo: FundManagerInfo;
  indexInfo: IndexInfo;
  subscriptionRedemption: SubscriptionRedemptionInfo;
}

/**
 * 解析ETF概况信息
 * @param content API返回的原始内容
 * @returns 解析后的ETF信息
 */
export function parseEtfInfo(content: string): ParsedEtfInfo {
  const etfInfo: ParsedEtfInfo = {
    etfOverview: {},
    fundManagerInfo: {},
    indexInfo: {},
    subscriptionRedemption: {}
  };

  if (!content) {
    return etfInfo;
  }

  try {
    // 解析基金概况部分（支持两种格式）
    let overviewSection = extractSection(content, '【1.基金概况】', '【2.基金管理人】');
    if (!overviewSection) {
      // 兼容旧格式
      overviewSection = extractSection(content, '【1.ETF概况】', '【2.基金管理人】');
    }
    if (overviewSection) {
      etfInfo.etfOverview = parseOverviewSection(overviewSection);
    }

    // 解析基金管理人部分（如果存在）
    const managerSection = extractSection(content, '【2.基金管理人】', '【3.跟踪指数】');
    if (managerSection) {
      etfInfo.fundManagerInfo = parseManagerSection(managerSection);
    }

    // 解析跟踪指数部分（如果存在）
    const indexSection = extractSection(content, '【3.跟踪指数】', '【4.申购与赎回】');
    if (indexSection) {
      etfInfo.indexInfo = parseIndexSection(indexSection);
    }

    // 解析申购与赎回部分
    let subscriptionRedemptionSection = extractSection(content, '【4.申购与赎回】', '─────────────────────────────────────────────────────────────');
    if (!subscriptionRedemptionSection) {
      // 尝试其他可能的结束标记
      const altEndMarker = content.indexOf('└─────┴────────────────────────────┘');
      if (altEndMarker !== -1) {
        const startIndex = content.indexOf('【4.申购与赎回】');
        if (startIndex !== -1) {
          subscriptionRedemptionSection = content.substring(startIndex + '【4.申购与赎回】'.length, altEndMarker).trim();
        }
      }
    }
    // 如果没有找到【4.申购与赎回】，尝试【2.申购与赎回】
    if (!subscriptionRedemptionSection) {
      subscriptionRedemptionSection = extractSection(content, '【2.申购与赎回】', '─────────────────────────────────────────────────────────────');
    }
    if (!subscriptionRedemptionSection) {
      // 尝试找到【2.申购与赎回】到文件结束
      const startIndex = content.indexOf('【2.申购与赎回】');
      if (startIndex !== -1) {
        subscriptionRedemptionSection = content.substring(startIndex + '【2.申购与赎回】'.length).trim();
      }
    }
    if (subscriptionRedemptionSection) {
      etfInfo.subscriptionRedemption = parseSubscriptionRedemptionSection(subscriptionRedemptionSection);
    }
  } catch (error) {
    console.error('解析ETF信息失败:', error);
  }

  return etfInfo;
}

/**
 * 提取指定部分的内容
 */
function extractSection(content: string, startMarker: string, endMarker: string): string | null {
  const startIndex = content.indexOf(startMarker);
  if (startIndex === -1) {
    return null;
  }

  const endIndex = content.indexOf(endMarker, startIndex + startMarker.length);
  if (endIndex === -1) {
    return content.substring(startIndex + startMarker.length);
  }

  return content.substring(startIndex + startMarker.length, endIndex).trim();
}

/**
 * 解析ETF概况部分（表格格式）
 */
function parseOverviewSection(section: string): EtfOverview {
  const overview: EtfOverview = {};
  
  // 按行解析
  const lines = section.split('\n');
  
  let currentSection = ''; // 当前处理的区块（管理人资料、投资概要、基金简介）
  let currentSectionContent: string[] = []; // 当前区块的内容
  let inSection = false; // 是否在区块内
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] || '';
    const trimmedLine = line.trim();
    
    // 跳过空行和表格边框线
    if (!trimmedLine || trimmedLine.match(/^[├└┌│┐┘┴┬─┼]+$/)) {
      continue;
    }
    
    // 检查是否是区块标题（如"管理人资料"、"投资概要"、"基金简介"）
    const sectionMatch = trimmedLine.match(/^｜\s*([^｜]+?)\s*｜(.+)$/);
    if (sectionMatch) {
      const sectionTitle = sectionMatch[1].trim();
      const sectionContent = sectionMatch[2].trim();
      
      // 保存之前的区块内容
      if (currentSection && currentSectionContent.length > 0) {
        // 对于投资概要和基金简介，直接拼接所有行（不添加换行符）
        // 对于管理人资料，保留换行符以便解析结构化字段
        let fullContent = '';
        if (currentSection === 'investmentObjective' || currentSection === 'fundIntroduction') {
          // 直接拼接，不添加换行符
          fullContent = currentSectionContent.join('').trim();
        } else {
          // 管理人资料保留换行符
          fullContent = currentSectionContent.join('\n').trim();
        }
        
        if (currentSection === 'fundManagerInfo') {
          // 解析管理人资料中的结构化字段
          parseManagerInfoFromText(fullContent, overview);
        } else {
          overview[mapOverviewKey(currentSection)] = fullContent;
        }
        currentSectionContent = [];
      }
      
      // 判断区块类型
      if (sectionTitle.includes('管理人资料') || sectionTitle.includes('管理人')) {
        currentSection = 'fundManagerInfo';
        inSection = true;
        // 如果内容包含"管理人："，说明第一行就是字段数据
        if (sectionContent) {
          // 检查是否是"管理人：值"格式
          if (sectionContent.includes('管理人：') || sectionContent.includes('管理人:')) {
            // 提取"管理人："之后的内容
            const managerMatch = sectionContent.match(/管理人[：:]\s*(.+)$/);
            if (managerMatch) {
              currentSectionContent.push(`管理人：${managerMatch[1].trim()}`);
            } else {
              currentSectionContent.push(sectionContent);
            }
          } else {
            currentSectionContent.push(sectionContent);
          }
        }
      } else if (sectionTitle.includes('投资概要') || sectionTitle.includes('投资')) {
        currentSection = 'investmentObjective';
        inSection = true;
        if (sectionContent) {
          currentSectionContent.push(sectionContent);
        }
      } else if (sectionTitle.includes('基金简介') || sectionTitle.includes('简介')) {
        currentSection = 'fundIntroduction';
        inSection = true;
        if (sectionContent) {
          currentSectionContent.push(sectionContent);
        }
      } else {
        // 普通字段行，解析表格格式
        inSection = false;
        parseTableRow(trimmedLine, overview);
      }
    } else if (inSection && currentSection) {
      // 在区块内，继续收集内容
      // 格式可能是：｜          ｜内容｜ 或 ｜内容｜
      if (trimmedLine.includes('｜')) {
        // 使用正则表达式更准确地提取内容
        // 匹配格式：｜空格或字段名｜内容｜
        const match = trimmedLine.match(/^｜\s*([^｜]*?)\s*｜\s*(.+?)\s*｜\s*$/);
        if (match) {
          const firstCol = match[1].trim();
          const content = match[2].trim();
          
          // 如果第一列是空的或只有空格，说明是续行，直接取内容
          if (!firstCol || firstCol.length <= 2 || /^\s*$/.test(firstCol)) {
            if (content) {
              // 对于投资概要和基金简介，直接拼接（不添加换行符）
              // 对于管理人资料，保留换行符以便解析结构化字段
              if (currentSection === 'investmentObjective' || currentSection === 'fundIntroduction') {
                currentSectionContent.push(content);
              } else {
                // 管理人资料，保留换行符
                currentSectionContent.push(content);
              }
            }
          } else {
            // 第一列有内容，可能是字段名，将第一列和内容都加入
            if (content) {
              // 对于投资概要和基金简介，直接拼接
              if (currentSection === 'investmentObjective' || currentSection === 'fundIntroduction') {
                currentSectionContent.push(`${firstCol}${content}`);
              } else {
                // 管理人资料，保留换行符
                currentSectionContent.push(`${firstCol}${content}`);
              }
            } else if (firstCol) {
              currentSectionContent.push(firstCol);
            }
          }
        } else {
          // 如果正则匹配失败，尝试简单的分割方式
          const parts = trimmedLine.split('｜').map(p => p.trim()).filter(p => p);
          if (parts.length >= 1) {
            // 如果第一部分是空的或很短，说明是续行
            if (parts.length === 1) {
              currentSectionContent.push(parts[0]);
            } else if (parts.length >= 2) {
              const firstPart = parts[0];
              if (!firstPart || firstPart.length <= 2 || /^\s*$/.test(firstPart)) {
                // 续行格式，取后面的内容
                const content = parts.slice(1).join('｜');
                currentSectionContent.push(content);
              } else {
                // 第一列有内容，合并所有内容
                const content = parts.join('｜');
                currentSectionContent.push(content);
              }
            }
          }
        }
      }
    } else {
      // 普通字段行，解析表格格式
      inSection = false;
      parseTableRow(trimmedLine, overview);
    }
  }
  
  // 保存最后一个区块的内容
  if (currentSection && currentSectionContent.length > 0) {
    // 对于投资概要和基金简介，直接拼接所有行（不添加换行符）
    // 对于管理人资料，保留换行符以便解析结构化字段
    let fullContent = '';
    if (currentSection === 'investmentObjective' || currentSection === 'fundIntroduction') {
      // 直接拼接，不添加换行符
      fullContent = currentSectionContent.join('').trim();
    } else {
      // 管理人资料，每行保留，但去掉多余空格
      // 将每行内容用换行符连接，但每行内容本身不包含换行
      fullContent = currentSectionContent.join('\n').trim();
    }
    
    if (currentSection === 'fundManagerInfo') {
      // 解析管理人资料中的结构化字段
      parseManagerInfoFromText(fullContent, overview);
    } else {
      overview[mapOverviewKey(currentSection)] = fullContent;
    }
  }
  
  return overview;
}

/**
 * 解析表格行
 */
function parseTableRow(line: string, overview: EtfOverview): void {
  // 匹配表格行格式：｜ 字段名1 ｜值1｜字段名2｜值2 ｜
  // 支持单列和双列格式
  const parts = line.split('｜').map(p => p.trim()).filter(p => p);
  
  if (parts.length >= 2) {
    // 单列格式：｜ 字段名 ｜值 ｜
    if (parts.length === 2) {
      const field = parts[0];
      const value = parts[1];
      if (field && value && value !== '-') {
        const mappedKey = mapOverviewKey(field);
        if (mappedKey) {
          overview[mappedKey] = value;
        }
      }
    }
    // 双列格式：｜ 字段名1 ｜值1｜字段名2｜值2 ｜
    else if (parts.length >= 4) {
      const field1 = parts[0];
      const value1 = parts[1];
      const field2 = parts[2];
      const value2 = parts[3];
      
      // 处理第一个字段
      if (field1 && value1 && value1 !== '-') {
        const mappedKey = mapOverviewKey(field1);
        if (mappedKey) {
          overview[mappedKey] = value1;
        }
      }
      
      // 处理第二个字段
      if (field2 && value2 && value2 !== '-') {
        const mappedKey = mapOverviewKey(field2);
        if (mappedKey) {
          overview[mappedKey] = value2;
        }
      }
    }
  }
}

/**
 * 从管理人资料文本中解析结构化字段
 */
function parseManagerInfoFromText(text: string, overview: EtfOverview): void {
  if (!text) return;
  
  // 先按行分割
  const lines = text.split('\n').map(l => l.trim()).filter(l => l);
  
  let hasStructuredFields = false;
  
  // 逐行解析，每行都是"字段名：值"格式
  for (const line of lines) {
    // 匹配 "字段名：值" 格式
    const lineMatch = line.match(/^([^：:]+)[：:]\s*(.+)$/);
    if (lineMatch) {
      const fieldName = lineMatch[1].trim();
      const fieldValue = lineMatch[2].trim();
      
      // 处理字段名，去掉可能的括号内容（如"注册资本(万元)"）
      const cleanFieldName = fieldName.replace(/\([^)]*\)/g, '').trim();
      
      const mappedKey = mapOverviewKey(cleanFieldName);
      if (mappedKey && fieldValue && mappedKey !== 'fundManagerInfo') {
        overview[mappedKey] = fieldValue;
        hasStructuredFields = true;
      }
    }
  }
  
  // 如果逐行解析没有匹配到，尝试使用正则表达式匹配整个文本
  if (!hasStructuredFields) {
    // 拼接所有行
    const fullText = lines.join(' ');
    
    // 识别并提取所有字段
    // 匹配格式：字段名：值（值可能包含空格，直到下一个字段名：或文本结束）
    const fieldPattern = /(管理人|法人代表|注册资本(?:\(万元\))?|联系电话|传真|公司网址|注册地址)[：:]\s*([^]*?)(?=(?:管理人|法人代表|注册资本(?:\(万元\))?|联系电话|传真|公司网址|注册地址)[：:]|$)/g;
    
    let match;
    while ((match = fieldPattern.exec(fullText)) !== null) {
      const fieldName = match[1].trim();
      const fieldValue = match[2].trim();
      
      // 处理字段名，去掉可能的括号内容
      const cleanFieldName = fieldName.replace(/\([^)]*\)/g, '').trim();
      
      const mappedKey = mapOverviewKey(cleanFieldName);
      if (mappedKey && fieldValue && mappedKey !== 'fundManagerInfo') {
        overview[mappedKey] = fieldValue;
        hasStructuredFields = true;
      }
    }
  }
  
  // 保存完整文本以便显示
  overview.fundManagerInfo = text;
}

/**
 * 映射概况字段名
 */
function mapOverviewKey(key: string): string | undefined {
  const keyMap: Record<string, string> = {
    // 基本信息
    '基金名称': 'fundName',
    '基金简称': 'fundShortName',
    '基金代码': 'fundCode',
    '基金类型': 'fundType',
    '分级模式': 'classificationMode',
    '投资类型': 'investmentType',
    '基金级别': 'fundLevel',
    '基金规模': 'fundSize',
    '上市日期': 'listingDate',
    '成立日期': 'issueDate',
    '到期日期': 'maturityDate',
    '托管人': 'fundCustodian',
    '托 管 人': 'fundCustodian',
    
    // 管理人资料相关
    'fundManagerInfo': 'fundManagerInfo',
    '管理人资料': 'fundManagerInfo',
    '管理人': 'fundManager',
    '管理人：': 'fundManager',
    '法人代表': 'legalRepresentative',
    '法人代表：': 'legalRepresentative',
    '注册资本(万元)': 'registeredCapital',
    '注册资本(万元)：': 'registeredCapital',
    '注册资本': 'registeredCapital',
    '联系电话': 'contactPhone',
    '联系电话：': 'contactPhone',
    '传真': 'fax',
    '传真：': 'fax',
    '公司网址': 'website',
    '公司网址：': 'website',
    '注册地址': 'registeredAddress',
    '注册地址：': 'registeredAddress',
    
    // 投资概要相关
    'investmentObjective': 'investmentObjective',
    '投资概要': 'investmentObjective',
    '投资目标': 'investmentObjective',
    '投资范围': 'investmentScope',
    '资产配置': 'assetAllocation',
    
    // 基金简介
    'fundIntroduction': 'fundIntroduction',
    '基金简介': 'fundIntroduction',
    
    // 兼容旧字段名
    'ETF代码': 'fundCode',
    'ETF简称': 'fundShortName',
    'ETF全称': 'fundName',
    '基金管理人': 'fundManager',
    '基金托管人': 'fundCustodian'
  };
  
  // 处理带冒号的字段
  const cleanKey = key.replace(/[：:]\s*$/, '').trim();
  return keyMap[cleanKey] || keyMap[key] || (key.includes('管理人') && !key.includes('资料') ? 'fundManager' : undefined);
}

/**
 * 解析基金管理人部分
 */
function parseManagerSection(section: string): FundManagerInfo {
  const managerInfo: FundManagerInfo = {};
  
  // 按行解析
  const lines = section.split('\n').filter(line => line.trim());
  
  for (const line of lines) {
    // 匹配 "字段名: 值" 格式
    const match = line.match(/^(.+?)[:：]\s*(.+)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim();
      managerInfo[key] = value;
    }
  }
  
  return managerInfo;
}

/**
 * 解析跟踪指数部分
 */
function parseIndexSection(section: string): IndexInfo {
  const indexInfo: IndexInfo = {};
  
  // 按行解析
  const lines = section.split('\n').filter(line => line.trim());
  
  for (const line of lines) {
    // 匹配 "字段名: 值" 格式
    const match = line.match(/^(.+?)[:：]\s*(.+)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim();
      indexInfo[key] = value;
    }
  }
  
  return indexInfo;
}

/**
 * 解析申购与赎回部分
 */
function parseSubscriptionRedemptionSection(section: string): SubscriptionRedemptionInfo {
  const subscriptionRedemption: SubscriptionRedemptionInfo = {};
  
  if (!section) {
    return subscriptionRedemption;
  }
  
  // 清理"｜"符号
  let cleanedSection = section.replace(/｜/g, '').trim();
  
  // 按行解析
  const lines = cleanedSection.split('\n').map(line => line.trim()).filter(line => line);
  
  let currentField = '';
  let currentValue = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // 匹配 "字段名: 值" 格式
    const match = line.match(/^(.+?)[:：]\s*(.+)$/);
    if (match) {
      // 如果之前有字段，先保存
      if (currentField && currentValue) {
        const mappedKey = mapSubscriptionRedemptionKey(currentField);
        if (mappedKey) {
          subscriptionRedemption[mappedKey] = currentValue.trim();
        }
      }
      
      // 开始新字段
      currentField = match[1].trim();
      currentValue = match[2].trim();
    } else {
      // 续行内容，追加到当前值
      if (currentField) {
        currentValue += (currentValue ? ' ' : '') + line;
      }
    }
  }
  
  // 保存最后一个字段
  if (currentField && currentValue) {
    const mappedKey = mapSubscriptionRedemptionKey(currentField);
    if (mappedKey) {
      subscriptionRedemption[mappedKey] = currentValue.trim();
    }
  }
  
  return subscriptionRedemption;
}

/**
 * 映射申购赎回字段名
 */
function mapSubscriptionRedemptionKey(key: string): string | undefined {
  const keyMap: Record<string, string> = {
    // 基金信息
    '基金名称': 'fundName',
    
    // 认购信息
    '认购起始日': 'subscriptionStartDate',
    '认购截止日': 'subscriptionEndDate',
    '认购费率': 'subscriptionFee',
    
    // 申购信息
    '最小申购单位': 'minPurchase',
    '申购单位': 'purchaseUnit',
    '申购费率': 'purchaseFee',
    '申购起始日': 'purchaseStartDate',
    '申购代码': 'purchaseCode',
    '申购时间': 'purchaseTime',
    '申购方式': 'purchaseMethod',
    '申购渠道': 'purchaseChannel',
    
    // 赎回信息
    '最小赎回单位': 'minRedemption',
    '赎回单位': 'redemptionUnit',
    '赎回费率': 'redemptionFee',
    '赎回起始日': 'redemptionStartDate',
    '赎回时间': 'redemptionTime',
    '赎回方式': 'redemptionMethod',
    '赎回渠道': 'redemptionChannel',
    
    // 交易信息
    '交易单位': 'tradingUnit',
    '结算周期': 'settlementDays',
    '交易时间': 'tradingHours',
    '交易市场': 'tradingMarket',
    
    // 备注信息
    '注': 'notes',
    '备注': 'notes',
    '注意事项': 'notes'
  };
  
  // 处理带冒号的字段
  const cleanKey = key.replace(/[：:]\s*$/, '').trim();
  return keyMap[cleanKey] || keyMap[key] || undefined;
}

