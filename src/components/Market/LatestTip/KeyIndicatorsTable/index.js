// KeyIndicatorsTable 组件逻辑
export default {
  name: 'KeyIndicatorsTable',
  props: {
    data: {
      type: Object,
      default: () => ({})
    }
  },
  methods: {
    // 判断是否为数值
    isNumeric(value) {
      if (value == null) return false;
      const str = String(value).trim();
      return /^[-+]?[\d,]*\.?\d+(?:[eE][-+]?\d+)?(%|亿|万|元)?$/.test(str);
    },
    
    // 根据数值正负分类
    classifyNumeric(value) {
      const str = String(value).trim();
      if (/^[-+]?\d*\.?\d+%?$/.test(str)) {
        const num = parseFloat(str);
        if (!isNaN(num)) {
          if (num > 0) return 'num-up';
          if (num < 0) return 'num-down';
        }
      }
      return '';
    },
    
    // 格式化数值显示
    formatValue(value) {
      if (value == null) return '';
      
      // 如果是数值，进行格式化
      if (this.isNumeric(value)) {
        const str = String(value).trim();
        // 处理百分比
        if (str.endsWith('%')) {
          return str;
        }
        // 处理带单位的数值
        const unitMatch = str.match(/^([-+]?\d*\.?\d+)(亿|万|元)$/);
        if (unitMatch) {
          return str;
        }
        // 处理纯数字
        const num = parseFloat(str);
        if (!isNaN(num)) {
          // 对于较大数值，添加千分位分隔符
          if (Math.abs(num) >= 10000) {
            // 如果数值大于10000，格式化为带千分位的字符串
            return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
          }
          // 对于较小数值，保留合适的小数位数
          return parseFloat(num.toFixed(2)).toString();
        }
      }
      
      return value;
    }
  }
}