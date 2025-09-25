// LatestEvents 组件逻辑
export default {
  name: 'LatestEvents',
  props: {
    data: {
      type: Object,
      default: () => ({})
    }
  },
  methods: {
    // 格式化事件内容，将纯文本转换为更结构化的显示
    formatEventContent(content) {
      if (!content) return '';
      
      // 如果内容包含日期格式，提取日期和内容
      const dateRegex = /^(\d{4}[-/]\d{1,2}[-/]\d{1,2})\s*(.*)$/;
      const match = content.match(dateRegex);
      
      if (match) {
        return {
          date: match[1],
          content: match[2] || ''
        };
      }
      
      return {
        date: '',
        content: content
      };
    }
  }
}