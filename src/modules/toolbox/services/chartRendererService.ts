/**
 * 图表渲染服务
 * 负责图表渲染逻辑，与具体图表库解耦
 */

import type { IChartRenderer, IChartInstance, DataQuality, LogItem, SystemMetric, ErrorTrendItem } from '../types'

// 懒加载echarts，避免强耦合
let echartsModule: any = null

async function loadECharts() {
  if (!echartsModule) {
    try {
      echartsModule = await import('@/utils/echarts')
    } catch (err) {
      console.error('Failed to load echarts:', err)
      return null
    }
  }
  return echartsModule.default || echartsModule
}

/**
 * ECharts图表渲染器实现
 */
export class EChartsRenderer implements IChartRenderer {
  init(element: HTMLElement): IChartInstance | null {
    if (!element) return null
    
    // 同步初始化需要同步加载echarts，这里改用异步方式
    // 实际使用时应该在组件中异步初始化
    return null
  }

  async initAsync(element: HTMLElement): Promise<IChartInstance | null> {
    const echarts = await loadECharts()
    if (!echarts || !element) return null
    
    try {
      const instance = echarts.init(element)
      return {
        setOption: (option: any) => instance.setOption(option),
        resize: () => instance.resize(),
        dispose: () => instance.dispose()
      }
    } catch (err) {
      console.error('Failed to init chart:', err)
      return null
    }
  }

  createEmptyChart(element: HTMLElement): IChartInstance | null {
    const instance = this.init(element)
    if (!instance) return null
    
    instance.setOption({
      title: {
        text: '暂无数据',
        left: 'center',
        top: 'middle',
        textStyle: {
          color: '#999',
          fontSize: 14
        }
      }
    })
    
    return instance
  }
}

/**
 * 图表选项生成器
 * 负责根据数据生成图表配置，与渲染器解耦
 */
export class ChartOptionGenerator {
  /**
   * 生成数据质量趋势图表选项
   */
  static generateDataQualityOption(data: DataQuality[]): any {
    if (!data || data.length === 0) {
      return {
        title: {
          text: '暂无数据',
          left: 'center',
          top: 'middle',
          textStyle: { color: '#999', fontSize: 14 }
        }
      }
    }

    const dates = data.map(d => d.date)
    const missingData = data.map(d => {
      const rate = d.total > 0 ? (d.missing / d.total * 100) : 0
      return parseFloat(rate.toFixed(2))
    })
    const duplicateData = data.map(d => {
      const rate = d.total > 0 ? (d.duplicate / d.total * 100) : 0
      return parseFloat(rate.toFixed(2))
    })
    const invalidData = data.map(d => {
      const rate = d.total > 0 ? (d.invalid / d.total * 100) : 0
      return parseFloat(rate.toFixed(2))
    })

    return {
      animation: true,
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          const param = Array.isArray(params) ? params[0] : params
          const index = param.dataIndex
          const item = data[index]
          return `${param.name}<br/>
            ${param.seriesName}: ${param.value}%<br/>
            缺失: ${item.missing} / 重复: ${item.duplicate} / 异常: ${item.invalid} / 总计: ${item.total}`
        }
      },
      legend: { 
        data: ['缺失率', '重复率', '异常率'],
        top: 10
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: {
          rotate: 45,
          interval: 0
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: { formatter: '{value}%' },
        min: 0,
        max: 100
      },
      dataZoom: [
        { type: 'inside', start: 0, end: 100 },
        { type: 'slider', start: 0, end: 100, bottom: 10 }
      ],
      series: [
        {
          type: 'line',
          data: missingData,
          name: '缺失率',
          smooth: true,
          lineStyle: { color: '#06b6d4', width: 2 },
          itemStyle: { color: '#06b6d4' },
          areaStyle: { opacity: 0.3 }
        },
        {
          type: 'line',
          data: duplicateData,
          name: '重复率',
          smooth: true,
          lineStyle: { color: '#a78bfa', width: 2 },
          itemStyle: { color: '#a78bfa' },
          areaStyle: { opacity: 0.3 }
        },
        {
          type: 'line',
          data: invalidData,
          name: '异常率',
          smooth: true,
          lineStyle: { color: '#f59e0b', width: 2 },
          itemStyle: { color: '#f59e0b' },
          areaStyle: { opacity: 0.3 }
        }
      ]
    }
  }

  /**
   * 生成错误趋势图表选项
   */
  static generateErrorTrendOption(data: ErrorTrendItem[]): any {
    if (!data || data.length === 0) {
      return {
        title: {
          text: '暂无数据',
          left: 'center',
          top: 'middle',
          textStyle: { color: '#999', fontSize: 14 }
        }
      }
    }

    // 按日期分组数据
    const dateMap = new Map<string, { ERROR: number; WARN: number }>()
    data.forEach(item => {
      if (!dateMap.has(item.date)) {
        dateMap.set(item.date, { ERROR: 0, WARN: 0 })
      }
      const counts = dateMap.get(item.date)!
      if (item.level === 'ERROR') {
        counts.ERROR += item.count
      } else if (item.level === 'WARN') {
        counts.WARN += item.count
      }
    })
    
    const timeLabels = Array.from(dateMap.keys())
    const errorData = timeLabels.map(date => dateMap.get(date)!.ERROR)
    const warnData = timeLabels.map(date => dateMap.get(date)!.WARN)

    return {
      animation: true,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      legend: {
        data: ['ERROR', 'WARN'],
        top: 10
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: timeLabels,
        axisLabel: {
          rotate: 45,
          interval: 0
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: (value: number) => {
            if (value >= 1000) return (value / 1000).toFixed(1) + 'K'
            return value.toString()
          }
        }
      },
      series: [
        {
          type: 'bar',
          data: errorData,
          name: 'ERROR',
          itemStyle: { color: '#ef4444' },
          label: {
            show: true,
            position: 'top'
          }
        },
        {
          type: 'bar',
          data: warnData,
          name: 'WARN',
          itemStyle: { color: '#f59e0b' },
          label: {
            show: true,
            position: 'top'
          }
        }
      ]
    }
  }

  /**
   * 生成错误来源分布图表选项
   */
  static generateErrorSourceOption(logs: LogItem[]): any {
    const sourceCount = logs.reduce((acc, log) => {
      if (log.source) {
        acc[log.source] = (acc[log.source] || 0) + 1
      }
      return acc
    }, {} as Record<string, number>)

    if (Object.keys(sourceCount).length === 0) {
      return {
        title: {
          text: '暂无数据',
          left: 'center',
          top: 'middle',
          textStyle: { color: '#999', fontSize: 14 }
        }
      }
    }

    const pieData = Object.entries(sourceCount)
      .map(([k, v]) => ({ name: k, value: v }))
      .sort((a, b) => b.value - a.value)

    return {
      animation: true,
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'vertical',
        left: 'left',
        top: 'middle',
        data: pieData.map(item => item.name)
      },
      series: [
        {
          name: '错误来源',
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['60%', '50%'],
          data: pieData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          },
          label: {
            show: true,
            formatter: '{b}: {c} ({d}%)'
          }
        }
      ]
    }
  }

  /**
   * 生成系统指标图表选项
   */
  static generateSystemMetricsOption(data: SystemMetric[]): any {
    if (!data || data.length === 0) {
      return {
        title: {
          text: '暂无数据',
          left: 'center',
          top: 'middle',
          textStyle: { color: '#999', fontSize: 14 }
        }
      }
    }
    
    const metricNames = data.map(m => m.name)
    const metricValues = data.map(m => m.value)
    const metricUnits = data.map(m => m.unit || '')
    
    // 格式化工具提示
    const formatter = (params: any) => {
      const param = Array.isArray(params) ? params[0] : params
      const index = param.dataIndex
      const unit = metricUnits[index] || ''
      return `${param.name}<br/>${param.seriesName}: ${param.value}${unit}`
    }
    
    return {
      animation: true,
      tooltip: {
        trigger: 'axis',
        formatter: formatter,
        axisPointer: {
          type: 'shadow'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: metricNames,
        axisLabel: {
          rotate: 45,
          interval: 0
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: (value: number) => {
            // 根据数值大小自动格式化
            if (value >= 1000000) {
              return (value / 1000000).toFixed(1) + 'M'
            } else if (value >= 1000) {
              return (value / 1000).toFixed(1) + 'K'
            }
            return value.toString()
          }
        }
      },
      series: [
        {
          name: '系统指标',
          type: 'bar',
          data: metricValues,
          itemStyle: {
            color: (params: any) => {
              // 根据数值大小设置不同颜色
              const value = params.value
              if (value > 80) return '#f56565' // 红色 - 高值
              if (value > 50) return '#ed8936' // 橙色 - 中高值
              if (value > 20) return '#ecc94b' // 黄色 - 中值
              return '#48bb78' // 绿色 - 低值
            }
          },
          label: {
            show: true,
            position: 'top',
            formatter: (params: any) => {
              const index = params.dataIndex
              const unit = metricUnits[index] || ''
              return `${params.value}${unit}`
            }
          }
        }
      ]
    }
  }
}

/**
 * 创建默认图表渲染器实例
 */
export function createChartRenderer(): IChartRenderer {
  return new EChartsRenderer()
}

