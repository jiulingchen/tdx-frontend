/**
 * 最新提示数据解析器
 * 解析API返回的"最新提示"数据，分别提取最新提醒、机构持股变化、概念板块、风险提示等信息
 */

import { parseLatestReminder } from './latestReminderParser'
import { parseLatestReminderText } from './latestReminderTextParser'
import { parseInstitutionalHoldings as parseInstitutionalHoldingsData } from './institutionalHoldingsParser'
import type { InstitutionalHoldingsData } from '../../components/Market/InstitutionalHoldings/InstitutionalHoldings.vue'
import type { ConceptSectorsData } from '../../components/Market/ConceptSectors/ConceptSectors.vue'
import type { RiskWarningData } from '../../components/Market/RiskWarning/RiskWarning.vue'

// 定义LatestReminderData类型
interface LatestReminderData {
  indicatorsTable?: {
    title?: string
    headers: string[]
    rows: any[]
  }
  metricsSummary?: string[]
  latestEvents?: {
    announcements?: string[]
    reports?: string[]
    dividends?: string[]
    specials?: string[]
  }
  additionalTables?: Array<{
    title: string
    type: string
    headers: string[]
    rows: any[]
  }>
}

export interface LatestTipsData {
  latestReminder?: {
    data: LatestReminderData | null
    importance: string
    date: string
    source: string
    originalContent: string
  }
  institutionalHoldings?: {
    data: InstitutionalHoldingsData | null
    importance: string
    date: string
    source: string
    originalContent: string
  }
  conceptSectors?: {
    data: ConceptSectorsData | null
    importance: string
    date: string
    source: string
    originalContent: string
  }
  riskWarning?: {
    data: RiskWarningData | null
    importance: string
    date: string
    source: string
    originalContent: string
  }
  originalContent?: string
}

/**
 * 解析机构持股变化数据
 * @param rawData 原始数据
 * @returns 解析后的机构持股变化数据
 */
function parseInstitutionalHoldings(rawData: any): InstitutionalHoldingsData | null {
  if (!rawData) return null

  try {
    const result: InstitutionalHoldingsData = {}

    // 解析表格数据
    if (rawData.holdingsTable || rawData.table) {
      const table = rawData.holdingsTable || rawData.table
      result.headers = table.headers || []
      result.rows = table.rows || []
    }

    // 解析摘要数据
    if (rawData.summary) {
      result.summary = rawData.summary
    }

    // 解析趋势数据
    if (rawData.trends) {
      result.trends = rawData.trends
    }

    // 如果没有任何数据，尝试从原始内容中解析
    if (!result.headers?.length && !result.rows?.length && rawData.originalContent) {
      const parsed = parseInstitutionalHoldingsData(rawData.originalContent);
      if (parsed && (parsed.headers?.length || parsed.rows?.length)) {
        return parsed;
      }
    }

    // 如果没有任何数据，尝试从content字段中解析
    if (!result.headers?.length && !result.rows?.length && rawData.content) {
      const parsed = parseInstitutionalHoldingsData(rawData.content);
      if (parsed && (parsed.headers?.length || parsed.rows?.length)) {
        return parsed;
      }
    }

    return result.headers?.length || result.rows?.length ? result : null
  } catch (error) {
    console.error('解析机构持股变化数据失败:', error)
    return null
  }
}

/**
 * 解析概念板块数据
 * @param rawData 原始数据
 * @returns 解析后的概念板块数据
 */
function parseConceptSectors(rawData: any): ConceptSectorsData | null {
  if (!rawData) return null

  try {
    const result: ConceptSectorsData = {}

    // 解析表格数据
    if (rawData.sectorsTable || rawData.table) {
      const table = rawData.sectorsTable || rawData.table
      result.headers = table.headers || []
      result.rows = table.rows || []
    }

    // 解析摘要数据
    if (rawData.summary) {
      result.summary = rawData.summary
    }

    // 解析热门概念
    if (rawData.hotConcepts) {
      result.hotConcepts = rawData.hotConcepts
    }

    // 解析趋势数据
    if (rawData.trends) {
      result.trends = rawData.trends
    }

    // 如果没有任何结构化数据，尝试从原始内容中解析
    if (!result.headers?.length && !result.rows?.length && !result.summary?.length && !result.hotConcepts?.length && !result.trends?.length) {
      // 尝试从 originalContent 或 content 字段中解析
      const contentToParse = rawData.originalContent || rawData.content || '';
      if (contentToParse && typeof contentToParse === 'string') {
        // 检查是否包含概念板块相关的关键词
        if (contentToParse.includes('概念') || contentToParse.includes('板块') || contentToParse.includes('概念名称') || contentToParse.includes('概念解析')) {
          // 将原始内容保存到 rawContent 字段，供组件解析
          result.rawContent = contentToParse;
        }
      }
    }

    return result
  } catch (error) {
    console.error('解析概念板块数据失败:', error)
    return null
  }
}

/**
 * 解析风险提示数据
 * @param rawData 原始数据
 * @returns 解析后的风险提示数据
 */
function parseRiskWarning(rawData: any): RiskWarningData | null {
  if (!rawData) return null

  try {
    const result: RiskWarningData = {}

    // 解析风险内容
    if (rawData.content) {
      result.content = rawData.content
    }

    // 解析风险分类
    if (rawData.categories) {
      result.categories = rawData.categories
    }

    // 解析风险指标
    if (rawData.indicators) {
      result.indicators = rawData.indicators
    }

    // 解析风险摘要
    if (rawData.summary) {
      result.summary = rawData.summary
    }

    // 解析风险提醒
    if (rawData.reminders) {
      result.reminders = rawData.reminders
    }

    return result
  } catch (error) {
    console.error('解析风险提示数据失败:', error)
    return null
  }
}

/**
 * 智能解析最新提示数据
 * @param apiResponse API返回的原始数据
 * @returns 解析后的最新提示数据
 */
export function parseLatestTips(apiResponse: any): LatestTipsData | null {
  console.log('=== parseLatestTips 函数开始执行 ===');
  console.log('Parsing latest tips data:', apiResponse);
  console.log('API Response type:', typeof apiResponse);
  console.log('API Response has content:', !!apiResponse?.content);
  console.log('Content type:', typeof apiResponse?.content);
  
  if (!apiResponse) {
    console.log('API Response 为空，返回 null');
    return null;
  }

  try {
    const result: LatestTipsData = {}
    
    // 处理原始内容
    let contentData = apiResponse;
    
    // 如果有content字段且是字符串，尝试解析
    if (typeof apiResponse === 'object' && apiResponse.content) {
      if (typeof apiResponse.content === 'string') {
        try {
          contentData = JSON.parse(apiResponse.content);
        } catch (e) {
          // 如果解析失败，保留原始字符串作为最新提醒的原始内容
          result.latestReminder = {
            data: null,
            importance: 'medium',
            date: '',
            source: '',
            originalContent: apiResponse.content
          };
          
          // 尝试解析文本内容
          const parsedTextData = parseLatestReminderText(apiResponse.content);
          if (parsedTextData) {
            // 转换文本解析结果为LatestReminderData格式
            const convertedData: LatestReminderData = {};
            
            if (parsedTextData.indicatorsTable) {
              convertedData.indicatorsTable = parsedTextData.indicatorsTable;
            }
            
            if (parsedTextData.earningsTable || parsedTextData.ratingsTable) {
              convertedData.additionalTables = [];
              if (parsedTextData.earningsTable) {
                convertedData.additionalTables.push(parsedTextData.earningsTable);
              }
              if (parsedTextData.ratingsTable) {
                convertedData.additionalTables.push(parsedTextData.ratingsTable);
              }
            }
            
            if (parsedTextData.events) {
              convertedData.latestEvents = parsedTextData.events;
            }
            
            if (parsedTextData.metricsSummary) {
              convertedData.metricsSummary = parsedTextData.metricsSummary;
            }
            
            result.latestReminder.data = convertedData;
          }
          
          // 尝试从原始内容中解析机构持股数据
          const parsedInstitutionalHoldings = parseInstitutionalHoldingsData(apiResponse.content);
          if (parsedInstitutionalHoldings && 
              (parsedInstitutionalHoldings.headers?.length || parsedInstitutionalHoldings.rows?.length)) {
            result.institutionalHoldings = {
              data: parsedInstitutionalHoldings,
              importance: 'high',
              date: '',
              source: '',
              originalContent: apiResponse.content
            };
          }
          
          return result;
        }
      } else {
        contentData = apiResponse.content;
      }
    }
    
    // 确保contentData是对象
    if (typeof contentData === 'string') {
      try {
        contentData = JSON.parse(contentData);
      } catch (e) {
        // 如果解析失败，作为最新提醒的原始内容处理
        result.latestReminder = {
          data: null,
          importance: 'medium',
          date: '',
          source: '',
          originalContent: contentData
        };
        
        // 尝试从原始内容中解析机构持股数据
        const parsedInstitutionalHoldings = parseInstitutionalHoldingsData(contentData);
        if (parsedInstitutionalHoldings && 
            (parsedInstitutionalHoldings.headers?.length || parsedInstitutionalHoldings.rows?.length)) {
          result.institutionalHoldings = {
            data: parsedInstitutionalHoldings,
            importance: 'high',
            date: '',
            source: '',
            originalContent: contentData
          };
        }
        return result;
      }
    }
    
    if (!contentData || typeof contentData !== 'object') {
      contentData = {};
    }
    
    console.log('Content data for parsing:', contentData);

    // 解析最新提醒数据
    const reminderKeys = ['latestReminder', 'latest_tip', 'latestTip'];
    for (const key of reminderKeys) {
      if (contentData[key]) {
        const reminderData = contentData[key];
        result.latestReminder = {
          data: parseLatestReminder(reminderData),
          importance: reminderData.importance || 'high',
          date: reminderData.date || '',
          source: reminderData.source || '',
          originalContent: reminderData.originalContent || reminderData.content || ''
        };
        break;
      }
    }

    // 解析机构持股变化数据
    const holdingsKeys = [
      'institutionalHoldings', 
      'institutional_holdings', 
      'institutionalHolding',
      'holdingsChange',
      'holdings_Change',
      'majorHolders',
      'shareholders'
    ];
    for (const key of holdingsKeys) {
      if (contentData[key]) {
        const holdingsData = contentData[key];
        result.institutionalHoldings = {
          data: parseInstitutionalHoldings(holdingsData),
          importance: holdingsData.importance || 'high',
          date: holdingsData.date || '',
          source: holdingsData.source || '',
          originalContent: holdingsData.originalContent || holdingsData.content || ''
        };
        break;
      }
    }

    // 解析概念板块数据
    console.log('=== 开始解析概念板块数据 ===');
    console.log('contentData:', contentData);
    console.log('contentData type:', typeof contentData);
    console.log('apiResponse:', apiResponse);
    console.log('apiResponse.content:', apiResponse?.content);
    console.log('检查条件1 - !result.conceptSectors:', !result.conceptSectors);
    console.log('检查条件2 - apiResponse:', !!apiResponse);
    console.log('检查条件3 - apiResponse.content:', !!apiResponse?.content);
    console.log('检查条件4 - typeof apiResponse.content:', typeof apiResponse?.content);
    console.log('检查条件5 - contentData:', typeof contentData);
    console.log('检查条件6 - contentData === string:', typeof contentData === 'string');
    const conceptsKeys = ['conceptSectors', 'concepts', 'conceptSector'];
    for (const key of conceptsKeys) {
      console.log('检查概念板块键:', key, '值:', contentData[key]);
      if (contentData[key]) {
        const conceptsData = contentData[key];
        console.log('找到概念板块数据:', conceptsData);
        const parsedConceptData = parseConceptSectors(conceptsData);
        console.log('解析后的概念板块数据:', parsedConceptData);
        result.conceptSectors = {
          data: parsedConceptData,
          importance: conceptsData.importance || 'high',
          date: conceptsData.date || '',
          source: conceptsData.source || '',
          originalContent: conceptsData.originalContent || conceptsData.content || ''
        };
        console.log('最终概念板块结果:', result.conceptSectors);
        break;
      }
    }
    
    // 如果没有找到概念板块数据，尝试从原始内容中解析
    if (!result.conceptSectors && contentData && typeof contentData === 'string') {
      console.log('尝试从 contentData 中解析概念板块数据:', contentData);
      
      // 提取概念板块部分
      const conceptSectorsMatch = contentData.match(/【3.概念板块】([\s\S]*?)(?=【4.风险提示】|$)/);
      if (conceptSectorsMatch) {
        const conceptSectorsContent = conceptSectorsMatch[1].trim();
        console.log('提取的概念板块内容:', conceptSectorsContent);
        
        if (conceptSectorsContent.includes('概念名称') && conceptSectorsContent.includes('概念解析')) {
          result.conceptSectors = {
            data: null,
            importance: 'high',
            date: '',
            source: '',
            originalContent: conceptSectorsContent
          };
          console.log('从 contentData 创建概念板块数据:', result.conceptSectors);
        }
      }
    } else if (!result.conceptSectors && apiResponse && apiResponse.content && typeof apiResponse.content === 'string') {
      console.log('尝试从原始内容中解析概念板块数据:', apiResponse.content);
      
      // 提取概念板块部分
      const conceptSectorsMatch = apiResponse.content.match(/【3.概念板块】([\s\S]*?)(?=【4.风险提示】|$)/);
      if (conceptSectorsMatch) {
        const conceptSectorsContent = conceptSectorsMatch[1].trim();
        console.log('提取的概念板块内容:', conceptSectorsContent);
        
        if (conceptSectorsContent.includes('概念名称') && conceptSectorsContent.includes('概念解析')) {
          result.conceptSectors = {
            data: null,
            importance: 'high',
            date: '',
            source: '',
            originalContent: conceptSectorsContent
          };
          console.log('从原始内容创建概念板块数据:', result.conceptSectors);
        }
      }
    }

    // 解析风险提示数据
    const riskKeys = ['riskWarning', 'risk', 'riskwarning'];
    for (const key of riskKeys) {
      if (contentData[key]) {
        const riskData = contentData[key];
        result.riskWarning = {
          data: parseRiskWarning(riskData),
          importance: riskData.importance || 'high',
          date: riskData.date || '',
          source: riskData.source || '',
          originalContent: riskData.originalContent || riskData.content || ''
        };
        break;
      }
    }

    // 保存原始内容
    if (contentData.originalContent) {
      result.originalContent = contentData.originalContent;
    } else if (contentData.content) {
      result.originalContent = contentData.content;
    }
    
    // 如果没有任何结构化数据但有内容，将其作为最新提醒的原始内容
    if (!result.latestReminder && 
        !result.institutionalHoldings && 
        !result.conceptSectors && 
        !result.riskWarning) {
      
      if (contentData && Object.keys(contentData).length > 0) {
        result.latestReminder = {
          data: null,
          importance: 'medium',
          date: '',
          source: '',
          originalContent: typeof contentData === 'string' ? contentData : JSON.stringify(contentData, null, 2)
        };
        
        // 尝试从原始内容中解析机构持股数据
        const contentStr = typeof contentData === 'string' ? contentData : JSON.stringify(contentData, null, 2);
        const parsedInstitutionalHoldings = parseInstitutionalHoldingsData(contentStr);
        if (parsedInstitutionalHoldings && 
            (parsedInstitutionalHoldings.headers?.length || parsedInstitutionalHoldings.rows?.length)) {
          result.institutionalHoldings = {
            data: parsedInstitutionalHoldings,
            importance: 'high',
            date: '',
            source: '',
            originalContent: contentStr
          };
        }
      }
    }

    console.log('Parsed latest tips result:', result);
    return result;
  } catch (error) {
    console.error('解析最新提示数据失败:', error);
    // 即使解析失败，也尝试将原始数据作为最新提醒显示
    try {
      // 尝试从原始响应中解析机构持股数据
      const contentStr = typeof apiResponse === 'string' ? apiResponse : JSON.stringify(apiResponse, null, 2);
      const parsedInstitutionalHoldings = parseInstitutionalHoldingsData(contentStr);
      
      if (parsedInstitutionalHoldings && 
          (parsedInstitutionalHoldings.headers?.length || parsedInstitutionalHoldings.rows?.length)) {
        return {
          institutionalHoldings: {
            data: parsedInstitutionalHoldings,
            importance: 'high',
            date: '',
            source: '',
            originalContent: contentStr
          }
        };
      }
      
      return {
        latestReminder: {
          data: null,
          importance: 'medium',
          date: '',
          source: '',
          originalContent: contentStr
        }
      };
    } catch (e) {
      return null;
    }
  }
}