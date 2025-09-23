#!/usr/bin/env node

import { existsSync, unlinkSync, rmSync } from 'fs';
import { join } from 'path';

// 要删除的文件列表
const filesToDelete = [
  'src/components/Market/InstitutionalHoldings/StandaloneInstitutionalHoldings.vue',
  'src/components/Market/InstitutionalHoldings/InstitutionalHoldingsParser.vue',
  'src/components/Market/InstitutionalHoldings/README.md',
  'src/components/Market/ConceptSectors/README.md',
  'src/components/Market/LatestReminder/README.md',
  'src/components/Market/RiskWarning/README.md'
];

// 要删除的目录列表
const dirsToDelete = [
  'src/modules/README.md',
  'src/types/README.md'
];

console.log('开始清理未使用的文件...');

// 删除文件
filesToDelete.forEach(file => {
  const fullPath = join(process.cwd(), file);
  if (existsSync(fullPath)) {
    try {
      unlinkSync(fullPath);
      console.log(`已删除文件: ${file}`);
    } catch (error) {
      console.error(`删除文件失败 ${file}:`, error.message);
    }
  } else {
    console.log(`文件不存在: ${file}`);
  }
});

// 删除目录
dirsToDelete.forEach(dir => {
  const fullPath = join(process.cwd(), dir);
  if (existsSync(fullPath)) {
    try {
      rmSync(fullPath, { recursive: true, force: true });
      console.log(`已删除目录: ${dir}`);
    } catch (error) {
      console.error(`删除目录失败 ${dir}:`, error.message);
    }
  } else {
    console.log(`目录不存在: ${dir}`);
  }
});

console.log('清理完成!');