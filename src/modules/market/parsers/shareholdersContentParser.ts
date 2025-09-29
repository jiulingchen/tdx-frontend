/**
 * 股东研究内容解析器 - 解析API返回的content数据并分发到四个组件
 */

import type { 
  ControllingShareholdersData
} from '../types/controllingShareholdersTypes'

// 缓存解析结果 - 避免重复解析
const parseCache = new Map<string, any>()
const CACHE_EXPIRE_TIME = 3 * 60 * 1000 // 3分钟缓存

// 预编译正则表达式 - 性能优化
const SECTION_PATTERNS = {
  SECTION1: /【1\.控股股东与实际控制人】([\s\S]*?)(?=【2\.|$)/,
  SECTION2: /【2\.股东增减持计划】([\s\S]*?)(?=【3\.|$)/,
  SECTION3: /【3\.股东持股变动】([\s\S]*?)(?=【4\.|$)/,
  SECTION4: /【4\.股东变化】([\s\S]*?)(?=$)/
} as const
import type { 
  ShareholderPlansData
} from '../types/shareholderPlansTypes'
import type { 
  ShareholderChangesData
} from '../types/shareholderChangesTypes'
import type { 
  ShareholderVariationsData
} from '../types/shareholderVariationsTypes'

/**
 * 解析股东研究内容数据
 * @param content 原始内容
 * @returns 解析后的四个组件数据
 */
export function parseShareholdersContent(content: string): {
  controllingShareholders: ControllingShareholdersData | null;
  shareholderPlans: ShareholderPlansData | null;
  shareholderChanges: ShareholderChangesData | null;
  shareholderVariations: ShareholderVariationsData | null;
} {
  if (!content || typeof content !== 'string') {
    return {
      controllingShareholders: null,
      shareholderPlans: null,
      shareholderChanges: null,
      shareholderVariations: null
    };
  }

  // 检查缓存 - 使用更精确的缓存键
  const cacheKey = content.length > 200 ? content.substring(0, 200) : content
  const cached = parseCache.get(cacheKey)
  if (cached && Date.now() - cached.timestamp < CACHE_EXPIRE_TIME) {
    return cached.data
  }

  try {
    
    // 清理内容
    const cleanContent = content.trim().replace(/\s+/g, ' ');
    
    // 解析四个部分的数据
    const controllingShareholders = parseControllingShareholders(cleanContent);
    const shareholderPlans = parseShareholderPlans(cleanContent);
    const shareholderChanges = parseShareholderChanges(cleanContent);
    const shareholderVariations = parseShareholderVariations(cleanContent);

    const result = {
      controllingShareholders,
      shareholderPlans,
      shareholderChanges,
      shareholderVariations
    };

    // 存储到缓存
    parseCache.set(cacheKey, {
      data: result,
      timestamp: Date.now()
    });

    return result;
  } catch (error) {
    console.error('解析股东研究内容失败:', error);
    return {
      controllingShareholders: null,
      shareholderPlans: null,
      shareholderChanges: null,
      shareholderVariations: null
    };
  }
}

/**
 * 解析控股股东与实际控制人数据
 */
function parseControllingShareholders(content: string): ControllingShareholdersData | null {
  try {
    // 查找控股股东信息
    const controllingShareholders: Array<{name: string, shares: string, ratio: string, type: string}> = [];
    const actualControllers: Array<{name: string, controlMethod: string, controlRatio: string, type: string}> = [];

    // 解析控股股东信息 - 匹配表格格式
    const controllingPatterns = [
      // 匹配表格格式: ｜      控股股东      ｜中国平安保险（集团）股份有限公司(49.56%) ｜
      /｜\s*控股股东\s*｜\s*([^｜]+?)(?:\(([^)]+)\))?\s*｜/g,
      // 匹配表格格式: ｜     第一大股东     ｜深圳市地铁集团有限公司(27.18%) ｜
      /｜\s*第一大股东\s*｜\s*([^｜]+?)(?:\(([^)]+)\))?\s*｜/g,
      // 匹配其他格式
      /控股股东[：:]\s*([^，,；;\n]+)/g,
      /第一大股东[：:]\s*([^，,；;\n]+)/g,
      /主要股东[：:]\s*([^，,；;\n]+)/g
    ];

    for (const pattern of controllingPatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const name = match[1]?.trim();
        const ratio = match[2]?.trim() || (name ? extractRatio(content, name) : '--');
        if (name && !controllingShareholders.some(item => item.name === name)) {
          controllingShareholders.push({
            name: cleanText(name),
            shares: extractShares(content, name),
            ratio: cleanRatioValue(ratio) || '--',
            type: extractShareholderType(name)
          });
        }
      }
    }

    // 解析实际控制人信息
    const controllerPatterns = [
      /实际控制人[：:]\s*([^，,；;\n]+)/g,
      /最终控制人[：:]\s*([^，,；;\n]+)/g,
      /控制人[：:]\s*([^，,；;\n]+)/g
    ];

    for (const pattern of controllerPatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const name = match[1]?.trim();
        if (name && !actualControllers.some(item => item.name === name)) {
          actualControllers.push({
            name: cleanText(name),
            controlMethod: extractControlMethod(content, name),
            controlRatio: extractControlRatio(content, name),
            type: '--'
          });
        }
      }
    }

    if (controllingShareholders.length === 0 && actualControllers.length === 0) {
      return null;
    }

    // 转换为匹配类型定义的数据结构
    return {
      controllingShareholder: controllingShareholders[0] || {
        name: '--',
        shares: '--',
        ratio: '--',
        type: '--'
      },
      actualController: actualControllers[0] || {
        name: '--',
        controlMethod: '--',
        controlRatio: '--',
        type: '--'
      },
      updateDate: '--'
    };
  } catch (error) {
    console.error('解析控股股东数据失败:', error);
    return null;
  }
}

/**
 * 解析股东增减持计划数据
 */
function parseShareholderPlans(content: string): ShareholderPlansData | null {
  try {
    const plans: Array<{type: string, status: string, announceDate: string, shareholderName: string, planAmount: string, planRatio: string, planPeriod: string, planPrice: string, description: string}> = [];

    // 检查是否有"暂无数据"的情况
    const noDataPattern = /【2\.股东增减持计划】[\s\S]*?暂无数据/g;
    if (noDataPattern.test(content)) {
      // 返回空数据结构而不是null
      return {
        plans: [],
        totalPlans: 0,
        increasePlans: 0,
        decreasePlans: 0,
        completedPlans: 0,
        updateDate: new Date().toISOString().split('T')[0] || '--'
      };
    }

    // 查找增减持计划信息
    const planPatterns = [
      /增减持计划[：:]\s*([^，,；;\n]+)/g,
      /减持计划[：:]\s*([^，,；;\n]+)/g,
      /增持计划[：:]\s*([^，,；;\n]+)/g,
      /计划减持[：:]\s*([^，,；;\n]+)/g,
      /计划增持[：:]\s*([^，,；;\n]+)/g
    ];

    for (const pattern of planPatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const planText = match[1]?.trim();
        if (planText && planText !== '暂无数据') {
          const plan = parsePlanInfo(planText, content);
          if (plan && !plans.some(item => item.type === plan.type && item.shareholderName === plan.shareholderName)) {
            plans.push(plan);
          }
        }
      }
    }

    if (plans.length === 0) {
      return null;
    }

    // 计算统计信息
    const totalPlans = plans.length;
    const increasePlans = plans.filter(plan => plan.type === '增持').length;
    const decreasePlans = plans.filter(plan => plan.type === '减持').length;
    const completedPlans = plans.filter(plan => plan.status === '已完成').length;

    return {
      plans,
      totalPlans,
      increasePlans,
      decreasePlans,
      completedPlans,
      updateDate: new Date().toISOString().split('T')[0] || '--'
    };
  } catch (error) {
    console.error('解析股东计划数据失败:', error);
    return null;
  }
}

/**
 * 解析股东持股变动数据
 */
function parseShareholderChanges(content: string): ShareholderChangesData | null {
  try {
    const changes = [];

    // 首先尝试解析【3.股东持股变动】部分
    const section3Match = content.match(/【3\.股东持股变动】([\s\S]*?)(?=【4\.|$)/);
    
    if (section3Match && section3Match[1]) {
      const section3Content = section3Match[1];
      
      // 检查是否有"暂无数据"或内容为空
      if (section3Content.trim() === '' || 
          section3Content.trim() === '暂无数据' || 
          section3Content.includes('暂无数据')) {
        return {
          changes: [],
          updateDate: new Date().toISOString().split('T')[0] || '--',
          hasData: false
        };
      }

      // 解析表格数据 - 使用5列格式（和股东变化一样）
      const tablePattern = /｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜/g;
      let match;
      while ((match = tablePattern.exec(section3Content)) !== null) {
        const shareholder = match[1]?.trim();
        const shares = match[2]?.trim();
        const ratio = match[3]?.trim();
        const type = match[4]?.trim();
        const change = match[5]?.trim();

        // 过滤表头行和无效数据
        if (shareholder && shares && ratio && 
            !shareholder.includes('股东名称') && 
            !shareholder.includes('股东性质') &&
            !shareholder.includes('增减情况') &&
            !shareholder.includes('持股数') &&
            !shareholder.includes('占流通股比') &&
            !shares.includes('持股数') &&
            !ratio.includes('占流通股比') &&
            !type?.includes('股东性质') &&
            !change?.includes('增减情况')) {
          
          // 解析变动类型
          let changeType = '其他';
          if (change && (change.includes('新进') || change.includes('进入'))) {
            changeType = '新进';
          } else if (change && (change.includes('退出') || change.includes('减持'))) {
            changeType = '减持';
          } else if (change && (change.includes('↑') || change.includes('增持'))) {
            changeType = '增持';
          } else if (change && (change.includes('↓') || change.includes('减持'))) {
            changeType = '减持';
          } else if (change && change.includes('未变')) {
            changeType = '未变';
          }

          // 解析变动数量
          let changeAmount = '--';
          if (change && change !== '未变') {
            const changeMatch = change.match(/([+-]?\d+(?:\.\d+)?[万亿]?)/);
            if (changeMatch && changeMatch[1]) {
              changeAmount = changeMatch[1];
            }
          }

          changes.push({
            shareholderName: cleanText(shareholder),
            changeType,
            changeAmount,
            changeRatio: cleanRatioValue(ratio),
            beforeRatio: '--',
            afterRatio: cleanRatioValue(ratio),
            changeDate: new Date().toISOString().split('T')[0] || '--'
          });
        }
      }
    }

    // 如果【3.股东持股变动】部分没有数据，尝试解析其他格式
    // 但是只有在【3.股东持股变动】部分确实存在且有内容时才进行解析
    if (changes.length === 0 && section3Match && section3Match[1] && section3Match[1].trim() !== '') {
      // 解析持股变动表格数据 - 8列格式（原始格式）
      const tablePatterns = [
        /｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜/g
      ];

      for (const pattern of tablePatterns) {
        let match;
        while ((match = pattern.exec(content)) !== null) {
          const changeDate = match[1]?.trim();
          const shareholder = match[2]?.trim();
          const shares = match[3]?.trim();
          const changeAmount = match[4]?.trim();
          const afterRatio = match[6]?.trim();
          const changeType = match[7]?.trim();

          // 过滤表头行和无效数据
          if (changeDate && shareholder && shares && 
              !changeDate.includes('变动日期') && 
              !shareholder.includes('股东名称') &&
              !shares.includes('持股数')) {
            
            // 解析变动类型
            let changeTypeParsed = '其他';
            if (changeType && (changeType.includes('卖出') || changeType.includes('减持'))) {
              changeTypeParsed = '减持';
            } else if (changeType && (changeType.includes('买入') || changeType.includes('增持'))) {
              changeTypeParsed = '增持';
            }

            // 格式化变动数量，添加正负号
            let formattedChangeAmount = cleanNumberValue(changeAmount || '');
            if (formattedChangeAmount && formattedChangeAmount !== '--') {
              if (changeTypeParsed === '减持' && !formattedChangeAmount.startsWith('-')) {
                formattedChangeAmount = '-' + formattedChangeAmount;
              } else if (changeTypeParsed === '增持' && !formattedChangeAmount.startsWith('+')) {
                formattedChangeAmount = '+' + formattedChangeAmount;
              }
            }

            changes.push({
              shareholderName: cleanText(shareholder),
              changeType: changeTypeParsed,
              changeAmount: formattedChangeAmount,
              changeRatio: afterRatio ? cleanRatioValue(afterRatio) : '--',
              beforeRatio: '--',
              afterRatio: afterRatio ? cleanRatioValue(afterRatio) : '--',
              changeDate: changeDate
            });
          }
        }
      }
    }

    // 如果没有找到表格数据，尝试其他格式
    // 但是只有在【3.股东持股变动】部分确实存在且有内容时才进行解析
    if (changes.length === 0 && section3Match && section3Match[1] && section3Match[1].trim() !== '') {
      const changePatterns = [
        /持股变动[：:]\s*([^，,；;\n]+)/g,
        /持股变化[：:]\s*([^，,；;\n]+)/g,
        /增减持[：:]\s*([^，,；;\n]+)/g,
        /减持[：:]\s*([^，,；;\n]+)/g,
        /增持[：:]\s*([^，,；;\n]+)/g
      ];

      for (const pattern of changePatterns) {
        let match;
        while ((match = pattern.exec(content)) !== null) {
          const changeText = match[1]?.trim();
          if (changeText) {
            const change = parseChangeInfo(changeText, content);
            if (change && !changes.some(item => item.shareholderName === change.shareholderName && item.changeDate === change.changeDate)) {
              changes.push(change);
            }
          }
        }
      }
    }

    if (changes.length === 0) {
      return {
        changes: [],
        updateDate: new Date().toISOString().split('T')[0] || '--',
        hasData: false
      };
    }

    return {
      changes,
      updateDate: new Date().toISOString().split('T')[0] || '--',
      hasData: true
    };
  } catch (error) {
    console.error('解析股东变动数据失败:', error);
    return null;
  }
}

/**
 * 解析股东变化数据
 */
function parseShareholderVariations(content: string): ShareholderVariationsData | null {
  try {
    const variations = [];

    // 检查是否有"暂无数据"的情况 - 更精确的匹配
    // 先提取【4.股东变化】部分的内容
    const section4Match = content.match(/【4\.股东变化】([\s\S]*?)(?=【|$)/);
    if (section4Match && section4Match[1]) {
      const section4Content = section4Match[1];
      // 如果【4.股东变化】部分只包含"暂无数据"而没有其他内容，才认为是暂无数据
      if (section4Content.trim() === '暂无数据' || 
          section4Content.includes('暂无数据')) {
        return {
          variations: [],
          updateDate: new Date().toISOString().split('T')[0] || '--'
        };
      }
    }

    // 解析多个时间段的股东变化数据
    const dateSections = content.split(/截至日期：(\d{4}-\d{1,2}-\d{1,2})/);
    
    for (let i = 1; i < dateSections.length; i += 2) {
      const date = dateSections[i];
      const sectionContent = dateSections[i + 1];
      
      // 解析每个时间段的表格数据
      const tablePatterns = [
        // 匹配股东表格行: ｜前海人寿保险股份有限公司－海利年年  ｜    4.6639亿｜     23.80 占A股｜    保险理财｜            未变｜
        /｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜\s*([^｜]+?)\s*｜/g
      ];

      for (const pattern of tablePatterns) {
        let match;
        while ((match = pattern.exec(sectionContent || '')) !== null) {
          const shareholder = match[1]?.trim();
          const shares = match[2]?.trim();
          const ratio = match[3]?.trim();
          const type = match[4]?.trim();
          const change = match[5]?.trim();

          // 过滤表头行和无效数据
          if (shareholder && shares && ratio && 
              !shareholder.includes('股东名称') && 
              !shareholder.includes('股东性质') &&
              !shareholder.includes('增减情况') &&
              !shareholder.includes('持股数') &&
              !shareholder.includes('占流通股比') &&
              !shareholder.includes('控股股东') &&
              !shares.includes('持股数') &&
              !ratio.includes('占流通股比') &&
              !type?.includes('股东性质') &&
              !change?.includes('增减情况')) {
            
            // 解析变动类型
            let variationType = '其他';
            if (change && (change.includes('新进') || change.includes('进入'))) {
              variationType = '新进';
            } else if (change && (change.includes('退出') || change.includes('减持'))) {
              variationType = '退出';
            } else if (change && (change.includes('↑') || change.includes('增持'))) {
              variationType = '增持';
            } else if (change && (change.includes('↓') || change.includes('减持'))) {
              variationType = '减持';
            } else if (change && change.includes('未变')) {
              variationType = '未变';
            }

            // 解析变动原因
            let variationReason = '--';
            if (change && change !== '未变') {
              variationReason = cleanText(change);
            }

            variations.push({
              shareholderName: cleanText(shareholder),
              variationType,
              variationAmount: cleanNumberValue(shares),
              variationRatio: cleanRatioValue(ratio),
              variationDate: date || '--',
              variationReason,
              shareholderType: cleanText(type || '')
            });
          }
        }
      }
    }

    // 如果没有找到表格数据，尝试其他格式
    if (variations.length === 0) {
      const variationPatterns = [
        /股东变化[：:]\s*([^，,；;\n]+)/g,
        /股东变动[：:]\s*([^，,；;\n]+)/g,
        /新进股东[：:]\s*([^，,；;\n]+)/g,
        /退出股东[：:]\s*([^，,；;\n]+)/g,
        /股东进出[：:]\s*([^，,；;\n]+)/g
      ];

      for (const pattern of variationPatterns) {
        let match;
        while ((match = pattern.exec(content)) !== null) {
          const variationText = match[1]?.trim();
          if (variationText) {
            const variation = parseVariationInfo(variationText, content);
            if (variation && !variations.some(item => item.shareholderName === variation.shareholderName && item.variationDate === variation.variationDate)) {
              variations.push(variation);
            }
          }
        }
      }
    }

    if (variations.length === 0) {
      return {
        variations: [],
        updateDate: new Date().toISOString().split('T')[0] || '--'
      };
    }

    return { 
      variations,
      updateDate: new Date().toISOString().split('T')[0] || '--'
    };
  } catch (error) {
    console.error('解析股东变化数据失败:', error);
    return null;
  }
}

/**
 * 解析计划信息
 */
function parsePlanInfo(planText: string, content: string) {
  try {
    // 提取计划类型
    let planType = '其他';
    if (planText.includes('减持')) {
      planType = '减持';
    } else if (planText.includes('增持')) {
      planType = '增持';
    }

    // 提取股东名称
    const shareholder = extractShareholderName(planText);

    // 提取计划数量
    const planAmount = extractAmount(planText);

    // 提取计划比例
    const planRatio = extractRatio(planText, '');

    // 提取计划日期
    const planDate = extractDate(content, planText);

    // 提取计划期间
    const planPeriod = extractPlanPeriod(planText);

    // 提取计划价格
    const planPrice = extractPlanPrice(planText);

    return {
      type: planType,
      status: '计划中',
      announceDate: planDate,
      shareholderName: shareholder,
      planAmount,
      planRatio,
      planPeriod,
      planPrice,
      description: planText
    };
  } catch (error) {
    console.error('解析计划信息失败:', error);
    return null;
  }
}

/**
 * 解析变动信息
 */
function parseChangeInfo(changeText: string, content: string) {
  try {
    // 提取股东名称
    const shareholder = extractShareholderName(changeText);

    // 提取变动类型
    let changeType = '其他';
    if (changeText.includes('减持')) {
      changeType = '减持';
    } else if (changeText.includes('增持')) {
      changeType = '增持';
    }

    // 提取变动数量
    const changeAmount = extractAmount(changeText);

    // 提取变动比例
    const changeRatio = extractRatio(changeText, '');

    // 提取变动日期
    const changeDate = extractDate(content, changeText);

    // 格式化变动数量，添加正负号
    let formattedChangeAmount = changeAmount;
    if (formattedChangeAmount && formattedChangeAmount !== '--') {
      if (changeType === '减持' && !formattedChangeAmount.startsWith('-')) {
        formattedChangeAmount = '-' + formattedChangeAmount;
      } else if (changeType === '增持' && !formattedChangeAmount.startsWith('+')) {
        formattedChangeAmount = '+' + formattedChangeAmount;
      }
    }

    return {
      shareholderName: shareholder,
      changeType,
      changeAmount: formattedChangeAmount,
      changeRatio,
      beforeRatio: '--',
      afterRatio: '--',
      changeDate
    };
  } catch (error) {
    console.error('解析变动信息失败:', error);
    return null;
  }
}

/**
 * 解析变化信息
 */
function parseVariationInfo(variationText: string, content: string) {
  try {
    // 提取股东名称
    const shareholder = extractShareholderName(variationText);

    // 提取变化类型
    let variationType = '其他';
    if (variationText.includes('新进') || variationText.includes('进入')) {
      variationType = '新进';
    } else if (variationText.includes('退出') || variationText.includes('减持')) {
      variationType = '退出';
    }

    // 提取持股数量
    const shares = extractAmount(variationText);

    // 提取持股比例
    const ratio = extractRatio(variationText, '');

    // 提取变化日期
    const changeDate = extractDate(content, variationText);

    return {
      shareholderName: shareholder,
      variationType,
      variationAmount: shares,
      variationRatio: ratio,
      variationDate: changeDate || '--',
      variationReason: '--',
      shareholderType: '--'
    };
  } catch (error) {
    console.error('解析变化信息失败:', error);
    return null;
  }
}

/**
 * 提取股东名称
 */
function extractShareholderName(text: string): string {
  // 移除数字序号和标点符号
  let name = text.replace(/^\d+\.\s*/, '').split(/[：:，,；;]/)[0] || '';
  
  // 移除计划相关的关键词
  name = name.replace(/计划(减持|增持)/g, '').trim();
  name = name.replace(/(减持|增持)计划/g, '').trim();
  name = name.replace(/计划/g, '').trim();
  
  // 移除数量信息
  name = name.replace(/[0-9.,，%万股]+/g, '').trim();
  name = name.replace(/不超过|不超过|以上|以下/g, '').trim();
  
  return cleanText(name);
}

/**
 * 提取计划期间
 */
function extractPlanPeriod(text: string): string {
  const patterns = [
    /(\d+[个]?月)/,
    /(\d+[个]?年)/,
    /(\d+[个]?季度)/,
    /(\d+[个]?周)/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return match[1] || '--';
    }
  }
  return '--';
}

/**
 * 提取计划价格
 */
function extractPlanPrice(text: string): string {
  const patterns = [
    /(\d+\.?\d*元)/,
    /(\d+\.?\d*元\/股)/,
    /价格[：:]?\s*(\d+\.?\d*)/,
    /每股[：:]?\s*(\d+\.?\d*)/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return match[1] || '--';
    }
  }
  return '--';
}

/**
 * 提取持股数量
 */
function extractShares(content: string, name: string): string {
  const pattern = new RegExp(`${escapeRegExp(name)}[：:]?\\s*([^，,；;\\n]+)`, 'i');
  const match = content.match(pattern);
  return match ? cleanNumberValue(match[1] || '') : '--';
}

/**
 * 提取持股比例
 */
function extractRatio(content: string, name: string): string {
  const pattern = new RegExp(`${escapeRegExp(name)}[：:]?\\s*[^，,；;\\n]*?([\\d.]+%)`, 'i');
  const match = content.match(pattern);
  return match ? cleanRatioValue(match[1] || '') : '--';
}

/**
 * 提取控制方式
 */
function extractControlMethod(content: string, _name: string): string {
  const patterns = [
    /直接控制/g,
    /间接控制/g,
    /协议控制/g,
    /股权控制/g
  ];

  for (const pattern of patterns) {
    if (pattern.test(content)) {
      return pattern.source.replace(/[\/g]/g, '');
    }
  }
  return '--';
}

/**
 * 提取控制比例
 */
function extractControlRatio(content: string, name: string): string {
  const pattern = new RegExp(`${escapeRegExp(name)}[：:]?\\s*[^，,；;\\n]*?([\\d.]+%)`, 'i');
  const match = content.match(pattern);
  return match ? cleanRatioValue(match[1] || '') : '--';
}

/**
 * 提取数量
 */
function extractAmount(text: string): string {
  const pattern = /([\d,，.]+[万股]?)/;
  const match = text.match(pattern);
  return match ? cleanNumberValue(match[1] || '') : '--';
}

/**
 * 提取日期
 */
function extractDate(content: string, text: string): string {
  const datePatterns = [
    /(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?)/,
    /(\d{4}\/\d{1,2}\/\d{1,2})/,
    /(\d{4}-\d{1,2}-\d{1,2})/
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern) || content.match(pattern);
    if (match && match[1]) {
      return match[1].replace(/[年月日]/g, '-').replace(/\/-/g, '-');
    }
  }
  return '--';
}

/**
 * 提取股东类型
 */
function extractShareholderType(name: string): string {
  if (name.includes('机构') || name.includes('基金') || name.includes('保险') || 
      name.includes('银行') || name.includes('信托') || name.includes('券商')) {
    return '机构股东';
  } else if (name.includes('个人') || name.includes('自然人')) {
    return '个人股东';
  } else if (name.includes('控股') || name.includes('集团') || name.includes('公司')) {
    return '法人股东';
  } else {
    return '其他';
  }
}

/**
 * 清理文本
 */
function cleanText(text: string): string {
  return text
    .replace(/[｜|]/g, '') // 移除表格分隔符
    .replace(/\s+/g, ' ') // 合并空格
    .trim();
}

/**
 * 清理数值
 */
function cleanNumberValue(value: string): string {
  return value
    .replace(/[，,]/g, '') // 移除中文逗号
    .replace(/[｜|]/g, '') // 移除表格分隔符
    .replace(/\s+/g, '') // 移除空格
    .replace(/[^\d.%]/g, '') // 只保留数字、点号和百分号
    .trim();
}

/**
 * 清理持股比例
 */
function cleanRatioValue(value: string): string {
  if (!value) return '--';
  
  // 移除表格分隔符、空格和其他无关字符
  let cleaned = value
    .replace(/[｜|]/g, '') // 移除表格分隔符
    .replace(/\s+/g, '') // 移除空格
    .replace(/[^\d.%]/g, '') // 只保留数字、点号和百分号
    .trim();
  
  // 如果没有百分号，添加百分号
  if (cleaned && !cleaned.includes('%')) {
    cleaned += '%';
  }
  
  return cleaned || '--';
}

/**
 * 转义正则表达式特殊字符
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
