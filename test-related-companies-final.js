// 测试关联企业经营状况解析器
const fs = require('fs');
const path = require('path');

// 读取解析器文件
const parserPath = path.join(__dirname, 'src/modules/market/parsers/businessAnalysisParser.ts');
const parserContent = fs.readFileSync(parserPath, 'utf8');

// 提取parseRelatedCompaniesTable函数
const functionMatch = parserContent.match(/function parseRelatedCompaniesTable\([^}]+\)\s*\{[\s\S]*?\n\}/);
if (!functionMatch) {
  console.error('❌ 无法找到parseRelatedCompaniesTable函数');
  process.exit(1);
}

// 创建测试环境
const testContent = `
【4.关联企业经营状况】
【截止日期】2025-06-30
关联企业名称                                      营业收入(元)                    净利润(元)                    总资产(元)
─────────────────────────────────────────────────────────────
青海南玻新能源科技有限公司                          226.4151万                    -657.133万                     42.8372亿
广西南玻新能源材料科技有限公司                        4.7685亿                   1156.9033万                     24.4103亿
东莞南玻太阳能玻璃有限公司                            4.6702亿                  -1216.8067万                     16.8909亿
宜昌南玻硅材料有限公司                             2986.0483万                  -6304.1358万                     15.1596亿
清远南玻节能新材料有限公司                            1.9999亿                   2134.0598万                     14.3167亿
吴江南玻玻璃有限公司                                  1.6209亿                  -3848.5795万                     13.6142亿
天津南玻节能玻璃有限公司                              4.8227亿                   4831.3062万                     10.9792亿
吴江南玻华东工程玻璃有限公司                          4.0725亿                   3217.1344万                     10.1474亿
安徽南玻硅谷明都矿业发展有限公司                    278.6881万                  -2871.1277万                       9.128亿
东莞南玻工程玻璃有限公司                              3.8433亿                   5290.7541万                      9.1219亿
河北南玻玻璃有限公司                                  3.3112亿                  -1027.4721万                      8.9417亿
宜昌南玻显示器件有限公司                                1.66亿                    698.8574万                      7.8018亿
咸宁南玻节能玻璃有限公司                              3.2349亿                    2767.437万                      7.4209亿
四川南玻节能玻璃有限公司                              2.9885亿                   2815.0587万                      7.1254亿
肇庆南玻节能玻璃有限公司                              2.5191亿                   1782.3588万                       6.576亿
河北视窗玻璃有限公司                               6151.3438万                  -1482.1011万                      5.9615亿
宜昌南玻光电玻璃有限公司                           5863.4203万                   -1283.107万                      5.1772亿
东莞南玻光伏科技有限公司                           7343.6817万                   -877.2283万                       5.106亿
南玻（香港）投资有限公司                              1.4803亿                   1106.7216万                      2.9225亿
安徽南玻光伏能源有限公司                           1271.5052万                    782.6853万                      1.1405亿
─────────────────────────────────────────────────────────────
`;

// 模拟解析器函数
function parseRelatedCompaniesTable(content) {
  try {
    console.log('🔍 parseRelatedCompaniesTable 开始解析');
    
    // 查找【4.关联企业经营状况】部分
    let sectionContent = '';
    
    // 使用更精确的匹配策略
    const sectionStartIndex = content.indexOf('【4.关联企业经营状况】');
    if (sectionStartIndex === -1) {
      console.log('❌ 未找到【4.关联企业经营状况】');
      return null;
    }
    
    console.log('✅ 找到【4.关联企业经营状况】，位置:', sectionStartIndex);
    
    // 查找【4.关联企业经营状况】的实际内容位置
    // 由于数据结构中【4.关联企业经营状况】后面是目录，实际内容在更后面
    let actualContentStart = -1;
    
    // 方法1: 查找【4.关联企业经营状况】后面第一个包含表格数据的位置
    const afterTitle = content.substring(sectionStartIndex + '【4.关联企业经营状况】'.length);
    
    // 查找【截止日期】或表格标题
    const datePatternMatch = afterTitle.match(/【截止日期】/);
    const tableHeaderMatch = afterTitle.match(/关联企业名称/);
    
    if (datePatternMatch) {
      actualContentStart = sectionStartIndex + '【4.关联企业经营状况】'.length + datePatternMatch.index;
      console.log('🔍 通过【截止日期】找到实际内容位置:', actualContentStart);
    } else if (tableHeaderMatch) {
      actualContentStart = sectionStartIndex + '【4.关联企业经营状况】'.length + tableHeaderMatch.index;
      console.log('🔍 通过表格标题找到实际内容位置:', actualContentStart);
    } else {
      // 如果都没找到，使用原来的逻辑
      actualContentStart = sectionStartIndex + '【4.关联企业经营状况】'.length;
      console.log('🔍 使用默认内容位置:', actualContentStart);
    }
    
    console.log('🔍 实际内容开始位置前50字符:', content.substring(actualContentStart - 50, actualContentStart + 50));
    
    // 查找下一个【数字.】部分
    let nextSectionIndex = -1;
    const patterns = [
      /【5\./,
      /【6\./,
      /【7\./,
      /【8\./,
      /【9\./
    ];
    
    for (const pattern of patterns) {
      const match = content.substring(actualContentStart).match(pattern);
      if (match) {
        nextSectionIndex = content.indexOf(match[0], actualContentStart);
        break;
      }
    }
    
    console.log('🔍 下一个部分位置:', nextSectionIndex);
    
    if (nextSectionIndex === -1) {
      // 如果没有找到下一个部分，取到文件结尾
      sectionContent = content.substring(actualContentStart);
    } else {
      // 提取到下一个部分
      sectionContent = content.substring(actualContentStart, nextSectionIndex);
    }
    
    console.log('🔍 提取的关联企业经营状况内容长度:', sectionContent.length);
    console.log('🔍 内容前200字符:', sectionContent.substring(0, 200));
    
    if (!sectionContent || sectionContent.trim().length <= 10) {
      console.log('❌ 提取的内容太短或为空');
      return null;
    }
    
    // 提取截止日期
    const dateMatch = sectionContent.match(/【截止日期】(\d{4}-\d{2}-\d{2})/);
    const date = dateMatch ? dateMatch[1] : '';
    
    // 查找表格数据 - 使用多种方法
    let tableContent = '';
    let companies = [];
    
    console.log('🔍 查找分隔线...');
    // 方法1: 标准表格格式 - 直接查找分隔线后的内容
    const separatorIndex = sectionContent.indexOf('─────────────────────────────────────────────────────────────');
    console.log('🔍 分隔线位置:', separatorIndex);
    
    if (separatorIndex !== -1) {
      const afterSeparator = sectionContent.substring(separatorIndex + '─────────────────────────────────────────────────────────────'.length);
      const endSeparatorIndex = afterSeparator.indexOf('─────────────────────────────────────────────────────────────');
      console.log('🔍 结束分隔线位置:', endSeparatorIndex);
      
      if (endSeparatorIndex !== -1) {
        tableContent = afterSeparator.substring(0, endSeparatorIndex);
      } else {
        tableContent = afterSeparator;
      }
      console.log('🔍 提取的表格内容长度:', tableContent.length);
    } else {
      console.log('❌ 未找到分隔线');
    }
    
    // 如果还没有解析到公司数据，尝试从表格内容中解析
    if (companies.length === 0 && tableContent) {
      const lines = tableContent.split(/\r?\n/).filter(line => line.trim());
      
      for (const line of lines) {
        // 跳过分隔线
        if (line.includes('─') || line.includes('─')) {
          continue;
        }
        
        // 解析表格行数据 - 使用更宽松的分割方式
        const parts = line.split(/\s{2,}/).filter(part => part.trim());
        if (parts.length >= 4) {
          const name = parts[0] || '';
          const revenue = parts[1] || '';
          const profit = parts[2] || '';
          const totalAssets = parts[3] || '';
          
          companies.push({
            name,
            revenue,
            profit,
            totalAssets
          });
        }
      }
      console.log('🔍 从tableContent解析到公司数量:', companies.length);
    }
    
    if (companies.length > 0) {
      const result = {
        companies,
        summary: `截止${date}，共有${companies.length}家关联企业，主要涉及房地产开发业务`
      };
      console.log('✅ parseRelatedCompaniesTable 解析成功:', result);
      return result;
    }
    
    console.log('❌ parseRelatedCompaniesTable 最终未能解析出公司数据');
    return null;
  } catch (error) {
    console.error('❌ parseRelatedCompaniesTable 发生错误:', error);
    return null;
  }
}

// 运行测试
console.log('🧪 开始测试关联企业经营状况解析器');
console.log('📊 测试数据长度:', testContent.length);
console.log('📊 测试数据前200字符:', testContent.substring(0, 200));

const result = parseRelatedCompaniesTable(testContent);

if (result) {
  console.log('\n✅ 解析成功！');
  console.log('📈 解析结果:');
  console.log('- 企业数量:', result.companies.length);
  console.log('- 截止日期:', result.summary.match(/截止(\d{4}-\d{2}-\d{2})/)?.[1] || '未知');
  console.log('- 前3家企业:');
  result.companies.slice(0, 3).forEach((company, index) => {
    console.log(`  ${index + 1}. ${company.name}: 营收${company.revenue}, 净利润${company.profit}, 总资产${company.totalAssets}`);
  });
} else {
  console.log('\n❌ 解析失败！');
}
