#!/usr/bin/env node

import { existsSync, readdirSync, unlinkSync, rmSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

console.log('开始性能优化...');

// 清理未使用的文件
const cleanupUnusedFiles = () => {
  console.log('清理未使用的文件...');
  
  const filesToDelete = [
    'src/components/Market/InstitutionalHoldings/StandaloneInstitutionalHoldings.vue',
    'src/components/Market/InstitutionalHoldings/InstitutionalHoldingsParser.vue'
  ];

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
};

// 优化组件文件
const optimizeComponents = () => {
  console.log('优化组件文件...');
  
  // 需要检查的组件目录
  const componentDirs = [
    'src/components/Market/InstitutionalHoldings',
    'src/components/Market/LatestTip'
  ];
  
  componentDirs.forEach(dir => {
    const dirPath = join(process.cwd(), dir);
    if (existsSync(dirPath)) {
      const items = readdirSync(dirPath);
      const vueFiles = items.filter(item => item.endsWith('.vue'));
      
      vueFiles.forEach(file => {
        const fullPath = join(dirPath, file);
        try {
          const content = readFileSync(fullPath, 'utf8');
          
          // 移除空的script和style标签引用
          let optimizedContent = content;
          const emptyScriptRegex = /<script\s*src\s*=\s*"\.\/.*\/index\.js"\s*><\/script>\s*/g;
          const emptyStyleRegex = /<style\s*scoped\s*src\s*=\s*"\.\/.*\/index\.css"\s*><\/style>\s*/g;
          
          optimizedContent = optimizedContent.replace(emptyScriptRegex, '');
          optimizedContent = optimizedContent.replace(emptyStyleRegex, '');
          
          // 如果内容有变化，写入优化后的内容
          if (optimizedContent !== content) {
            writeFileSync(fullPath, optimizedContent, 'utf8');
            console.log(`已优化组件: ${dir}/${file}`);
          }
        } catch (error) {
          console.error(`优化组件失败 ${dir}/${file}:`, error.message);
        }
      });
    }
  });
};

// 移除空的目录
const removeEmptyDirs = () => {
  console.log('移除空目录...');
  
  const dirsToRemove = [
    'src/components/Market/InstitutionalHoldings/__tests__',
    'src/components/Market/LatestTip/__tests__'
  ];
  
  dirsToRemove.forEach(dir => {
    const fullPath = join(process.cwd(), dir);
    if (existsSync(fullPath)) {
      try {
        const items = readdirSync(fullPath);
        if (items.length === 0) {
          rmSync(fullPath, { recursive: true, force: true });
          console.log(`已删除空目录: ${dir}`);
        } else {
          console.log(`目录非空，未删除: ${dir}`);
        }
      } catch (error) {
        console.error(`删除目录失败 ${dir}:`, error.message);
      }
    } else {
      console.log(`目录不存在: ${dir}`);
    }
  });
};

// 执行优化任务
cleanupUnusedFiles();
optimizeComponents();
removeEmptyDirs();

console.log('性能优化完成!');

