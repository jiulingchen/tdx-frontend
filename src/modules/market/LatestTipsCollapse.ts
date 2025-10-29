import { onMounted, ref, watch } from 'vue'
import { marketApi } from '@/modules/market/marketApi'

export function useLatestTipsCollapse(props: {
  symbol?: string
  market?: 'SH' | 'SZ'
}) {
  // 状态管理
  const activeCollapseItems = ref<string[]>(['companyProfile']) // 默认展开公司概况
  const loading = ref(false)
  const tipsData = ref<any[]>([])

  // 获取最新提示数据
  const fetchLatestTips = async () => {
    if (!props.symbol || !props.market) return

    loading.value = true
    try {
      // 调用实际的API获取最新提示数据
      const response = await marketApi.getLatestTips(props.symbol, props.market)
      // 从 AxiosResponse 中提取实际数据
      tipsData.value = response.data || []
    } catch (error) {
      tipsData.value = []
    } finally {
      loading.value = false
    }
  }

  // 监听symbol和market变化
  watch(() => [props.symbol, props.market], () => {
    if (props.symbol && props.market) {
      fetchLatestTips()
    }
  })

  // 组件挂载时初始化
  onMounted(() => {
    if (props.symbol && props.market) {
      fetchLatestTips()
    }
  })

  return {
    activeCollapseItems,
    loading,
    tipsData,
    fetchLatestTips
  }
}
