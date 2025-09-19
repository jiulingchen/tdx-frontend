export default {
  props: {
    data: {
      type: Array,
      required: true
    }
  },
  computed: {
    processedMetrics() {
      if (!this.data) return [];
      
      return this.data.map(item => {
        // 如果是字符串，需要解析为对象
        if (typeof item === 'string') {
          return this.parseMetricString(item);
        }
        
        // 处理分红信息
        if (item.type === 'dividend' && item.content) {
          const parts = item.content.split(/;\s*/);
          item.dividends = [];
          
          parts.forEach(part => {
            const dividend = {};
            
            // 提取每股股息
            const dividendMatch = part.match(/(\d+(?:\.\d+)?)元(?:\s*\(含税\))?/);
            if (dividendMatch) {
              dividend.amount = parseFloat(dividendMatch[1]);
            }
            
            // 提取股权登记日
            const recordDateMatch = part.match(/股权登记日:\s*([^:]+?)(?:\s+|$)/);
            if (recordDateMatch) {
              dividend.recordDate = recordDateMatch[1];
            }
            
            // 提取除权除息日
            const exDateMatch = part.match(/除权除息日:\s*([^:]+?)(?:\s+|$)/);
            if (exDateMatch) {
              dividend.exDate = exDateMatch[1];
            }
            
            // 提取详情信息
            const detailsMatch = part.match(/(详见分红扩股.*)/);
            if (detailsMatch) {
              dividend.details = detailsMatch[1];
            }
            
            // 如果没有提取到详细信息，使用整行作为详情
            if (!dividend.details && part) {
              dividend.details = '分红:' + part.trim(); // 保留原始前缀
            }
            
            item.dividends.push(dividend);
          });
          
          return item;
        }
        
        return item;
      });
    }
  },
  methods: {
    // 解析字符串格式的指标
    parseMetricString(metricString) {
      // 匹配日期格式的字符串
      const dateMatch = metricString.match(/^(\d{4}-\d{2}-\d{2})\s*(.*)/);
      if (dateMatch) {
        const date = dateMatch[1];
        const content = dateMatch[2];
        
        // 尝试提取指标名称和数值
        const parts = content.split(/[:：]/);
        if (parts.length >= 2) {
          const label = parts[0].trim();
          const valueAndChange = parts.slice(1).join(':').trim();
          
          // 尝试提取数值和变化量
          const valueMatch = valueAndChange.match(/(-?[\d,]+\.?\d*)/);
          let value = null;
          if (valueMatch) {
            value = parseFloat(valueMatch[0].replace(/,/g, ''));
          }
          
          // 尝试提取变化量
          const changeMatch = valueAndChange.match(/(-?\+?-?[\d,]+\.?\d*)%/);
          let change = null;
          if (changeMatch) {
            change = parseFloat(changeMatch[0].replace(/,/g, ''));
          }
          
          return {
            label: `${date} ${label}`,
            value: value,
            change: change,
            description: valueAndChange
          };
        }
      }
      
      // 默认处理方式
      return {
        label: metricString,
        value: null,
        change: null,
        description: metricString
      };
    },
    
    // 判断是否为分红指标
    isDividendMetric(metric) {
      return metric.type === 'dividend';
    },
    
    formatValue(value) {
      if (value === undefined || value === null) return '--';
      
      // 格式化数值，添加千位分隔符
      return value.toLocaleString(undefined, {
        minimumFractionDigits: value % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2
      });
    },
    
    getMetricTileClass(metric) {
      return [
        `metric-tile--${metric.type || 'default'}`,
        {
          'has-change': metric.change !== undefined && metric.change !== null,
          'is-dividend': this.isDividendMetric(metric)
        }
      ];
    },
    
    getValueClass(value) {
      if (value === undefined || value === null) return '';
      return value > 0 ? 'value-positive' : value < 0 ? 'value-negative' : '';
    },
    
    getChangeClass(change) {
      if (change === undefined || change === null) return '';
      return change > 0 ? 'change-positive' : change < 0 ? 'change-negative' : '';
    }
  }
};