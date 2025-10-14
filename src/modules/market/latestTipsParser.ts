/**
 * 最新提示数据解析器
 * 解析API返回的"最新提示"数据，分别提取最新提醒、机构持股变化、概念板块、风险提示等信息
 */

import {parseLatestReminder} from './latestReminderParser'
import {parseLatestReminderText} from './latestReminderTextParser'
import {parseInstitutionalHoldings as parseInstitutionalHoldingsData} from './institutionalHoldingsParser'
import type {InstitutionalHoldingsData} from './institutionalHoldingsParser'
import type {ConceptSectorsData} from './conceptSectorsParser'
import type {RiskWarningData} from './riskWarningParser'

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
    return null
  }
}

/**
 * 智能解析最新提示数据
 * @param apiResponse API返回的原始数据
 * @returns 解析后的最新提示数据
 */
export function parseLatestTips(apiResponse: any): LatestTipsData | null {
  if (!apiResponse) {
    return null;
  }

  try {
    const result: LatestTipsData = {}

    // 处理原始内容
    let contentData = apiResponse;

    // 如果有content字段且是字符串，尝试解析
    if (typeof apiResponse === 'object' && 'content' in apiResponse) {
      if (typeof (apiResponse as any).content === 'string') {
        try {
          contentData = JSON.parse((apiResponse as any).content);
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
                convertedData.additionalTables.push({
                  title: parsedTextData.earningsTable.title || 'Earnings Table',
                  type: 'earnings',
                  headers: parsedTextData.earningsTable.headers,
                  rows: parsedTextData.earningsTable.rows
                });
              }
              if (parsedTextData.ratingsTable) {
                convertedData.additionalTables.push({
                  title: parsedTextData.ratingsTable.title || 'Ratings Table',
                  type: 'ratings',
                  headers: parsedTextData.ratingsTable.headers,
                  rows: parsedTextData.ratingsTable.rows
                });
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
    const conceptsKeys = ['conceptSectors', 'concepts', 'conceptSector'];
    for (const key of conceptsKeys) {
      if (contentData[key]) {
        const conceptsData = contentData[key];
        const parsedConceptData = parseConceptSectors(conceptsData);
        result.conceptSectors = {
          data: parsedConceptData,
          importance: conceptsData.importance || 'high',
          date: conceptsData.date || '',
          source: conceptsData.source || '',
          originalContent: conceptsData.originalContent || conceptsData.content || ''
        };
        break;
      }
    }

    // 如果没有找到概念板块数据，尝试从原始内容中解析
    if (!result.conceptSectors && contentData && typeof contentData === 'string') {

      // 提取概念板块部分
      const conceptSectorsMatch = contentData?.match(/【3.概念板块】([\s\S]*?)(?=【4.风险提示】|$)/);
      if (conceptSectorsMatch) {
        const conceptSectorsContent = conceptSectorsMatch[1]?.trim();

        if (conceptSectorsContent && conceptSectorsContent.includes('概念名称') && conceptSectorsContent.includes('概念解析')) {
          result.conceptSectors = {
            data: null,
            importance: 'high',
            date: '',
            source: '',
            originalContent: conceptSectorsContent
          };
        }
      }
    } else if (!result.conceptSectors && apiResponse && typeof apiResponse === 'object' && 'content' in apiResponse && typeof (apiResponse as any).content === 'string') {

      // 提取概念板块部分
      const conceptSectorsMatch = (apiResponse as any).content.match(/【3.概念板块】([\s\S]*?)(?=【4.风险提示】|$)/);
      if (conceptSectorsMatch) {
        const conceptSectorsContent = conceptSectorsMatch[1].trim();

        if (conceptSectorsContent.includes('概念名称') && conceptSectorsContent.includes('概念解析')) {
          result.conceptSectors = {
            data: null,
            importance: 'high',
            date: '',
            source: '',
            originalContent: conceptSectorsContent
          };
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

    return result;
  } catch (error) {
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
