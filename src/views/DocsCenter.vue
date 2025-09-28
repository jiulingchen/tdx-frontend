<script setup lang="ts">
import { useDocsCenter } from '@/modules/ui/composables/docsCenterComposable'
import '@/assets/styles/views/DocsCenter.css'

const {
  active,
  swaggerUrl,
  openapiUrl,
  guideSections,
  pluginSections,
  apiExamples,
  swaggerStatus,
  openapiData,
  checkSwaggerStatus,
  copyExample,
  openSwaggerInNewWindow,
  copyCodeToClipboard
} = useDocsCenter()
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
            <iframe :src="swaggerUrl" title="Swagger UI" class="swagger-iframe"></iframe>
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
              <el-button size="small" @click="copyCodeToClipboard(section.example)">复制代码</el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="📡 API 示例" name="api">
        <div class="api-content">
          <div v-for="example in apiExamples" :key="example.name" class="api-example">
            <h3>{{ example.name }}</h3>
            <div class="method">{{ example.method }}</div>
            <div class="endpoint">{{ example.endpoint }}</div>
            <p>{{ example.description }}</p>
            <div class="params">
              <h4>参数示例：</h4>
              <pre><code>{{ JSON.stringify(example.params, null, 2) }}</code></pre>
              <el-button size="small" @click="copyExample(example)">复制示例</el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
