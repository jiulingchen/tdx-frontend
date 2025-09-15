import axios from 'axios';

async function analyzeTableStructure() {
  try {
    const response = await axios.get('http://localhost:8000/api/market/company-profile?symbol=000002&market=SZ');
    const content = response.data.content;
    
    // 找到关联企业部分
    const relatedSection = content.match(/【4\.关联企业】([\s\S]*?)(?=【5\.|$)/);
    if (!relatedSection) {
      console.log('未找到关联企业部分');
      return;
    }
    
    const lines = relatedSection[1].split(/\r\n|\n/);
    console.log('关联企业部分总行数:', lines.length);
    
    // 找到表头和数据行
    let headerFound = false;
    let dataStartIndex = -1;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes('截止日期') && line.includes('关联方名称')) {
        headerFound = true;
        dataStartIndex = i + 1;
        console.log('找到表头在第', i, '行:', line);
        break;
      }
    }
    
    if (!headerFound) {
      console.log('未找到表头');
      return;
    }
    
    console.log('数据开始行索引:', dataStartIndex);
    
    // 分析前几行数据
    for (let i = dataStartIndex; i < Math.min(dataStartIndex + 10, lines.length); i++) {
      const line = lines[i].trim();
      console.log(`\n--- 第 ${i} 行 ---`);
      console.log('原始行:', line);
      
      if (line.includes('┌') || line.includes('├') || line.includes('└') || line.includes('─')) {
        console.log('边框线，跳过');
        continue;
      }
      
      if (!line || !line.includes('｜')) {
        console.log('空行或非数据行，跳过');
        continue;
      }
      
      // 分割列
      const columns = line.split('｜').map(col => col.trim());
      console.log('分割后的列:', columns);
      console.log('列数:', columns.length);
      
      // 分析每列的内容
      for (let j = 0; j < columns.length; j++) {
        if (columns[j]) {
          console.log(`  列${j}: "${columns[j]}"`);
        }
      }
    }
    
  } catch (error) {
    console.error('获取数据失败:', error.message);
  }
}

analyzeTableStructure();
