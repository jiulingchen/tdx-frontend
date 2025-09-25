// LatestRatings 组件逻辑
export default {
  name: 'LatestRatings',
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
    
    // 获取评级样式类
    getRatingClass(rating) {
      switch (rating) {
        case '买入':
          return 'rating-buy';
        case '增持':
          return 'rating-add';
        case '中性':
          return 'rating-neutral';
        case '卖出':
          return 'rating-sell';
        default:
          return '';
      }
    }
  }
}