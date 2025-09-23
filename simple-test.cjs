// 简单测试风险预警解析器
function parseRiskWarning(content) {
  if (!content || typeof content !== 'string') {
    return null;
  }

  try {
    // 初始化结果对象
    const result = {
      content: content,
      categories: [],
      indicators: {
        headers: ['指标名称', '当前值', '风险等级'],
        rows: []
      },
      summary: [],
      reminders: [],
      rawContent: content
    };

    // 按行分割内容
    const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');

    // 查找风险类别 - 特别处理示例格式
    const categories = [];
    
    // 查找以【】标记的标题和内容
    let currentCategory = null;
    let currentDetails = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // 匹配【标题】格式，排除类似章节标题的行
      const headerMatch = line.match(/^【([^】]+)】(.*)$/);
      if (headerMatch) {
        // 检查是否为章节标题（以数字开头）
        const title = headerMatch[1].trim();
        if (/^\d+[.．、]/.test(title)) {
          // 这是章节标题，跳过
          continue;
        }
        
        // 如果已有分类，保存之前的分类
        if (currentCategory) {
          const level = currentDetails.some(detail => detail.includes('暂无数据')) ? 'low' : 'medium';
          categories.push({
            name: currentCategory,
            type: 'regulatory', // 默认为监管类型
            level: level,
            description: currentDetails.join(' ') || '暂无详细信息',
            details: currentDetails
          });
        }
        
        // 开始新的分类
        currentCategory = title;
        // 如果同一行还有内容，添加到详情中
        if (headerMatch[2].trim()) {
          currentDetails = [headerMatch[2].trim()];
        } else {
          currentDetails = [];
        }
        continue;
      }
      
      // 如果有当前分类，添加详情
      if (currentCategory && line) {
        currentDetails.push(line);
      }
    }
    
    // 保存最后一个分类
    if (currentCategory) {
      const level = currentDetails.some(detail => detail.includes('暂无数据')) ? 'low' : 'medium';
      categories.push({
        name: currentCategory,
        type: 'regulatory',
        level: level,
        description: currentDetails.join(' ') || '暂无详细信息',
        details: currentDetails
      });
    }
    
    result.categories = categories;
    return result;
  } catch (error) {
    console.error('解析风险提示数据时出错:', error);
    return null;
  }
}

// 测试数据
const testData = "\r\n【监管问询】\r\n暂无数据\r\n\r\n【违规稽查】\r\n暂无数据\r\n\r\n【特别处理】\r\n暂无数据";

console.log("测试数据:");
console.log(JSON.stringify(testData));
console.log("\n解析结果:");
const result = parseRiskWarning(testData);
console.log(JSON.stringify(result, null, 2));