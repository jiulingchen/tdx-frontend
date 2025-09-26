import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

export function useDocsCenter() {
  const active = ref('swagger')
  const swaggerUrl = `${location.protocol}//${location.hostname}:8000/docs`
  const openapiUrl = `${location.protocol}//${location.hostname}:8000/openapi.json`

  // Development guide sections
  const guideSections = ref([
    {
      title: '快速开始',
      icon: '🚀',
      content: [
        '在左侧菜单进入 市场数据/策略中心/回测 等页面',
        '在 配置页 填写参数，点击运行，查看图表与表格',
        '在 工具箱 查看数据完整性与错误日志',
        '在 因子中心 浏览和测试各种量化因子'
      ]
    },
    {
      title: '接口规范',
      icon: '📋',
      content: [
        '错误结构：{ code, message, details }',
        '分页：page/size 请求，items/total 返回',
        '时间：ISO8601 格式，UTC 时区',
        '认证：Bearer Token 或 API Key',
        '限流：1000 请求/分钟/IP'
      ]
    },
    {
      title: '数据格式',
      icon: '📊',
      content: [
        'K线数据：{ timestamp, open, high, low, close, volume }',
        '因子数据：{ symbol, date, factor_name, value }',
        '策略信号：{ timestamp, symbol, signal, confidence, params }',
        '回测结果：{ equity_curve, trades, metrics }'
      ]
    }
  ])

  const pluginSections = ref([
    {
      title: '策略插件开发',
      icon: '⚡',
      steps: [
        '在后端仓库 plugins/strategies/ 新建 Python 文件',
        '实现 StrategyPlugin 协议或导出工厂函数',
        '实现 generate_signals_async(context, params) 异步方法',
        '或实现同步 generate_signals(context, params) 方法',
        '调用接口 /api/strategy/models/reload 热更新',
        '支持参数验证、错误处理、日志记录'
      ],
      example: `from app.strategies.plugin_interface import StrategyPlugin

class MyStrategy(StrategyPlugin):
    def generate_signals_async(self, context, params):
        # 实现策略逻辑
        return signals`
    },
    {
      title: '因子插件开发',
      icon: '🔢',
      steps: [
        '在后端仓库 plugins/factors/ 新建 Python 文件',
        '实现 FactorPlugin 协议',
        '实现 compute(symbol, start_date, end_date, params) 方法',
        '请求 /api/model/plugins/reload 重新加载',
        '支持多时间周期、参数优化、缓存机制'
      ],
      example: `from app.factors.plugin_interface import FactorPlugin

class MyFactor(FactorPlugin):
    def compute(self, symbol, start_date, end_date, params):
        # 实现因子计算逻辑
        return factor_data`
    }
  ])

  const apiExamples = ref([
    {
      name: '获取市场数据',
      method: 'GET',
      endpoint: '/api/market/ohlcv',
      description: '获取指定标的的K线数据',
      params: { symbol: '000001.SZ', period: '1d', start_date: '2024-01-01' }
    },
    {
      name: '运行策略',
      method: 'POST',
      endpoint: '/api/strategy/run',
      description: '执行指定策略模型',
      params: { model_name: 'momentum', params: { lookback: 20 } }
    },
    {
      name: '因子计算',
      method: 'POST',
      endpoint: '/api/model/compute',
      description: '计算指定因子的数值',
      params: { factor_name: 'alpha1', symbol: '000001.SZ', start_date: '2024-01-01' }
    }
  ])

  const swaggerStatus = ref('loading')
  const openapiData = ref(null)

  async function checkSwaggerStatus() {
    try {
      const response = await fetch(openapiUrl)
      if (response.ok) {
        swaggerStatus.value = 'available'
        openapiData.value = await response.json()
      } else {
        swaggerStatus.value = 'error'
      }
    } catch (error) {
      swaggerStatus.value = 'error'
    }
  }

  function copyExample(example: any) {
    const text = `${example.method} ${example.endpoint}\n参数: ${JSON.stringify(example.params, null, 2)}`
    navigator.clipboard.writeText(text).then(() => {
      ElMessage.success('示例已复制到剪贴板')
    })
  }

  function openSwaggerInNewWindow() {
    window.open(swaggerUrl, '_blank')
  }

  function copyCodeToClipboard(code: string) {
    navigator.clipboard.writeText(code).then(() => {
      ElMessage.success('代码已复制')
    })
  }

  // Check Swagger status on mount
  onMounted(() => {
    checkSwaggerStatus()
  })

  return {
    // 响应式数据
    active,
    swaggerUrl,
    openapiUrl,
    guideSections,
    pluginSections,
    apiExamples,
    swaggerStatus,
    openapiData,
    
    // 方法
    checkSwaggerStatus,
    copyExample,
    openSwaggerInNewWindow,
    copyCodeToClipboard
  }
}