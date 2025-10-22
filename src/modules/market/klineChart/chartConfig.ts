/**
 * K线图配置生成器
 */

import {formatDateLabel, formatTooltipContent, formatTooltipTime} from './dataFormatting';

interface ChartProps {
  symbol?: string;
  name?: string;
}

// 创建图表配置
export function createChartOptions(
  props: ChartProps,
  dates: string[],
  ohlc: number[][],
  vols: number[],
  series: any[],
  isDark: boolean,
  localKCategory?: string
) {
  const textColor = isDark ? '#cfd3dc' : '#666';
  // 使用透明的纯色背景
  const gridBg = 'rgba(255, 255, 255, 0.8)'; // 白色背景，80%透明度
  const splitLine = isDark ? '#2c2f36' : '#e5e7eb';
  // 使用透明的面板背景
  const panelFillA = 'rgba(255, 255, 255, 0.8)'; // 白色背景，80%透明度
  const panelFillB = 'rgba(248, 249, 250, 0.8)'; // 浅灰色背景，80%透明度
  const axisBorder = isDark ? '#3a3f46' : '#dcdfe6';
  const axisLine = isDark ? '#4c5058' : '#999';
  const axisLabel = textColor;

  // 确定是否为分钟级别数据
  const isMinuteCategory = dates.some(date => {
    // 检查日期字符串是否包含时间信息
    if (typeof date === 'string') {
      const dateStr = date.trim();
      // 检查是否包含时间信息（冒号）或者长度超过标准日期格式
      return dateStr.includes(':') || dateStr.includes('T') || dateStr.length > 10;
    }
    return false;
  });

  // 调试信息
  console.log('图表配置数据:', {
    symbol: props.symbol,
    name: props.name,
    dataPoints: dates.length,
    firstOHLC: ohlc[0],
    lastOHLC: ohlc[ohlc.length - 1],
    firstVolume: vols[0],
    lastVolume: vols[vols.length - 1]
  });

  return {
    title: {
      text: props.symbol ? `${props.symbol} ${props.name || ''}` : '',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: isDark ? '#ffffff' : '#2c3e50'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      },
      formatter: (params: any) => formatTooltipContent(params, localKCategory),
      // 优化tooltip性能
      transitionDuration: 0.1,
      backgroundColor: isDark ? 'rgba(30, 30, 30, 0.9)' : 'rgba(255, 255, 255, 0.9)',
      borderColor: isDark ? '#4c5058' : '#dcdfe6',
      borderWidth: 1,
      textStyle: {
        color: isDark ? '#cfd3dc' : '#606266'
      },
      padding: 12,
      borderRadius: 8,
      extraCssText: 'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); backdrop-filter: blur(5px);'
    },
    axisPointer: {
      link: [{ xAxisIndex: 'all' }],
      label: {
        backgroundColor: isDark ? '#4c5058' : '#777',
        borderRadius: 4,
        padding: [4, 8],
        formatter: (params: any) => {
          // 如果是X轴，使用完整的时间格式化
          if (params.axisDimension === 'x') {
            return formatTooltipTime(params.value);
          }
          return params.value;
        }
      }
    },
    grid: [
      {
        left: '10%',
        right: '10%',
        height: '60%',
        show: true,
        borderColor: axisBorder,
        backgroundColor: gridBg, // 确保使用纯白色背景
        borderWidth: 1,
        shadowColor: 'rgba(0, 0, 0, 0.05)',
        shadowBlur: 4,
        shadowOffsetX: 2,
        shadowOffsetY: 2
      },
      {
        left: '10%',
        right: '10%',
        top: '75%',
        height: '15%',
        show: true,
        borderColor: axisBorder,
        backgroundColor: gridBg, // 确保使用纯白色背景
        borderWidth: 1,
        shadowColor: 'rgba(0, 0, 0, 0.05)',
        shadowBlur: 4,
        shadowOffsetX: 2,
        shadowOffsetY: 2
      }
    ],
    xAxis: [
      {
        type: 'category',
        data: dates,
        scale: true,
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: axisLine
          }
        },
        axisLabel: {
          color: axisLabel,
          formatter: (val: string) => formatDateLabel(val, isMinuteCategory, localKCategory)
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: splitLine
          }
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: [panelFillA, panelFillB]
          }
        },
        // 优化性能
        triggerEvent: false
      },
      {
        type: 'category',
        gridIndex: 1,
        data: dates,
        scale: true,
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: axisLine
          }
        },
        axisLabel: {
          color: axisLabel,
          formatter: (val: string) => formatDateLabel(val, isMinuteCategory, localKCategory)
        },
        splitLine: {
          show: false
        },
        axisTick: {
          show: false
        },
        // 优化性能
        triggerEvent: false
      }
    ],
    yAxis: [
      {
        scale: true,
        axisLine: {
          lineStyle: {
            color: axisLine
          }
        },
        axisLabel: {
          color: axisLabel,
          formatter: (val: number) => {
            // 根据数值大小选择合适的格式
            if (val >= 1000) {
              return (val / 1000).toFixed(1) + 'K';
            }
            return val.toFixed(2);
          }
        },
        splitLine: {
          lineStyle: {
            color: splitLine
          }
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: [panelFillA, panelFillB]
          }
        },
        // 优化性能
        triggerEvent: false
      },
      {
        scale: true,
        gridIndex: 1,
        axisLine: {
          lineStyle: {
            color: axisLine
          }
        },
        axisLabel: {
          color: axisLabel,
          formatter: (val: number) => {
            // 成交量格式化
            if (val >= 100000000) {
              return (val / 100000000).toFixed(1) + '亿';
            } else if (val >= 10000) {
              return (val / 10000).toFixed(1) + '万';
            }
            return val.toString();
          }
        },
        splitLine: {
          lineStyle: {
            color: splitLine
          }
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: [panelFillA, panelFillB]
          }
        },
        // 优化性能
        triggerEvent: false
      }
    ],
    series,
    backgroundColor: 'rgba(255, 255, 255, 0)', // 完全透明的背景
    // 优化渲染性能
    progressive: 1000,
    progressiveThreshold: 3000,
    progressiveChunkMode: 'mod'
  };
}