#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 需要清理的文件列表
const filesToClean = [
  'src/modules/market/parsers/equityIncentiveParser.ts',
  'src/modules/market/capitalStructure.ts',
  'src/modules/market/parsers/index.ts',
  'src/modules/market/parsers/restrictedCirculationParser.ts',
  'src/modules/market/parsers/capitalChangesParser.ts',
  'src/modules/market/parsers/capitalStructureParser.ts',
  'src/components/Market/CapitalStructure/index.vue',
  'src/components/Market/CapitalStructure/RestrictedCirculationSection.vue',
  'src/components/Market/CapitalStructure/CapitalChangesSection.vue',
  'src/components/Market/CapitalStructure/CapitalStructureSection.vue',
  'src/modules/market/earningsPerShare.ts',
  'src/modules/market/latestTip/useEarningsPerShare.ts'
];

function cleanConsoleLogs(filePath) {
  try {
    const fullPath = path.resolve(filePath);
    if (!fs.existsSync(fullPath)) {
      console.log(`文件不存在: ${filePath}`);
      return;
    }

    let content = fs.readFileSync(fullPath, 'utf8');
    const originalLength = content.length;
    
    // 删除console.log语句，包括多行的情况
    // 匹配console.log(...); 包括跨行的
    content = content.replace(/console\.log\s*\([^;]*?\)\s*;?\s*/g, '');
    
    // 删除单独的console.log行
    content = content.replace(/^\s*console\.log\s*\([^)]*\)\s*;?\s*$/gm, '');
    
    // 删除空行（连续的空行）
    content = content.replace(/\n\s*\n\s*\n/g, '\n\n');
    
    // 删除行尾的空格
    content = content.replace(/[ \t]+$/gm, '');
    
    const newLength = content.length;
    const removedChars = originalLength - newLength;
    
    if (removedChars > 0) {
      fs.writeFileSync(fullPath, content, 'utf8');
      console.log(`✅ 清理完成: ${filePath} (删除了 ${removedChars} 个字符)`);
    } else {
      console.log(`ℹ️  无需清理: ${filePath}`);
    }
  } catch (error) {
    console.error(`❌ 清理失败: ${filePath}`, error.message);
  }
}

console.log('开始清理console.log语句...\n');

filesToClean.forEach(file => {
  cleanConsoleLogs(file);
});

console.log('\n清理完成！');
