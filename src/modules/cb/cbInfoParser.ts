/**
 * 可转债信息解析工具
 */

// 定义债券概况数据结构
export interface BondOverview {
  // 使用索引签名允许动态属性
  [key: string]: string | undefined;
  
  // 转债概况
  bondCode?: string;          // 债券代码
  bondName?: string;          // 债券简称
  bondFullName?: string;      // 债券全称
  issuer?: string;            // 发行人
  bondType?: string;          // 债券类型
  tradingMarket?: string;     // 交易市场
  issueSize?: string;         // 发行规模(亿元)
  term?: string;              // 期限(年)
  issuePrice?: string;        // 发行价格(元)
  latestSize?: string;        // 最新规模(亿元)
  issueMethod?: string;       // 发行方式
  underwritingMethod?: string; // 承销方式
  interestMethod?: string;    // 计息方式
  firstRate?: string;         // 首期利率(%)
  latestConversionPrice?: string; // 最新转股价(元)
  latestRate?: string;        // 最新利率(%)
  bondCreditRating?: string;  // 债券信用级别
  主体CreditRating?: string;   // 主体信用级别
  interestStartDate?: string; // 起息日期
  interestEndDate?: string;   // 止息日期
  issueDate?: string;         // 发行日期
  listingDate?: string;       // 上市日期
  conversionStartDate?: string; // 转股起始日
  conversionEndDate?: string;   // 转股截止日
  redemptionDate?: string;    // 兑付日期
  delistingDate?: string;     // 摘牌日期
  redemptionMethod?: string;  // 兑付方式
  hasRights?: string;         // 是否含权
  hasDebtPlan?: string;       // 是否有偿债计划
  isGuaranteed?: string;      // 是否担保
  rateClause?: string;        // 利率条款描述
  leadUnderwriter?: string;   // 主承销商
  creditRatingAgency?: string; // 信用评级机构
}

// 定义发行人基本资料数据结构
export interface IssuerInfo {
  // 发行人基本资料（示例字段，根据实际数据结构调整）
  [key: string]: string;
}

// 定义相同发行人数据结构
export interface SameIssuer {
  // 相同发行人（示例字段，根据实际数据结构调整）
  [key: string]: string;
}

// 定义完整的债券信息结构
export interface BondInfo {
  bondOverview: BondOverview;
  issuerInfo: IssuerInfo;
  sameIssuer: SameIssuer;
}

/**
 * 解析债券概况信息
 * @param content API返回的原始内容
 * @returns 解析后的债券信息
 */
export function parseBondInfo(content: string): BondInfo {
  const bondInfo: BondInfo = {
    bondOverview: {},
    issuerInfo: {},
    sameIssuer: {}
  };

  if (!content) {
    return bondInfo;
  }

  try {
    // 开始解析债券信息，原始内容
    
    // 解析转债概况部分
    const overviewSection = extractSection(content, '【1.转债概况】', '【2.发行人基本资料】');
    // 提取的转债概况部分
    if (overviewSection) {
      bondInfo.bondOverview = parseOverviewSection(overviewSection);
    }

    // 解析发行人基本资料部分
    const issuerSection = extractSection(content, '【2.发行人基本资料】', '【3.相同发行人】');
    // 提取的发行人基本资料部分
    if (issuerSection) {
      bondInfo.issuerInfo = parseIssuerSection(issuerSection);
    }

    // 解析相同发行人部分
    const sameIssuerSection = extractSection(content, '【3.相同发行人】', '─────────────────────────────────────────────────────────────');
    // 提取的相同发行人部分
    if (sameIssuerSection) {
      bondInfo.sameIssuer = parseSameIssuerSection(sameIssuerSection);
    }

    // 最终解析结果
    return bondInfo;
  } catch (error) {
    // 解析债券信息失败
    return bondInfo;
  }
}

/**
 * 提取指定区间的文本内容
 * @param content 原始内容
 * @param startMarker 开始标记
 * @param endMarker 结束标记
 * @returns 提取的内容
 */
function extractSection(content: string, startMarker: string, endMarker: string): string {
  // 提取section: 从开始标记到结束标记
  
  // 先找到最后一个开始标记的位置
  let lastStartIndex = -1;
  let tempIndex = 0;
  while (true) {
    const index = content.indexOf(startMarker, tempIndex);
    if (index === -1) break;
    lastStartIndex = index;
    tempIndex = index + 1;
  }
  
  // 最后开始标记位置
  if (lastStartIndex === -1) {
    // 未找到开始标记
    return '';
  }

  const start = lastStartIndex;
  const endIndex = content.indexOf(endMarker, start + startMarker.length);
  // 结束标记位置
  
  if (endIndex === -1) {
    // 未找到结束标记，返回从开始位置到末尾的内容
    return content.substring(start);
  }

  // 成功提取section内容
  return content.substring(start, endIndex).trim();
}

/**
 * 解析转债概况部分
 * @param section 内容片段
 * @returns 解析后的数据
 */
function parseOverviewSection(section: string): BondOverview {
  const overview: BondOverview = {};
  
  // 使用正则表达式提取键值对
  const lines = section.split('\n');
  let currentKey = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    
    // 跳过表格边框线
    if (line.includes('┌') || line.includes('┐') || line.includes('└') || line.includes('┘') || 
        line.includes('├') || line.includes('┤') || line.includes('┬') || line.includes('┴') ||
        line.includes('┼') || line.includes('─') || line.includes('│')) {
      continue;
    }
    
    // 匹配表格行，格式如：｜债券代码      ｜118055            ｜债券简称      ｜伟测转债          ｜
    // 支持2列和4列的格式
    const tableRowMatch = line.match(/｜([^｜]+)｜([^｜]+)(?:｜([^｜]+)｜([^｜]+)｜)?/);
    if (tableRowMatch) {
      const key1 = tableRowMatch[1]?.trim() || '';
      const value1 = tableRowMatch[2]?.trim() || '';
      
      if (key1 && value1) {
        const normalizedKey1 = normalizeKey(key1);
        if (normalizedKey1) {
          overview[normalizedKey1] = value1;
          currentKey = normalizedKey1;
        }
      }
      
      // 如果有第3、4个匹配项，说明是4列格式
      if (tableRowMatch[3] && tableRowMatch[4]) {
        const key2 = tableRowMatch[3]?.trim() || '';
        const value2 = tableRowMatch[4]?.trim() || '';
        
        if (key2 && value2) {
          const normalizedKey2 = normalizeKey(key2);
          if (normalizedKey2) {
            overview[normalizedKey2] = value2;
          }
        }
      }
      continue;
    }
    
    // 匹配单列数据，格式如：｜利率条款描述  ｜本次发行的可转债票面利率设定为：第一年0.10%，第二年0.3｜
    const singleColumnMatch = line.match(/｜([^｜]+)｜(.*)/);
    if (singleColumnMatch) {
      const key = singleColumnMatch[1]?.trim() || '';
      let value = singleColumnMatch[2]?.trim() || '';
      
      // 如果当前行是续行（没有键只有值），追加到前一个值
      if (!key && currentKey && value) {
        overview[currentKey] = (overview[currentKey] || '') + value;
      } else if (key) {
        const normalizedKey = normalizeKey(key);
        if (normalizedKey) {
          overview[normalizedKey] = value;
          currentKey = normalizedKey;
        }
      }
    }
  }
  
  return overview;
}

/**
 * 解析发行人基本资料部分
 * @param section 内容片段
 * @returns 解析后的数据
 */
function parseIssuerSection(section: string): IssuerInfo {
  const issuerInfo: IssuerInfo = {};
  
  // 按行分割并处理
  const lines = section.split('\n');
  
  // 用于收集多行值
  let currentField: string | null = null;
  let currentFieldValue = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // 跳过空行和边框线
    if (!line || !line.trim()) {
      // 如果有当前字段在收集值，保存它
      if (currentField && currentFieldValue) {
        issuerInfo[currentField] = currentFieldValue.trim();
        currentField = null;
        currentFieldValue = '';
      }
      continue;
    }
    
    if (line.includes('┌') || line.includes('┐') || line.includes('└') || line.includes('┘') || 
        line.includes('├') || line.includes('┤') || line.includes('┬') || line.includes('┴') ||
        line.includes('┼') || line.includes('─') || line.includes('│')) {
      // 如果有当前字段在收集值，保存它
      if (currentField && currentFieldValue) {
        issuerInfo[currentField] = currentFieldValue.trim();
        currentField = null;
        currentFieldValue = '';
      }
      continue;
    }
    
    // 匹配标准字段行 (4列格式)
    const fourColumnMatch = line.match(/｜([^｜]+)｜([^｜]+)｜([^｜]+)｜([^｜]+)｜/);
    if (fourColumnMatch) {
      // 保存之前的字段
      if (currentField && currentFieldValue) {
        issuerInfo[currentField] = currentFieldValue.trim();
      }
      
      // 处理第一对字段
      const fieldName1 = fourColumnMatch[1]?.trim() || '';
      const fieldValue1 = fourColumnMatch[2]?.trim() || '';
      if (fieldName1 && fieldValue1) {
        issuerInfo[fieldName1] = fieldValue1;
      }
      
      // 处理第二对字段
      const fieldName2 = fourColumnMatch[3]?.trim() || '';
      const fieldValue2 = fourColumnMatch[4]?.trim() || '';
      if (fieldName2 && fieldValue2) {
        issuerInfo[fieldName2] = fieldValue2;
      }
      
      // 重置当前字段状态
      currentField = null;
      currentFieldValue = '';
      continue;
    }
    
    // 匹配标准字段行 (2列格式)
    const twoColumnMatch = line.match(/｜([^｜]+)｜([^｜]+)｜/);
    if (twoColumnMatch) {
      const fieldName = twoColumnMatch[1]?.trim() || '';
      const fieldValue = twoColumnMatch[2]?.trim() || '';
      
      // 如果有之前的字段在收集，先保存
      if (currentField && currentFieldValue) {
        issuerInfo[currentField] = currentFieldValue.trim();
      }
      
      // 设置新的字段
      currentField = fieldName;
      currentFieldValue = fieldValue;
      continue;
    }
    
    // 匹配续行（没有字段名只有值）
    const valueMatch = line.match(/｜([^｜]+)｜/);
    if (valueMatch && currentField) {
      const fieldValue = valueMatch[1]?.trim() || '';
      // 追加到当前字段值
      currentFieldValue += fieldValue;
    }
  }
  
  // 保存最后一个字段
  if (currentField && currentFieldValue) {
    issuerInfo[currentField] = currentFieldValue.trim();
  }
  
  return issuerInfo;
}

/**
 * 解析相同发行人部分
 * @param section 内容片段
 * @returns 解析后的数据
 */
function parseSameIssuerSection(section: string): SameIssuer {
  const sameIssuer: SameIssuer = {};
  
  // 检查是否包含"暂无数据"
  if (section.includes('暂无数据')) {
    sameIssuer['status'] = '暂无数据';
    return sameIssuer;
  }
  
  // 解析表格数据
  const lines = section.split('\n');
  
  for (const line of lines) {
    // 跳过空行和分隔线
    if (!line.trim() || line.includes('┌') || line.includes('┐') || line.includes('└') || line.includes('┘') || 
        line.includes('├') || line.includes('┤') || line.includes('┬') || line.includes('┴') ||
        line.includes('┼') || line.includes('─') || line.includes('│')) {
      continue;
    }
    
    // 匹配表格行，格式如：｜股票代码｜股票简称｜转债代码｜转债简称｜
    const tableRowMatch = line.match(/｜([^｜]+)｜([^｜]+)｜([^｜]+)｜([^｜]+)｜/);
    if (tableRowMatch) {
      const stockCode = tableRowMatch[1]?.trim() || '';
      const stockName = tableRowMatch[2]?.trim() || '';
      const bondCode = tableRowMatch[3]?.trim() || '';
      const bondName = tableRowMatch[4]?.trim() || '';
      
      // 跳过表头行
      if (stockCode.includes('股票代码') || stockName.includes('股票简称') || 
          bondCode.includes('转债代码') || bondName.includes('转债简称')) {
        continue;
      }
      
      // 只有当有实际数据时才添加
      if (stockCode || stockName || bondCode || bondName) {
        const key = `item_${Object.keys(sameIssuer).length}`;
        sameIssuer[key] = `${stockName} (${stockCode}) - ${bondName} (${bondCode})`;
      }
      continue;
    }
  }
  
  return sameIssuer;
}

/**
 * 标准化键名
 * @param key 原始键名
 * @returns 标准化后的键名
 */
function normalizeKey(key: string): string | null {
  // normalizeKey called with key
  // 移除特殊字符和空格
  const cleanKey = key.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '');
  // cleanKey
  
  // 定义键名映射
  const keyMap: { [key: string]: string } = {
    '债券代码': 'bondCode',
    '债券简称': 'bondName',
    '债券全称': 'bondFullName',
    '发行人': 'issuer',
    '债券类型': 'bondType',
    '交易市场': 'tradingMarket',
    '发行规模亿元': 'issueSize',
    '期限年': 'term',
    '发行价格元': 'issuePrice',
    '最新规模亿元': 'latestSize',
    '发行方式': 'issueMethod',
    '承销方式': 'underwritingMethod',
    '计息方式': 'interestMethod',
    '首期利率': 'firstRate',
    '最新转股价元': 'latestConversionPrice',
    '最新利率': 'latestRate',
    '债券信用级别': 'bondCreditRating',
    '主体信用级别': '主体CreditRating',
    '起息日期': 'interestStartDate',
    '止息日期': 'interestEndDate',
    '发行日期': 'issueDate',
    '上市日期': 'listingDate',
    '转股起始日': 'conversionStartDate',
    '转股截止日': 'conversionEndDate',
    '兑付日期': 'redemptionDate',
    '摘牌日期': 'delistingDate',
    '兑付方式': 'redemptionMethod',
    '是否含权': 'hasRights',
    '是否有偿债计划': 'hasDebtPlan',
    '是否担保': 'isGuaranteed',
    '利率条款描述': 'rateClause',
    '主承销商': 'leadUnderwriter',
    '信用评级机构': 'creditRatingAgency'
  };
  
  const result = keyMap[cleanKey] || cleanKey || null;
  // normalizeKey result
  return result;
}