/**
 * 股东研究组件
 */

import { defineComponent } from 'vue'
import ShareholdersSection from '../../components/Market/ShareholdersSection/index.vue'
import type { ShareholdersSectionProps } from './types/shareholdersTypes'

export default defineComponent({
  name: 'ShareholdersSection',
  components: {
    ShareholdersSection
  },
  props: {
    symbol: {
      type: String,
      required: true
    },
    market: {
      type: String,
      required: true,
      validator: (value: string) => ['SH', 'SZ'].includes(value)
    },
    limit: {
      type: Number,
      default: 1
    }
  },
  setup(props) {
    return {
      ...props
    }
  }
})
