#!/usr/bin/env node

/**
 * 项目清理脚本
 * 移除不必要的临时文件、调试文件和报告文件
 */

import { existsSync, rmSync, readdirSync, statSync } from 'fs';
import { join, resolve } from 'path';

// 获取项目根目录
const projectRoot = resolve(process.argv[1], '../../');

// 定义要删除的文件和目录
const filesToRemove = [
  // 临时调试文件（如果存在）
  'temp-basic-info-debug.vue',
  'temp-extract-section-replacement.cjs',
  'stats.html',
  
  // 代码覆盖率报告目录（如果存在）
  'coverage',
  
  // 开发和修复报告（如果存在）
  'README-raw-content-display.md',
  'comprehensive-frontend-development-plan.md',
  'frontend-development-plan.md',
  'frontend-layout-restructure-report.md',
  'market-page-issue-diagnosis.md',
  'market-quote-development-report.md',
  'iteration-board.md',
  'related-companies-final-fix-report.md',
  'services-status-report.md',
  'table-demo-i18n-diagnosis-report.md',
  'table-i18n-completion-report.md',
  'table-i18n-final-verification.md',
  'analyze-table-structure.mjs',
  
  // 废弃的文件
  'src/utils/companyProfileParser.ts',
  'src/utils/errorCodes.ts',
  'src/stores/market.ts',
  
  // 调试文件
  'debugIpoIsolated.ts',
  'testIpoData.ts',
  'testExtract.ts',
  'testIpoParsing.js'
];

// 定义要清理的目录
const dirsToClean = [
  '.npm-cache'
];

// 定义要清理的测试目录
const testDirsToRemove = [
  'src/components/__tests__',
  'src/modules/__tests__',
  'src/stores/__tests__',
  'src/views/__tests__'
];

console.log('开始清理项目...');

// 删除指定的文件和目录
filesToRemove.forEach(file => {
  const filePath = join(projectRoot, file);
  if (existsSync(filePath)) {
    try {
      rmSync(filePath, { recursive: true, force: true });
      console.log(`✅ 已删除: ${file}`);
    } catch (error) {
      console.error(`❌ 删除失败 ${file}:`, error.message);
    }
  } else {
    console.log(`⚠️  文件不存在: ${file}`);
  }
});

// 删除测试目录
testDirsToRemove.forEach(dir => {
  const dirPath = join(projectRoot, dir);
  if (existsSync(dirPath)) {
    try {
      rmSync(dirPath, { recursive: true, force: true });
      console.log(`✅ 已删除测试目录: ${dir}`);
    } catch (error) {
      console.error(`❌ 删除测试目录失败 ${dir}:`, error.message);
    }
  } else {
    console.log(`⚠️  测试目录不存在: ${dir}`);
  }
});

// 清理目录中的内容但保留目录
dirsToClean.forEach(dir => {
  const dirPath = join(projectRoot, dir);
  if (existsSync(dirPath) && statSync(dirPath).isDirectory()) {
    try {
      const files = readdirSync(dirPath);
      files.forEach(file => {
        const filePath = join(dirPath, file);
        rmSync(filePath, { recursive: true, force: true });
      });
      console.log(`✅ 已清理目录: ${dir}`);
    } catch (error) {
      console.error(`❌ 清理目录失败 ${dir}:`, error.message);
    }
  }
});

console.log('清理完成!');

