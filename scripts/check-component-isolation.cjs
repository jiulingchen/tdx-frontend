#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 检查组件独立性
class ComponentIsolationChecker {
  constructor() {
    this.issues = [];
    this.componentFiles = [];
    this.cssFiles = [];
  }

  // 扫描组件文件
  scanComponents(dir) {
    const files = fs.readdirSync(dir, { withFileTypes: true });
    
    files.forEach(file => {
      const fullPath = path.join(dir, file.name);
      
      if (file.isDirectory()) {
        this.scanComponents(fullPath);
      } else if (file.name.endsWith('.vue') || file.name.endsWith('.ts')) {
        this.componentFiles.push(fullPath);
      }
    });
  }

  // 检查CSS冲突
  checkCSSConflicts() {
    const cssDir = path.join(process.cwd(), 'src/assets/styles');
    this.scanCSSFiles(cssDir);
    
    const classUsage = new Map();
    
    this.cssFiles.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      const classes = content.match(/\.([a-zA-Z][a-zA-Z0-9_-]*)\s*{/g) || [];
      
      classes.forEach(classDef => {
        const className = classDef.replace(/\.([a-zA-Z][a-zA-Z0-9_-]*)\s*{/, '$1');
        // 只检查顶级类名（不包含空格的选择器）
        if (!classDef.includes(' ') && !classUsage.has(className)) {
          classUsage.set(className, []);
        }
        if (!classDef.includes(' ')) {
          classUsage.get(className).push(file);
        }
      });
    });
    
    // 检查冲突
    classUsage.forEach((files, className) => {
      if (files.length > 1 && this.isGenericClass(className)) {
        this.issues.push({
          type: 'CSS_CONFLICT',
          message: `Generic CSS class "${className}" used in multiple files: ${files.join(', ')}`,
          severity: 'WARNING'
        });
      }
    });
  }

  // 检查组件依赖
  checkComponentDependencies() {
    this.componentFiles.forEach(file => {
      if (file.endsWith('.vue')) {
        const content = fs.readFileSync(file, 'utf8');
        const imports = content.match(/import\s+.*?from\s+['"]([^'"]+)['"]/g) || [];
        
        imports.forEach(importStatement => {
          const importPath = importStatement.match(/from\s+['"]([^'"]+)['"]/)[1];
          
          // 检查是否直接导入其他组件
          if (importPath.includes('../components/') || importPath.includes('./')) {
            this.issues.push({
              type: 'DIRECT_DEPENDENCY',
              message: `Component ${file} has direct dependency: ${importPath}`,
              severity: 'INFO'
            });
          }
        });
      }
    });
  }

  // 检查全局状态使用
  checkGlobalStateUsage() {
    this.componentFiles.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      
      // 检查Pinia store使用
      const storeUsage = content.match(/use\w+Store\(\)/g) || [];
      if (storeUsage.length > 0) {
        this.issues.push({
          type: 'GLOBAL_STATE',
          message: `Component ${file} uses global state: ${storeUsage.join(', ')}`,
          severity: 'INFO'
        });
      }
    });
  }

  // 扫描CSS文件
  scanCSSFiles(dir) {
    if (!fs.existsSync(dir)) return;
    
    const files = fs.readdirSync(dir, { withFileTypes: true });
    
    files.forEach(file => {
      const fullPath = path.join(dir, file.name);
      
      if (file.isDirectory()) {
        this.scanCSSFiles(fullPath);
      } else if (file.name.endsWith('.css')) {
        this.cssFiles.push(fullPath);
      }
    });
  }

  // 判断是否为通用类名
  isGenericClass(className) {
    const genericClasses = [
      'card', 'header', 'content', 'title', 'subtitle', 'button', 'input',
      'form', 'label', 'value', 'container', 'wrapper', 'section', 'item',
      'list', 'grid', 'row', 'col', 'text', 'icon', 'image', 'link'
    ];
    
    return genericClasses.includes(className);
  }

  // 运行检查
  run() {
    console.log('🔍 Checking component isolation...\n');
    
    this.scanComponents(path.join(process.cwd(), 'src/components'));
    this.scanComponents(path.join(process.cwd(), 'src/views'));
    
    this.checkCSSConflicts();
    this.checkComponentDependencies();
    this.checkGlobalStateUsage();
    
    this.report();
  }

  // 生成报告
  report() {
    console.log('📊 Component Isolation Report\n');
    console.log(`Found ${this.issues.length} issues:\n`);
    
    const grouped = this.issues.reduce((acc, issue) => {
      if (!acc[issue.type]) acc[issue.type] = [];
      acc[issue.type].push(issue);
      return acc;
    }, {});
    
    Object.entries(grouped).forEach(([type, issues]) => {
      console.log(`\n${type}:`);
      issues.forEach(issue => {
        const icon = issue.severity === 'WARNING' ? '⚠️' : 'ℹ️';
        console.log(`  ${icon} ${issue.message}`);
      });
    });
    
    const warningCount = this.issues.filter(i => i.severity === 'WARNING').length;
    const infoCount = this.issues.filter(i => i.severity === 'INFO').length;
    
    console.log(`\n📈 Summary:`);
    console.log(`  Warnings: ${warningCount}`);
    console.log(`  Info: ${infoCount}`);
    console.log(`  Total: ${this.issues.length}`);
    
    if (warningCount > 0) {
      console.log('\n❌ Some issues need attention!');
      process.exit(1);
    } else {
      console.log('\n✅ All checks passed!');
    }
  }
}

// 运行检查
const checker = new ComponentIsolationChecker();
checker.run();
