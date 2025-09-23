const fs = require('fs');

// 读取解析器文件
const parserCode = fs.readFileSync('./src/modules/market/riskWarningParser.ts', 'utf8');

// 简化的测试函数
function parseRiskWarning(content) {
  if (!content || typeof content !== 'string') {
    return null;
  }

  try {
    // 初始化结果对象
    const result = {
      categories: [],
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
      
      // 匹配【标题】格式
      const headerMatch = line.match(/^【([^】]+)】$/);
      if (headerMatch) {
        // 忽略类似"4.风险提示"这样的编号标题
        const headerText = headerMatch[1];
        if (/^\d+[.．、]/.test(headerText)) {
          continue;
        }
        
        // 如果已有分类，保存之前的分类
        if (currentCategory) {
          const level = currentDetails.some(detail => detail.includes('暂无数据')) ? 'low' : 'medium';
          categories.push({
            name: currentCategory,
            level: level,
            description: currentDetails.join(' ') || '暂无详细信息',
            details: currentDetails
          });
        }
        
        // 开始新的分类
        currentCategory = headerText;
        currentDetails = [];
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
        level: level,
        description: currentDetails.join(' ') || '暂无详细信息',
        details: currentDetails
      });
    }
    
    result.categories = categories;
    return result;
  } catch (error) {
    console.error('解析错误:', error);
    return null;
  }
}

// 测试示例数据
const testData = "【4.风险提示】\r\n【监管问询】\r\n暂无数据\r\n\r\n【违规稽查】\r\n暂无数据\r\n\r\n【特别处理】\r\n暂无数据\r\n";

console.log('测试数据:');
console.log(testData);

const result = parseRiskWarning(testData);

console.log('\n解析结果:');
console.log(JSON.stringify(result, null, 2));