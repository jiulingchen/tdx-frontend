/**
 * 股权激励数据解析器
 * 负责解析【4.股权激励】部分的数据
 */

export interface EquityIncentivePlan {
  planName: string
  planType: string
  totalShares: string
  totalRatio: string
  grantDate: string
  exercisePrice: string
  participants: Array<{
    name: string
    position: string
    shares: string
    ratio: string
    grantDate: string
    exercisePrice: string
  }>
  // 新增字段用于存储详细信息
  eventDate: string
  latestAnnouncementDate: string
  eventProcess: string
  stockSource: string
  validityPeriod: string
  validityStartDate: string
  validityEndDate: string
  planDescription: string
  priceDeterminationMethod: string
  exerciseConditionDescription: string
  progressDescription: string
}

export interface EquityIncentiveData {
  plans: Array<EquityIncentivePlan>
}

/**
 * 解析股权激励部分
 * @param content 完整的股本结构数据内容
 * @returns 解析后的股权激励数据
 */
export const parseIncentivesSection = (content: string): EquityIncentiveData | null => {
  console.log('开始解析股权激励部分');
  console.log('内容长度:', content.length);
  console.log('内容前1000字符:', content.substring(0, 1000));
  
  // 统一换行符
  const normalizedContent = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  
  // 查找【4.股权激励】部分
  console.log('查找【4.股权激励】部分...');
  console.log('内容中包含【4.股权激励】:', normalizedContent.includes('【4.股权激励】'));
  
  // 尝试多种匹配方式
  let incentivesMatch = normalizedContent.match(/【4\.股权激励】\n([\s\S]*?)(?=\n【\d+\.|$)/);
  console.log('正则匹配结果1:', incentivesMatch);
  
  if (!incentivesMatch) {
    // 尝试其他匹配方式
    incentivesMatch = normalizedContent.match(/【4\.股权激励】([\s\S]*?)(?=【\d+\.|$)/);
    console.log('正则匹配结果2:', incentivesMatch);
  }
  
  if (!incentivesMatch) {
    // 尝试更宽松的匹配
    incentivesMatch = normalizedContent.match(/【4\.股权激励】([\s\S]*)/);
    console.log('正则匹配结果3:', incentivesMatch);
  }
  
  if (!incentivesMatch) {
    // 尝试匹配其他可能的格式
    incentivesMatch = normalizedContent.match(/【4.*股权激励.*】([\s\S]*?)(?=【\d+\.|$)/);
    console.log('正则匹配结果4:', incentivesMatch);
  }
  
  if (!incentivesMatch) {
    // 尝试匹配不带数字的格式
    incentivesMatch = normalizedContent.match(/【.*股权激励.*】([\s\S]*?)(?=【|$)/);
    console.log('正则匹配结果5:', incentivesMatch);
  }
  
  let sectionContent = '';
  if (incentivesMatch && incentivesMatch[1]) {
    sectionContent = incentivesMatch[1];
    console.log('找到股权激励部分内容');
  } else {
    console.log('未找到【4.股权激励】部分');
    console.log('尝试查找所有包含"股权激励"的内容:');
    const allMatches = normalizedContent.match(/【.*股权激励.*】/g);
    console.log('所有股权激励相关匹配:', allMatches);
    
    // 如果没有找到明确的股权激励部分，尝试从整个内容中查找相关信息
    if (normalizedContent.includes('激励') || normalizedContent.includes('股权') || normalizedContent.includes('限制性股票') || 
        normalizedContent.includes('股票期权') || normalizedContent.includes('员工持股') || normalizedContent.includes('激励计划')) {
      console.log('在内容中发现激励相关关键词，尝试解析整个内容');
      sectionContent = normalizedContent;
    } else {
      console.log('未找到任何激励相关关键词');
      // 即使没有找到关键词，也尝试解析整个内容，以防数据格式不同
      console.log('尝试解析整个内容作为股权激励数据');
      sectionContent = normalizedContent;
    }
  }
  
  console.log('股权激励部分内容:', sectionContent);
  
  // 检查是否有数据
  if (sectionContent.includes('暂无数据')) {
    console.log('股权激励部分包含"暂无数据"');
    return {
      plans: []
    }
  }

  const result = parseIncentivesContent(sectionContent);
  console.log('股权激励解析结果:', result);
  return result;
}

/**
 * 解析股权激励内容的函数
 * @param content 股权激励部分的内容
 * @returns 解析后的股权激励数据
 */
const parseIncentivesContent = (content: string): EquityIncentiveData => {
  console.log('开始解析股权激励内容');
  console.log('原始内容长度:', content.length);
  console.log('原始内容前2000字符:', content.substring(0, 2000));
  console.log('原始内容后2000字符:', content.substring(Math.max(0, content.length - 2000)));
  
  // 统一换行符并清理特殊字符
  let normalizedContent = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  console.log('统一换行符后内容长度:', normalizedContent.length);
  
  // 清理特殊字符
  normalizedContent = normalizedContent.replace(/[\uE000-\uF8FF]/g, '');
  console.log('清理特殊字符后内容长度:', normalizedContent.length);
  
  // 分割成行
  const lines = normalizedContent.split('\n');
  console.log('总行数:', lines.length);
  
  const plans = [];
  let currentPlan: any = null;
  let lineProcessingCount = 0; // 用于限制处理行数，避免无限循环
  
  // 遍历每一行
  for (let i = 0; i < lines.length && lineProcessingCount < 1000; i++) {
    lineProcessingCount++;
    let line = lines[i];
    // 保留原始行用于调试
    const originalLine = line;
    // 清理行内容，但保留分隔符用于分割
    const cleanedLine = line.replace(/[\uE000-\uF8FF]/g, '').replace(/\s+/g, ' ').trim();
    
    console.log(`处理第${i}行: "${originalLine}" => "${cleanedLine}"`);
    
    // 查找"发生日期"和"最新公告日期"在同一行作为新计划的开始
    // 同时确保不是在其他字段的描述内容中误识别
    if ((cleanedLine.includes('发生日期') || cleanedLine.includes('发 生 日 期')) && 
        (cleanedLine.includes('最新公告日期') || cleanedLine.includes('最 新 公 告 日 期')) && 
        !(cleanedLine.includes('价格确定方法') || cleanedLine.includes('价 格 确 定 方 法')) && 
        !(cleanedLine.includes('行权条件说明') || cleanedLine.includes('行 权 条 件 说 明')) && 
        !(cleanedLine.includes('进展说明') || cleanedLine.includes('进 展 说 明')) && 
        !(cleanedLine.includes('方案说明') || cleanedLine.includes('方 案 说 明'))) {
      console.log('发现新的股权激励方案开始');
      
      // 如果已有计划，保存它
      if (currentPlan) {
        console.log('保存当前计划:', currentPlan);
        // 从方案说明中提取总股数和占比
        if (currentPlan.planDescription) {
          const totalSharesMatch = currentPlan.planDescription.match(/总额度为([\d.]+万?股)/);
          if (totalSharesMatch) {
            currentPlan.totalShares = totalSharesMatch[1];
          }
          
          const totalRatioMatch = currentPlan.planDescription.match(/占.*?股本总额的([\d.]+%)/);
          if (totalRatioMatch) {
            currentPlan.totalRatio = totalRatioMatch[1];
          }
        }
        plans.push(currentPlan);
        console.log(`已添加第${plans.length}个方案`);
      }
      
      // 初始化新计划
      currentPlan = {
        planName: '', // 添加计划名称字段
        eventDate: '',
        latestAnnouncementDate: '',
        eventProcess: '',
        planType: '',
        totalShares: '', // 移动到顶层
        totalRatio: '',  // 移动到顶层
        grantDate: '',   // 添加授予日期
        exercisePrice: '', // 添加行权价格
        stockSource: '',
        validityPeriod: '',
        validityStartDate: '',
        validityEndDate: '',
        planDescription: '',
        priceDeterminationMethod: '',
        exerciseConditionDescription: '',
        progressDescription: '',
        participants: []
      };
      
      console.log('初始化新计划');
      
      // 解析发生日期和最新公告日期 - 使用原始行进行分割
      const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
      console.log('按分隔符分割后的部分:', parts);
      
      if (parts.length >= 8) { // 表格应该有8列
        // 修复：确保正确提取各个字段
        currentPlan.eventDate = parts[0].replace(/(?:发生日期|发 生 日 期)/, '').replace(/[│｜]+/g, '').trim() || parts[0];
        currentPlan.latestAnnouncementDate = parts[1].replace(/(?:最新公告日期|最 新 公 告 日 期)/, '').replace(/[│｜]+/g, '').trim() || parts[1];
        currentPlan.eventProcess = parts[2].replace(/(?:事件进程|事 件 进 程)/, '').replace(/[│｜]+/g, '').trim() || parts[2];
        currentPlan.planType = parts[3].replace(/(?:激励模式|激 励 模 式)/, '').replace(/[│｜]+/g, '').trim() || parts[3];
        currentPlan.stockSource = parts[4].replace(/(?:股票来源|股 票 来 源)/, '').replace(/[│｜]+/g, '').trim() || parts[4];  // 股票来源
        currentPlan.validityPeriod = parts[5].replace(/(?:有效期\(年\)|有 效 期 \(年\))/, '').replace(/[│｜]+/g, '').trim() || parts[5];
        currentPlan.validityStartDate = parts[6].replace(/(?:有效期起始日|有 效 期 起 始 日)/, '').replace(/[│｜]+/g, '').trim() || parts[6];
        currentPlan.validityEndDate = parts[7].replace(/(?:有效期截止日|有 效 期 截 止 日)/, '').replace(/[│｜]+/g, '').trim() || parts[7];
        
        // 特别处理事件进程字段，确保只提取事件进程的值，不包含其他字段
        if (currentPlan.eventProcess && currentPlan.eventProcess.includes('激励模式')) {
          // 如果事件进程字段包含了"激励模式"，说明解析错误，需要重新提取
          const eventProcessMatch = originalLine.match(/事件进程[^│｜]*?([^│｜\n]+?)(?=激励模式|$)/);
          if (eventProcessMatch) {
            currentPlan.eventProcess = eventProcessMatch[1].trim();
            console.log('重新提取事件进程:', currentPlan.eventProcess);
          }
        }
        
        // 特别处理股票来源字段，确保能正确提取"发行股份"等信息
        if (!currentPlan.stockSource || currentPlan.stockSource === '股票来源' || currentPlan.stockSource === '股 票 来 源') {
          // 如果股票来源字段为空或只包含标签，尝试从原始行中提取
          const stockSourceMatch = originalLine.match(/股票来源[^│｜]*?([^│｜\n]+)/);
          if (stockSourceMatch) {
            currentPlan.stockSource = stockSourceMatch[1].trim();
            console.log('从原始行提取股票来源:', currentPlan.stockSource);
          }
        }
        
        // 特别处理股票来源字段，确保只提取股票来源的值，不包含其他字段
        if (currentPlan.stockSource && currentPlan.stockSource.includes('有效期(年)')) {
          // 如果股票来源字段包含了"有效期(年)"，说明解析错误，需要重新提取
          const stockSourceMatch = originalLine.match(/股票来源[^│｜]*?([^│｜\n]+?)(?=有效期\(年\)|$)/);
          if (stockSourceMatch) {
            currentPlan.stockSource = stockSourceMatch[1].trim();
            console.log('重新提取股票来源:', currentPlan.stockSource);
          }
        }
        
        // 特别处理有效期(年)字段，确保能正确提取"10.0"等信息
        if (!currentPlan.validityPeriod || currentPlan.validityPeriod === '有效期(年)' || currentPlan.validityPeriod === '有 效 期 (年)') {
          // 如果有效期(年)字段为空或只包含标签，尝试从原始行中提取
          const validityPeriodMatch = originalLine.match(/有效期\(年\)[^│｜]*?([^│｜\n]+)/);
          if (validityPeriodMatch) {
            currentPlan.validityPeriod = validityPeriodMatch[1].trim();
            console.log('从原始行提取有效期(年):', currentPlan.validityPeriod);
          }
        }
        
        // 特别处理有效期起始日字段，确保能正确提取日期信息
        if (!currentPlan.validityStartDate || currentPlan.validityStartDate === '有效期起始日' || currentPlan.validityStartDate === '有 效 期 起 始 日') {
          // 如果有效期起始日字段为空或只包含标签，尝试从原始行中提取
          const validityStartDateMatch = originalLine.match(/有效期起始日[^│｜]*?([^│｜\n]+)/);
          if (validityStartDateMatch) {
            currentPlan.validityStartDate = validityStartDateMatch[1].trim();
            console.log('从原始行提取有效期起始日:', currentPlan.validityStartDate);
          }
        }
        
        // 特别处理有效期起始日字段，确保只提取有效期起始日的值，不包含其他字段
        if (currentPlan.validityStartDate && currentPlan.validityStartDate.includes('有效期截止日')) {
          // 如果有效期起始日字段包含了"有效期截止日"，说明解析错误，需要重新提取
          const validityStartDateMatch = originalLine.match(/有效期起始日[^│｜]*?([^│｜\n]+?)(?=有效期截止日|$)/);
          if (validityStartDateMatch) {
            currentPlan.validityStartDate = validityStartDateMatch[1].trim();
            console.log('重新提取有效期起始日:', currentPlan.validityStartDate);
          }
        }
        
        // 特别处理有效期截止日字段，确保能正确提取日期信息
        if (!currentPlan.validityEndDate || currentPlan.validityEndDate === '有效期截止日' || currentPlan.validityEndDate === '有 效 期 截 止 日') {
          // 如果有效期截止日字段为空或只包含标签，尝试从原始行中提取
          const validityEndDateMatch = originalLine.match(/有效期截止日[^│｜]*?([^│｜\n]+)/);
          if (validityEndDateMatch) {
            currentPlan.validityEndDate = validityEndDateMatch[1].trim();
            console.log('从原始行提取有效期截止日:', currentPlan.validityEndDate);
          }
        }
        
        console.log('解析表格行数据:', {
          eventDate: currentPlan.eventDate,
          latestAnnouncementDate: currentPlan.latestAnnouncementDate,
          eventProcess: currentPlan.eventProcess,
          planType: currentPlan.planType,
          stockSource: currentPlan.stockSource,
          validityPeriod: currentPlan.validityPeriod,
          validityStartDate: currentPlan.validityStartDate,
          validityEndDate: currentPlan.validityEndDate
        });
      } else {
        // 备用解析方法：使用正则表达式
        console.log('使用备用解析方法');
        // 尝试从原始行中提取日期
        const dateMatches = originalLine.match(/(\d{4}-\d{2}-\d{2})/g);
        if (dateMatches && dateMatches.length > 0) {
          currentPlan.eventDate = dateMatches[0];
          console.log('通过正则表达式提取发生日期:', currentPlan.eventDate);
          
          if (dateMatches.length > 1) {
            currentPlan.latestAnnouncementDate = dateMatches[1];
            console.log('通过正则表达式提取最新公告日期:', currentPlan.latestAnnouncementDate);
          }
        }
        
        // 尝试提取事件进程
        const eventProcessMatch = originalLine.match(/(?:事件进程|事 件 进 程)\s*[:：]?\s*([^│｜\n]+?)(?=激励模式|$)/);
        if (eventProcessMatch) {
          currentPlan.eventProcess = eventProcessMatch[1].trim();
          console.log('通过正则表达式提取事件进程:', currentPlan.eventProcess);
        }
        
        // 尝试提取激励模式
        const planTypeMatch = originalLine.match(/(?:激励模式|激 励 模 式)\s*[:：]?\s*([^│｜\n]+)/);
        if (planTypeMatch) {
          currentPlan.planType = planTypeMatch[1].trim();
          console.log('通过正则表达式提取激励模式:', currentPlan.planType);
        }
        
        // 尝试提取股票来源
        const stockSourceMatch = originalLine.match(/(?:股票来源|股 票 来 源)\s*[:：]?\s*([^│｜\n]+?)(?=有效期\(年\)|$)/);
        if (stockSourceMatch) {
          currentPlan.stockSource = stockSourceMatch[1].trim();
          console.log('通过正则表达式提取股票来源:', currentPlan.stockSource);
        }
        
        // 尝试提取有效期(年)
        const validityPeriodMatch = originalLine.match(/(?:有效期\(年\)|有 效 期 \(年\))\s*[:：]?\s*([^│｜\n]+)/);
        if (validityPeriodMatch) {
          currentPlan.validityPeriod = validityPeriodMatch[1].trim();
          console.log('通过正则表达式提取有效期(年):', currentPlan.validityPeriod);
        }
        
        // 尝试提取有效期起始日
        const validityStartDateMatch = originalLine.match(/(?:有效期起始日|有 效 期 起 始 日)\s*[:：]?\s*([^│｜\n]+?)(?=有效期截止日|$)/);
        if (validityStartDateMatch) {
          currentPlan.validityStartDate = validityStartDateMatch[1].trim();
          console.log('通过正则表达式提取有效期起始日:', currentPlan.validityStartDate);
        }
        
        // 尝试提取有效期截止日
        const validityEndDateMatch = originalLine.match(/(?:有效期截止日|有 效 期 截 止 日)\s*[:：]?\s*([^│｜\n]+)/);
        if (validityEndDateMatch) {
          currentPlan.validityEndDate = validityEndDateMatch[1].trim();
          console.log('通过正则表达式提取有效期截止日:', currentPlan.validityEndDate);
        }
        
        // 如果仍然没有事件进程，尝试从cleanedLine中提取
        if (!currentPlan.eventProcess) {
          const cleanedEventProcessMatch = cleanedLine.match(/(?:事件进程|事 件 进 程)\s*[:：]?\s*([^│｜\n]+?)(?=激励模式|$)/);
          if (cleanedEventProcessMatch) {
            currentPlan.eventProcess = cleanedEventProcessMatch[1].trim();
            console.log('通过清理后行提取事件进程:', currentPlan.eventProcess);
          }
        }
        
        // 如果仍然没有激励模式，尝试从cleanedLine中提取
        if (!currentPlan.planType) {
          const cleanedPlanTypeMatch = cleanedLine.match(/(?:激励模式|激 励 模 式)\s*[:：]?\s*([^│｜\n]+)/);
          if (cleanedPlanTypeMatch) {
            currentPlan.planType = cleanedPlanTypeMatch[1].trim();
            console.log('通过清理后行提取激励模式:', currentPlan.planType);
          }
        }
        
        // 如果仍然没有股票来源，尝试从cleanedLine中提取
        if (!currentPlan.stockSource) {
          const cleanedStockSourceMatch = cleanedLine.match(/(?:股票来源|股 票 来 源)\s*[:：]?\s*([^│｜\n]+?)(?=有效期\(年\)|$)/);
          if (cleanedStockSourceMatch) {
            currentPlan.stockSource = cleanedStockSourceMatch[1].trim();
            console.log('通过清理后行提取股票来源:', currentPlan.stockSource);
          }
        }
        
        // 如果仍然没有有效期(年)，尝试从cleanedLine中提取
        if (!currentPlan.validityPeriod) {
          const cleanedValidityPeriodMatch = cleanedLine.match(/(?:有效期\(年\)|有 效 期 \(年\))\s*[:：]?\s*([^│｜\n]+)/);
          if (cleanedValidityPeriodMatch) {
            currentPlan.validityPeriod = cleanedValidityPeriodMatch[1].trim();
            console.log('通过清理后行提取有效期(年):', currentPlan.validityPeriod);
          }
        }
        
        // 如果仍然没有有效期起始日，尝试从cleanedLine中提取
        if (!currentPlan.validityStartDate) {
          const cleanedValidityStartDateMatch = cleanedLine.match(/(?:有效期起始日|有 效 期 起 始 日)\s*[:：]?\s*([^│｜\n]+?)(?=有效期截止日|$)/);
          if (cleanedValidityStartDateMatch) {
            currentPlan.validityStartDate = cleanedValidityStartDateMatch[1].trim();
            console.log('通过清理后行提取有效期起始日:', currentPlan.validityStartDate);
          }
        }
        
        // 如果仍然没有有效期截止日，尝试从cleanedLine中提取
        if (!currentPlan.validityEndDate) {
          const cleanedValidityEndDateMatch = cleanedLine.match(/(?:有效期截止日|有 效 期 截 止 日)\s*[:：]?\s*([^│｜\n]+)/);
          if (cleanedValidityEndDateMatch) {
            currentPlan.validityEndDate = cleanedValidityEndDateMatch[1].trim();
            console.log('通过清理后行提取有效期截止日:', currentPlan.validityEndDate);
          }
        }
      }
      
      continue;
    }
    
    // 如果当前有计划，继续解析其他字段
    if (currentPlan) {
      // 解析事件进程
      if (cleanedLine.includes('事件进程') || cleanedLine.includes('事 件 进 程')) {
        const eventProcessMatch = cleanedLine.match(/事件进程\s*[:：]?\s*([^\n]+?)(?=激励模式|$)/) || cleanedLine.match(/事 件 进 程\s*[:：]?\s*([^\n]+?)(?=激励模式|$)/);
        if (eventProcessMatch) {
          currentPlan.eventProcess = eventProcessMatch[1].replace(/^[│｜]+|[│｜]+$/g, '').trim();
        } else {
          // 处理在同一行的情况
          const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
          if (parts.length >= 2) {
            // 确保只取事件进程的值，不包含激励模式
            let eventProcessValue = parts[1];
            if (eventProcessValue && eventProcessValue.includes('激励模式')) {
              // 如果包含了激励模式，只取激励模式之前的部分
              const eventProcessOnly = eventProcessValue.split('激励模式')[0].trim();
              currentPlan.eventProcess = eventProcessOnly;
            } else {
              currentPlan.eventProcess = eventProcessValue;
            }
          }
        }
        console.log('解析事件进程:', currentPlan.eventProcess);
      }
      
      // 解析激励模式
      if (cleanedLine.includes('激励模式') || cleanedLine.includes('激 励 模 式')) {
        const planTypeMatch = cleanedLine.match(/激励模式\s*[:：]?\s*([^\n]+)/) || cleanedLine.match(/激 励 模 式\s*[:：]?\s*([^\n]+)/);
        if (planTypeMatch) {
          currentPlan.planType = planTypeMatch[1].replace(/^[│｜]+|[│｜]+$/g, '').trim();
        } else {
          // 处理在同一行的情况
          const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
          if (parts.length >= 4) {
            currentPlan.planType = parts[3];
          }
        }
        console.log('解析激励模式:', currentPlan.planType);
      }
      
      // 解析股票来源
      if (cleanedLine.includes('股票来源') || cleanedLine.includes('股 票 来 源')) {
        const stockSourceMatch = cleanedLine.match(/股票来源\s*[:：]?\s*([^\n]+?)(?=有效期\(年\)|$)/) || cleanedLine.match(/股 票 来 源\s*[:：]?\s*([^\n]+?)(?=有效期\(年\)|$)/);
        if (stockSourceMatch) {
          currentPlan.stockSource = stockSourceMatch[1].replace(/^[│｜]+|[│｜]+$/g, '').trim();
        } else {
          // 处理在同一行的情况
          const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
          if (parts.length >= 5) {
            // 确保只取股票来源的值，不包含有效期(年)
            let stockSourceValue = parts[4];
            if (stockSourceValue && stockSourceValue.includes('有效期(年)')) {
              // 如果包含了有效期(年)，只取有效期(年)之前的部分
              const stockSourceOnly = stockSourceValue.split('有效期(年)')[0].trim();
              currentPlan.stockSource = stockSourceOnly;
            } else {
              currentPlan.stockSource = stockSourceValue;
            }
          }
        }
        console.log('解析股票来源:', currentPlan.stockSource);
      }
      
      // 解析有效期(年)
      if (cleanedLine.includes('有效期(年)') || cleanedLine.includes('有 效 期 (年)')) {
        const validityPeriodMatch = cleanedLine.match(/有效期\(年\)\s*[:：]?\s*([^\n]+)/) || cleanedLine.match(/有 效 期 \(年\)\s*[:：]?\s*([^\n]+)/);
        if (validityPeriodMatch) {
          currentPlan.validityPeriod = validityPeriodMatch[1].replace(/^[│｜]+|[│｜]+$/g, '').trim();
        } else {
          // 处理在同一行的情况
          const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
          if (parts.length >= 6) {
            currentPlan.validityPeriod = parts[5];
          }
        }
        console.log('解析有效期(年):', currentPlan.validityPeriod);
      }
      
      // 解析有效期起始日
      if (cleanedLine.includes('有效期起始日') || cleanedLine.includes('有 效 期 起 始 日')) {
        const validityStartDateMatch = cleanedLine.match(/有效期起始日\s*[:：]?\s*([^\n]+?)(?=有效期截止日|$)/) || cleanedLine.match(/有 效 期 起 始 日\s*[:：]?\s*([^\n]+?)(?=有效期截止日|$)/);
        if (validityStartDateMatch) {
          currentPlan.validityStartDate = validityStartDateMatch[1].replace(/^[│｜]+|[│｜]+$/g, '').trim();
        } else {
          // 处理在同一行的情况
          const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
          if (parts.length >= 7) {
            // 确保只取有效期起始日的值，不包含有效期截止日
            let validityStartDateValue = parts[6];
            if (validityStartDateValue && validityStartDateValue.includes('有效期截止日')) {
              // 如果包含了有效期截止日，只取有效期截止日之前的部分
              const validityStartDateOnly = validityStartDateValue.split('有效期截止日')[0].trim();
              currentPlan.validityStartDate = validityStartDateOnly;
            } else {
              currentPlan.validityStartDate = validityStartDateValue;
            }
          }
        }
        console.log('解析有效期起始日:', currentPlan.validityStartDate);
      }
      
      // 解析有效期截止日
      if (cleanedLine.includes('有效期截止日') || cleanedLine.includes('有 效 期 截 止 日')) {
        const validityEndDateMatch = cleanedLine.match(/有效期截止日\s*[:：]?\s*([^\n]+)/) || cleanedLine.match(/有 效 期 截 止 日\s*[:：]?\s*([^\n]+)/);
        if (validityEndDateMatch) {
          currentPlan.validityEndDate = validityEndDateMatch[1].replace(/^[│｜]+|[│｜]+$/g, '').trim();
        } else {
          // 处理在同一行的情况
          const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
          if (parts.length >= 8) {
            currentPlan.validityEndDate = parts[7];
          }
        }
        console.log('解析有效期截止日:', currentPlan.validityEndDate);
      }
      
      // 解析方案说明
      if (cleanedLine.includes('方案说明') || cleanedLine.includes('方 案 说 明')) {
        const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
        if (parts.length >= 2) {
          currentPlan.planDescription = parts[1];
        } else {
          currentPlan.planDescription = line.replace(/方案说明\s*[:：]?\s*/, '').replace(/方 案 说 明\s*[:：]?\s*/, '').trim();
        }
        console.log('解析方案说明开始:', currentPlan.planDescription);
        
        // 继续读取下几行作为方案说明的一部分
        let j = i + 1;
        while (j < lines.length && lines[j].trim().length > 0 && 
               !lines[j].match(/^(价格确定方法|价 格 确 定 方 法|行权条件说明|行 权 条 件 说 明|进展说明|进 展 说 明)/) &&
               !(lines[j].includes('发生日期') || lines[j].includes('发 生 日 期'))) {
          if (!lines[j].includes('├') && !lines[j].includes('┤') && !lines[j].includes('┼') && 
              !lines[j].includes('└') && !lines[j].includes('┘') && !lines[j].includes('┌') && 
              !lines[j].includes('┐')) {
            // 清理行内容，去除竖线和多余空格
            const cleanLine = lines[j].replace(/^[│｜]+|[│｜]+$/g, '').trim();
            if (cleanLine) {
              currentPlan.planDescription += '\n' + cleanLine;
              console.log('追加方案说明内容:', cleanLine);
            }
          }
          j++;
        }
        i = j - 1; // 更新主循环索引
        console.log('完整方案说明:', currentPlan.planDescription);
      }
      
      // 解析价格确定方法
      if (cleanedLine.includes('价格确定方法') || cleanedLine.includes('价 格 确 定 方 法')) {
        const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
        if (parts.length >= 2) {
          currentPlan.priceDeterminationMethod = parts[1];
        } else {
          currentPlan.priceDeterminationMethod = line.replace(/价格确定方法\s*[:：]?\s*/, '').replace(/价 格 确 定 方 法\s*[:：]?\s*/, '').trim();
        }
        console.log('解析价格确定方法开始:', currentPlan.priceDeterminationMethod);
        
        // 继续读取下几行作为价格确定方法的一部分
        let j = i + 1;
        while (j < lines.length && lines[j].trim().length > 0 && 
               !lines[j].match(/^(行权条件说明|行 权 条 件 说 明|进展说明|进 展 说 明)/) &&
               !(lines[j].includes('发生日期') || lines[j].includes('发 生 日 期'))) {
          if (!lines[j].includes('├') && !lines[j].includes('┤') && !lines[j].includes('┼') && 
              !lines[j].includes('└') && !lines[j].includes('┘') && !lines[j].includes('┌') && 
              !lines[j].includes('┐')) {
            // 清理行内容，去除竖线和多余空格
            const cleanLine = lines[j].replace(/^[│｜]+|[│｜]+$/g, '').trim();
            if (cleanLine) {
              currentPlan.priceDeterminationMethod += '\n' + cleanLine;
              console.log('追加价格确定方法内容:', cleanLine);
            }
          }
          j++;
        }
        i = j - 1; // 更新主循环索引
        console.log('完整价格确定方法:', currentPlan.priceDeterminationMethod);
      }
      
      // 解析行权条件说明
      if (cleanedLine.includes('行权条件说明') || cleanedLine.includes('行 权 条 件 说 明')) {
        const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
        if (parts.length >= 2) {
          currentPlan.exerciseConditionDescription = parts[1];
        } else {
          currentPlan.exerciseConditionDescription = line.replace(/行权条件说明\s*[:：]?\s*/, '').replace(/行 权 条 件 说 明\s*[:：]?\s*/, '').trim();
        }
        console.log('解析行权条件说明开始:', currentPlan.exerciseConditionDescription);
        
        // 继续读取下几行作为行权条件说明的一部分
        let j = i + 1;
        while (j < lines.length && lines[j].trim().length > 0 && 
               !(lines[j].startsWith('进展说明') || lines[j].startsWith('进 展 说 明')) &&
               !(lines[j].includes('发生日期') || lines[j].includes('发 生 日 期'))) {
          if (!lines[j].includes('├') && !lines[j].includes('┤') && !lines[j].includes('┼') && 
              !lines[j].includes('└') && !lines[j].includes('┘') && !lines[j].includes('┌') && 
              !lines[j].includes('┐')) {
            // 清理行内容，去除竖线和多余空格
            const cleanLine = lines[j].replace(/^[│｜]+|[│｜]+$/g, '').trim();
            if (cleanLine) {
              currentPlan.exerciseConditionDescription += '\n' + cleanLine;
              console.log('追加行权条件说明内容:', cleanLine);
            }
          }
          j++;
        }
        i = j - 1; // 更新主循环索引
        console.log('完整行权条件说明:', currentPlan.exerciseConditionDescription);
      }
      
      // 解析进展说明
      if (cleanedLine.includes('进展说明') || cleanedLine.includes('进 展 说 明')) {
        const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
        if (parts.length >= 2) {
          currentPlan.progressDescription = parts[1];
        } else {
          currentPlan.progressDescription = line.replace(/进展说明\s*[:：]?\s*/, '').replace(/进 展 说 明\s*[:：]?\s*/, '').trim();
        }
        console.log('解析进展说明开始:', currentPlan.progressDescription);
        
        // 继续读取下几行作为进展说明的一部分
        let j = i + 1;
        while (j < lines.length && lines[j].trim().length > 0 && 
               !(lines[j].includes('发生日期') || lines[j].includes('发 生 日 期')) && !lines[j].startsWith('┌') &&
               !(lines[j].includes('最新公告日期') || lines[j].includes('最 新 公 告 日 期'))) {
          if (!lines[j].includes('├') && !lines[j].includes('┤') && !lines[j].includes('┼') && 
              !lines[j].includes('└') && !lines[j].includes('┘') && !lines[j].includes('┌') && 
              !lines[j].includes('┐')) {
            // 清理行内容，去除竖线和多余空格
            const cleanLine = lines[j].replace(/^[│｜]+|[│｜]+$/g, '').trim();
            if (cleanLine) {
              currentPlan.progressDescription += '\n' + cleanLine;
              console.log('追加进展说明内容:', cleanLine);
            }
          }
          j++;
        }
        i = j - 1; // 更新主循环索引
        console.log('完整进展说明:', currentPlan.progressDescription);
      }
      
      // 解析授予日期
      if (cleanedLine.includes('授予日期') || cleanedLine.includes('授 予 日 期')) {
        const grantDateMatch = cleanedLine.match(/授予日期\s*[:：]?\s*(\d{4}-\d{2}-\d{2})/) || cleanedLine.match(/授 予 日 期\s*[:：]?\s*(\d{4}-\d{2}-\d{2})/);
        if (grantDateMatch) {
          currentPlan.grantDate = grantDateMatch[1];
        } else {
          // 处理在同一行的情况
          const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
          if (parts.length >= 2) {
            const dateMatch = parts[1].match(/(\d{4}-\d{2}-\d{2})/);
            if (dateMatch) {
              currentPlan.grantDate = dateMatch[1];
            }
          }
        }
        console.log('解析授予日期:', currentPlan.grantDate);
      }
      
      // 解析行权价格
      if (cleanedLine.includes('行权价格') || cleanedLine.includes('行 权 价 格')) {
        const exercisePriceMatch = cleanedLine.match(/行权价格\s*[:：]?\s*(.*)/) || cleanedLine.match(/行 权 价 格\s*[:：]?\s*(.*)/);
        if (exercisePriceMatch) {
          currentPlan.exercisePrice = exercisePriceMatch[1];
        } else {
          // 处理在同一行的情况
          const parts = line.split(/[│｜]/).map(p => p.trim()).filter(p => p);
          if (parts.length >= 4) {
            currentPlan.exercisePrice = parts[3];
          }
        }
        console.log('解析行权价格:', currentPlan.exercisePrice);
      }
    }
  }
  
  // 保存最后一个计划
  if (currentPlan) {
    console.log('保存最后一个计划:', currentPlan);
    // 从方案说明中提取总股数和占比
    if (currentPlan.planDescription) {
      const totalSharesMatch = currentPlan.planDescription.match(/总额度为([\d.]+万?股)/);
      if (totalSharesMatch) {
        currentPlan.totalShares = totalSharesMatch[1];
      }
      
      const totalRatioMatch = currentPlan.planDescription.match(/占.*?股本总额的([\d.]+%)/);
      if (totalRatioMatch) {
        currentPlan.totalRatio = totalRatioMatch[1];
      }
    }
    // 设置默认计划名称
    if (!currentPlan.planName) {
      currentPlan.planName = `股权激励计划`;
    }
    plans.push(currentPlan);
    console.log(`已添加最后一个方案，总方案数: ${plans.length}`);
  }
  
  console.log(`解析完成，共找到 ${plans.length} 个方案`);
  
  // 为每个计划设置名称并进一步清理详细信息
  plans.forEach((plan, index) => {
    if (!plan.planName) {
      plan.planName = `股权激励计划${index + 1}`;
    }
    
    console.log(`处理第${index + 1}个方案:`, plan);
    
    // 进一步清理详细信息字段，去除多余的空格、换行和竖线符号
    const cleanText = (text: string) => {
      if (!text) return text;
      return text
        .replace(/[│｜]/g, '') // 去除所有竖线符号
        .replace(/\s+/g, ' ') // 将多个连续空格替换为单个空格
        .trim() // 去除首尾空格
        .replace(/([^\n])\n([^\n])/g, '$1 $2') // 将单个换行符替换为空格（连接行）
        .replace(/\n{2,}/g, '\n'); // 将多个连续换行符合并为单个换行符
    };
    
    // 清理股票来源字段
    if (plan.stockSource) {
      plan.stockSource = plan.stockSource.replace(/[│｜]/g, '').trim();
    }
    
    // 清理所有字段
    Object.keys(plan).forEach(key => {
      if (typeof plan[key] === 'string') {
        plan[key] = cleanText(plan[key]);
      }
    });
              
    // 特别处理股票来源字段
    if (plan.stockSource) {
      plan.stockSource = plan.stockSource.replace(/[│｜]/g, '').trim();
    }
    
    console.log(`清理后第${index + 1}个方案:`, plan);
  });
  
  return { plans };
};
