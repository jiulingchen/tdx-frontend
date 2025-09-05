<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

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
checkSwaggerStatus()
</script>

<template>
  <div class="page">
    <h2>📚 文档中心</h2>
    
    <el-tabs v-model="active" type="border-card">
      <el-tab-pane label="🔍 Swagger API" name="swagger">
        <div class="swagger-section">
          <div class="swagger-header">
            <div class="status">
              <el-tag :type="swaggerStatus === 'available' ? 'success' : swaggerStatus === 'error' ? 'danger' : 'warning'">
                {{ swaggerStatus === 'available' ? '✅ 可用' : swaggerStatus === 'error' ? '❌ 不可用' : '⏳ 检查中' }}
              </el-tag>
              <span class="url">{{ swaggerUrl }}</span>
            </div>
            <div class="actions">
              <el-button size="small" @click="checkSwaggerStatus">检查状态</el-button>
              <el-button size="small" type="primary" @click="openSwaggerInNewWindow">新窗口打开</el-button>
            </div>
          </div>
          
          <div v-if="swaggerStatus === 'available'" class="iframe-wrap">
            <iframe :src="swaggerUrl" title="Swagger UI" frameborder="0"></iframe>
          </div>
          
          <div v-else-if="swaggerStatus === 'error'" class="error-message">
            <el-alert
              title="Swagger 服务不可用"
              type="error"
              description="请确保后端服务正在运行，或检查网络连接"
              show-icon
            />
          </div>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="📖 使用手册" name="manual">
        <div class="manual-content">
          <div v-for="section in guideSections" :key="section.title" class="guide-section">
            <h3>{{ section.icon }} {{ section.title }}</h3>
            <ul>
              <li v-for="item in section.content" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="🔌 插件开发指南" name="plugin">
        <div class="plugin-content">
          <div v-for="section in pluginSections" :key="section.title" class="plugin-section">
            <h3>{{ section.icon }} {{ section.title }}</h3>
            <h4>开发步骤：</h4>
            <ol>
              <li v-for="step in section.steps" :key="step">{{ step }}</li>
            </ol>
            <h4>代码示例：</h4>
            <div class="code-example">
              <pre><code>{{ section.example }}</code></pre>
              <el-button size="small" @click="() => copyCodeToClipboard(section.example)">
                复制代码
              </el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="💡 API 示例" name="examples">
        <div class="examples-content">
          <h3>常用接口示例</h3>
          <div class="examples-grid">
            <div v-for="example in apiExamples" :key="example.name" class="example-card">
              <div class="example-header">
                <el-tag :type="example.method === 'GET' ? 'success' : 'primary'">{{ example.method }}</el-tag>
                <span class="example-name">{{ example.name }}</span>
              </div>
              <div class="example-endpoint">{{ example.endpoint }}</div>
              <div class="example-description">{{ example.description }}</div>
              <div class="example-params">
                <strong>参数：</strong>
                <pre>{{ JSON.stringify(example.params, null, 2) }}</pre>
              </div>
              <el-button size="small" @click="copyExample(example)">复制示例</el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
.page { padding: 16px; }
.swagger-section { margin-bottom: 16px; }
.swagger-header { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin-bottom: 12px; 
  padding: 12px; 
  background: #f8fafc; 
  border-radius: 8px; 
}
.status { display: flex; align-items: center; gap: 12px; }
.url { font-family: monospace; color: #64748b; }
.actions { display: flex; gap: 8px; }
.iframe-wrap { 
  height: calc(100vh - 280px); 
  border: 1px solid #e5e7eb; 
  border-radius: 10px; 
  overflow: hidden; 
  background: #fff; 
}
.iframe-wrap iframe { width: 100%; height: 100%; }
.error-message { margin: 20px 0; }
.manual-content, .plugin-content, .examples-content { padding: 8px 4px; line-height: 1.8; }
.guide-section, .plugin-section { margin-bottom: 24px; }
.guide-section h3, .plugin-section h3 { 
  margin: 16px 0 12px; 
  color: #1e293b; 
  border-bottom: 2px solid #e2e8f0; 
  padding-bottom: 8px; 
}
.guide-section h4, .plugin-section h4 { margin: 12px 0 8px; color: #475569; }
.guide-section ul, .plugin-section ol { margin: 8px 0; padding-left: 20px; }
.guide-section li, .plugin-section li { margin: 4px 0; }
.code-example { 
  background: #1e293b; 
  color: #e2e8f0; 
  padding: 16px; 
  border-radius: 8px; 
  margin: 12px 0; 
  position: relative; 
}
.code-example pre { margin: 0; white-space: pre-wrap; }
.code-example button { 
  position: absolute; 
  top: 8px; 
  right: 8px; 
  background: #475569; 
  border: none; 
  color: white; 
}
.examples-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); 
  gap: 16px; 
  margin-top: 16px; 
}
.example-card { 
  border: 1px solid #e2e8f0; 
  border-radius: 8px; 
  padding: 16px; 
  background: #f8fafc; 
}
.example-header { 
  display: flex; 
  align-items: center; 
  gap: 12px; 
  margin-bottom: 8px; 
}
.example-name { font-weight: 600; color: #1e293b; }
.example-endpoint { 
  font-family: monospace; 
  background: #e2e8f0; 
  padding: 4px 8px; 
  border-radius: 4px; 
  margin-bottom: 8px; 
  color: #475569; 
}
.example-description { color: #64748b; margin-bottom: 12px; }
.example-params { margin-bottom: 12px; }
.example-params pre { 
  background: #f1f5f9; 
  padding: 8px; 
  border-radius: 4px; 
  font-size: 12px; 
  margin-top: 4px; 
  overflow-x: auto; 
}
</style> 