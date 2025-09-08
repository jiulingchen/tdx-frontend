import { ref } from 'vue'
import { 
  Monitor, 
  View
} from '@element-plus/icons-vue'
import PriceMonitor from '../PriceMonitor.vue'

export interface Props {
  showMonitor?: boolean
}

export const defaultProps = {
  showMonitor: false
}

export interface Emits {
  (e: 'update:showMonitor', value: boolean): void
}

export const usePriceMonitorSection = (props: Props, emit: (e: any, ...args: any[]) => void) => {
  // 方法
  const toggleMonitor = () => {
    emit('update:showMonitor', !props.showMonitor)
  }

  return {
    toggleMonitor
  }
}