export default {
  props: {
    data: {
      type: Object,
      required: true
    }
  },
  methods: {
    formatDate(dateString) {
      if (!dateString) return '';
      
      // 解析日期字符串 (YYYY-MM-DD格式)
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      // 返回格式化日期 (MM-DD)
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${month}-${day}`;
    },
    
    getEventIcon(eventType) {
      const icons = {
        announcement: '📢',
        report: '📰',
        dividend: '💰',
        special: '⭐'
      };
      return icons[eventType] || '📝';
    },
    
    getEventClass(eventType) {
      const classes = {
        announcement: 'announcement',
        report: 'report',
        dividend: 'dividend',
        special: 'special'
      };
      return classes[eventType] || 'default';
    }
  }
};