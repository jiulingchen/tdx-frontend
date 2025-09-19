import KeyIndicatorsTable from '../KeyIndicatorsTable.vue'
import MetricsSummary from '../MetricsSummary.vue'
import LatestEvents from '../LatestEvents.vue'
import EarningsPerShare from '../EarningsPerShare.vue'
import LatestRatings from '../LatestRatings.vue'

export default {
  name: 'ComplexTable',
  components: {
    KeyIndicatorsTable,
    MetricsSummary,
    LatestEvents,
    EarningsPerShare,
    LatestRatings
  },
  props: {
    data: {
      type: Object,
      required: true
    }
  },
  computed: {
    hasLatestEvents() {
      const events = this.data.latestEvents;
      if (!events) return false;
      
      return (events.announcements?.length || 
              events.reports?.length || 
              events.dividends?.length || 
              events.specials?.length) > 0;
    },
    
    earningsTables() {
      return this.data.additionalTables?.filter(t => t.type === 'earnings') || [];
    },
    
    ratingsTables() {
      return this.data.additionalTables?.filter(t => t.type === 'ratings') || [];
    },
    
    otherTables() {
      return this.data.additionalTables?.filter(t => t.type !== 'earnings' && t.type !== 'ratings') || [];
    }
  },
  methods: {
    isNumeric(value) {
      return !isNaN(value) && value !== '';
    },
    classifyNumeric(value) {
      if (value > 0) return 'num-up';
      if (value < 0) return 'num-down';
      return '';
    },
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