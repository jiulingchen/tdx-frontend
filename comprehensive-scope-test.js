// 测试数据1：您提供的表格格式
const testData1 = `｜经营范围        ｜吸收公众存款；发放短期、中期和长期贷款；办理国内外结算；办理票据承兑与贴现；发行金融债券；代理发行、｜
｜                ｜代理兑付、承销政府债券；买卖政府债券、金融债券；从事同业拆借；买卖、代理买卖外汇；从事银行卡业务；提｜
｜                ｜供信用证服务及担保；代理收付款项及代理保险业务；提供保管箱服务；结汇、售汇业务；离岸银行业务；资产托｜
｜                ｜管业务；办理黄金业务；财务顾问、资信调查、咨询、见证业务；经有关监管机构批准的其他业务。            ｜
├────────┼──────────────────────────────────────────────────┤`;

// 测试数据2：单行格式
const testData2 = `｜经营范围        ｜吸收公众存款；发放短期、中期和长期贷款；办理国内外结算；办理票据承兑与贴现；发行金融债券；代理发行、代理兑付、承销政府债券；买卖政府债券、金融债券；从事同业拆借；买卖、代理买卖外汇；从事银行卡业务；提供信用证服务及担保；代理收付款项及代理保险业务；提供保管箱服务；结汇、售汇业务；离岸银行业务；资产托管业务；办理黄金业务；财务顾问、资信调查、咨询、见证业务；经有关监管机构批准的其他业务。｜
├────────┼──────────────────────────────────────────────────┤`;

// 测试数据3：包含其他字段的完整表格
const testData3 = `｜基本资料        ｜华夏银行股份有限公司                                                                    ｜
├────────┼──────────────────────────────────────────────────┤
｜经营范围        ｜吸收公众存款；发放短期、中期和长期贷款；办理国内外结算；办理票据承兑与贴现；发行金融债券；代理发行、｜
｜                ｜代理兑付、承销政府债券；买卖政府债券、金融债券；从事同业拆借；买卖、代理买卖外汇；从事银行卡业务；提｜
｜                ｜供信用证服务及担保；代理收付款项及代理保险业务；提供保管箱服务；结汇、售汇业务；离岸银行业务；资产托｜
｜                ｜管业务；办理黄金业务；财务顾问、资信调查、咨询、见证业务；经有关监管机构批准的其他业务。            ｜
├────────┼──────────────────────────────────────────────────┤
｜主营业务        ｜公司银行业务、个人银行业务、资金业务等                                                  ｜
├────────┼──────────────────────────────────────────────────┤`;

function isBorder(line) {
  return /[┌┬┐├┼┤└┴┘─]+/.test(line);
}

// 改进的解析函数
function parseScopeFromTableFormat(section) {
  // 检查是否是表格格式
  if (!section.includes('｜') || !section.includes('经营范围')) {
    return '';
  }
  
  const lines = section.split(/\r\n|\n/);
  let result = '';
  let collecting = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // 跳过边框线
    if (isBorder(line)) {
      continue;
    }
    
    // 如果包含经营范围标签，开始收集
    if (line.includes('经营范围')) {
      collecting = true;
      // 提取第一行的内容（经营范围后的部分）
      const match = line.match(/｜\s*经营范围\s*｜\s*(.*?)\s*｜/);
      if (match && match[1]) {
        result += match[1];
      }
      continue;
    }
    
    // 如果正在收集且行包含竖线符号
    if (collecting && line.includes('｜')) {
      // 检查是否是下一个字段（非空的第二列），如果是则停止收集
      const parts = line.split('｜').map(part => part.trim());
      if (parts.length >= 3) {
        // 检查第二列是否有内容（非空且不是只有空格）
        const secondColumn = parts[1] || '';
        if (secondColumn.trim() !== '' && secondColumn.trim() !== '                ') {
          // 如果第二列有实际内容，说明是下一个字段，停止收集
          break;
        }
      }
      
      // 提取内容部分（第三列）
      if (parts.length >= 3) {
        const content = parts[2] || '';
        result += content;
      }
    }
    
    // 如果遇到边框线或其他主要字段，停止收集
    if (line.includes('├') || line.includes('└') || line.includes('┌') || line.includes('┼') || 
        line.includes('主营业务') || line.includes('公司简介') || line.includes('历史介绍')) {
      break;
    }
  }
  
  // 清理结果
  if (result) {
    result = result
      .replace(/[│｜|]/g, '')  // 移除所有类型的竖线符号
      .replace(/\s+/g, '')     // 移除所有空格
      .trim();
  }
  
  return result;
}

// 预期结果
const expected = '吸收公众存款；发放短期、中期和长期贷款；办理国内外结算；办理票据承兑与贴现；发行金融债券；代理发行、代理兑付、承销政府债券；买卖政府债券、金融债券；从事同业拆借；买卖、代理买卖外汇；从事银行卡业务；提供信用证服务及担保；代理收付款项及代理保险业务；提供保管箱服务；结汇、售汇业务；离岸银行业务；资产托管业务；办理黄金业务；财务顾问、资信调查、咨询、见证业务；经有关监管机构批准的其他业务。';

console.log('=== 测试数据1（您提供的格式） ===');
const result1 = parseScopeFromTableFormat(testData1);
console.log('解析结果:', result1);
console.log('是否匹配:', result1 === expected);

console.log('\n=== 测试数据2（单行格式） ===');
const result2 = parseScopeFromTableFormat(testData2);
console.log('解析结果:', result2);
console.log('是否匹配:', result2 === expected);

console.log('\n=== 测试数据3（完整表格） ===');
const result3 = parseScopeFromTableFormat(testData3);
console.log('解析结果:', result3);
console.log('是否匹配:', result3 === expected);