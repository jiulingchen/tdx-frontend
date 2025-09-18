// Lazy loading utilities for performance optimization
import type { App } from 'vue'

// Lazy load Element Plus components
export const lazyLoadElementPlus = async () => {
  const { default: ElementPlus } = await import('element-plus')
  return ElementPlus
}

// Lazy load Element Plus icons
export const lazyLoadElementPlusIcons = async () => {
  const icons = await import('@element-plus/icons-vue')
  return icons
}

// Lazy load ECharts
export const lazyLoadECharts = async () => {
  const echarts = await import('echarts')
  return echarts
}

// Lazy load ECharts with specific components (for better tree shaking)
export const lazyLoadEChartsCore = async () => {
  const { use } = await import('echarts/core')
  const { CanvasRenderer } = await import('echarts/renderers')
  const { LineChart, BarChart, CandlestickChart } = await import('echarts/charts')
  const { 
    GridComponent, 
    TooltipComponent, 
    DataZoomComponent, 
    LegendComponent,
    TitleComponent
  } = await import('echarts/components')
  
  use([
    CanvasRenderer,
    LineChart,
    BarChart,
    CandlestickChart,
    GridComponent,
    TooltipComponent,
    DataZoomComponent,
    LegendComponent,
    TitleComponent
  ])
  
  const echarts = await import('echarts/core')
  return echarts
}

// Register Element Plus components on demand
export const registerElementPlusComponents = (app: App) => {
  // Only register components that are actually used
  const components = [
    'ElContainer',
    'ElAside', 
    'ElHeader',
    'ElMain',
    'ElButton',
    'ElIcon',
    'ElDropdown',
    'ElDropdownMenu',
    'ElDropdownItem',
    'ElSwitch',
    'ElTable',
    'ElTableColumn',
    'ElPagination',
    'ElForm',
    'ElFormItem',
    'ElInput',
    'ElSelect',
    'ElOption',
    'ElDatePicker',
    'ElCard',
    'ElRow',
    'ElCol',
    'ElTabs',
    'ElTabPane',
    'ElCollapse',
    'ElCollapseItem',
    'ElDialog',
    'ElLoading',
    'ElMessage',
    'ElMessageBox',
    'ElNotification'
  ]
  
  // Register components dynamically
  components.forEach(async (componentName) => {
    try {
      const component = await import(`element-plus/es/components/${componentName.toLowerCase().replace('el', '')}/index`)
      app.component(componentName, component.default)
    } catch (error) {
      console.warn(`Failed to load Element Plus component: ${componentName}`, error)
    }
  })
}
