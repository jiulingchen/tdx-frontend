export default {
  props: {
    data: {
      type: Object,
      required: true
    }
  },
  methods: {
    isNumeric(value) {
      // 更严格的数字检查
      if (typeof value !== 'string') return false;
      // 排除年份字段（包含年字的）
      if (value.includes('年')) return false;
      return !isNaN(value) && !isNaN(parseFloat(value)) && isFinite(value);
    },
    classifyNumeric(value) {
      if (!this.isNumeric(value)) return '';
      const num = parseFloat(value);
      if (num > 0) return 'num-up';
      if (num < 0) return 'num-down';
      return '';
    },
    formatCell(value) {
      // 如果是数字且不是年份列，则保留适当的小数位数
      if (this.isNumeric(value) && typeof value === 'string') {
        const num = parseFloat(value);
        // 如果是整数，不显示小数点
        if (Number.isInteger(num)) {
          return num.toString();
        }
        // 对于较小的数保留更多小数位，较大的数保留较少小数位
        const absNum = Math.abs(num);
        if (absNum < 0.01) {
          return num.toFixed(4);
        } else if (absNum < 1) {
          return num.toFixed(3);
        } else {
          return num.toFixed(2);
        }
      }
      return value;
    },
    onRowClick(rowData, rowIndex) {
      // 行点击事件处理
      // 可以在这里添加更多交互逻辑，例如显示详细信息或触发其他操作
    }
  }
}