.latest-tip-container {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.section-title {
  margin: 0 0 16px;
  font-weight: 700;
  font-size: 18px;
  color: #1a1a1a;
  padding-bottom: 12px;
  position: relative;
  letter-spacing: 0.5px;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 50px;
  height: 4px;
  background: linear-gradient(90deg, #1a7f37, #0969da);
  border-radius: 2px;
}

.latest-tip-section {
  background: #ffffff;
  border: 1px solid #e9ecef;
  border-radius: 16px;
  padding: 24px;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  position: relative;
  overflow: hidden;
}

.latest-tip-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #1a7f37, #0969da);
}

.latest-tip-section:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  transform: translateY(-3px);
  border-color: #dee2e6;
}

.latest-tip-section .section-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 20px 0;
  padding: 0 0 16px 0;
  color: #1a1a1a;
}

.latest-tip-section .section-title::after {
  width: 40px;
  height: 3px;
  background: linear-gradient(90deg, #1a7f37, #0969da);
}

.empty-state {
  text-align: center;
  padding: 48px 0;
  color: #666666;
  background: linear-gradient(135deg, #f8f9fa, #f1f3f4);
  border-radius: 16px;
  margin: 16px 0;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .latest-tip-container {
    gap: 24px;
  }
  
  .latest-tip-section {
    padding: 20px;
  }
  
  .latest-tip-section .complex-table thead th,
  .latest-tip-section .complex-table tbody td {
    padding: 12px 14px;
    font-size: 14px;
  }
  
  .section-title {
    font-size: 16px;
  }
  
  .latest-tip-section .section-title {
    font-size: 18px;
  }
}
import KeyIndicatorsTable from './KeyIndicatorsTable.vue'
import MetricsSummary from './MetricsSummary.vue'
import LatestEvents from './LatestEvents.vue'
import EarningsPerShare from './EarningsPerShare.vue'
import LatestRatings from './LatestRatings.vue'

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
<template>
  <div class="latest-tip-container" v-if="data">
    <!-- 主要指标表格 -->
    <KeyIndicatorsTable 
      v-if="data.indicatorsTable && data.indicatorsTable.headers?.length && data.indicatorsTable.rows?.length"
      :data="data.indicatorsTable"
    />

    <!-- 关键指标摘要 -->
    <MetricsSummary 
      v-if="data.metricsSummary?.length" 
      :data="data.metricsSummary"
    />

    <!-- 最新事项 -->
    <LatestEvents 
      v-if="hasLatestEvents"
      :data="data.latestEvents"
    />

    <!-- 附加表格（近五年每股收益对比、最新评级等） -->
    <template v-if="data.additionalTables?.length">
      <EarningsPerShare 
        v-for="(table, index) in earningsTables"
        :key="`earnings-${index}`"
        :data="table"
      />
      
      <LatestRatings 
        v-for="(table, index) in ratingsTables"
        :key="`ratings-${index}`"
        :data="table"
      />
      
      <KeyIndicatorsTable
        v-for="(table, index) in otherTables"
        :key="`other-${index}`"
        :data="table"
      />
    </template>
  </div>
</template>

<script src="./ComplexTable/index.js"></script>

<style scoped src="./ComplexTable/index.css"></style>