/**
 * K线图渲染逻辑
 */

import * as echarts from 'echarts';
import { detectGaps } from './gapDetection';
import { formatTooltipContent } from './dataFormatting';
import { createChartOptions } from './chartConfig';

interface GapData {
  startIndex: number;
  endIndex: number;
  low: number;
  high: number;
  type: 'up' | 'down';
  size: number;
  strength: 'weak' | 'medium' | 'strong';
}

interface RenderParams {
  kChart: echarts.ECharts | null;
  klineRef: HTMLDivElement | null;
  props: any;
  localKCategory: any;
  isDark: boolean;
}

// 创建K线系列数据
function createCandlestickSeries(ohlc: number[][], gapSeriesData: GapData[], isDark: boolean) {
  const upColor = isDark ? '#f44e4e' : '#ef5350';
  const downColor = isDark ? '#26a69a' : '#26a69a';

  const candlestickSeries: any = {
    type: 'candlestick',
    data: ohlc,
    name: 'K线',
    xAxisIndex: 0,
    yAxisIndex: 0,
    itemStyle: {
      color: upColor,
      color0: downColor,
      borderColor: upColor,
      borderColor0: downColor
    },
    // 禁用动画以提高性能
    animation: false
  };

  // 添加缺口标记区域
  if (gapSeriesData.length > 0) {
    const markAreas: any[] = [];

    for (let i = 0; i < gapSeriesData.length; i++) {
      const gap = gapSeriesData[i];
      // 确保缺口区域覆盖整个K线柱，从startIndex到endIndex
      // 对于向上缺口和向下缺口，需要确保坐标正确
      let lowValue, highValue;

      if (gap.type === 'up') {
        // 向上缺口：从上一根K线的最高价到当前K线的最低价
        lowValue = gap.low;   // prevBar.high
        highValue = gap.high; // currentBar.low
      } else {
        // 向下缺口：从当前K线的最高价到上一根K线的最低价
        lowValue = gap.low;   // currentBar.high
        highValue = gap.high; // prevBar.low
      }

      // 确保low < high
      const actualLow = Math.min(lowValue, highValue);
      const actualHigh = Math.max(lowValue, highValue);

      // 确保索引有效（使用ohlc数组的长度来限制索引范围）
      const startIndex = Math.max(0, Math.min(gap.startIndex, ohlc.length - 1));
      const endIndex = Math.max(0, Math.min(gap.endIndex, ohlc.length - 1));

      markAreas.push([
        {
          xAxis: startIndex,
          yAxis: actualLow
        },
        {
          xAxis: endIndex,
          yAxis: actualHigh
        }
      ]);
    }

    candlestickSeries.markArea = {
      data: markAreas,
      itemStyle: {
        color: 'rgba(128, 128, 128, 0.25)', // 使用指定的灰色和透明度，符合用户偏好
        borderColor: 'rgba(128, 128, 128, 0.5)', // 边框颜色
        borderWidth: 1,
        borderType: 'solid'
      },
      emphasis: {
        itemStyle: {
          color: 'rgba(128, 128, 128, 0.35)', // 悬停时 slightly more opaque
          borderColor: 'rgba(128, 128, 128, 0.7)',
          borderWidth: 1.5
        }
      },
      blur: {
        itemStyle: {
          color: 'rgba(128, 128, 128, 0.2)' // 失焦时 slightly less opaque
        }
      },
      silent: false // 允许交互
    };
  }

  return candlestickSeries;
}

// 创建指标系列数据
function createIndicatorSeries(bars: any[], isDark: boolean) {
  const series: any[] = [];
  // 移除了所有指标计算和渲染逻辑
  return series;
}

// 创建成交量系列数据
function createVolumeSeries(vols: number[], isDark: boolean) {
  return {
    type: 'bar',
    data: vols,
    name: '成交量',
    xAxisIndex: 1,
    yAxisIndex: 1,
    itemStyle: {
      color: isDark ? '#4b5563' : '#91cc75'
    },
    animation: false
  };
}

export function renderKline(params: RenderParams) {
  let { kChart, klineRef, props, localKCategory, isDark } = params;

  // 修复条件判断，确保在有symbol和bars时才渲染
  // 在生产环境中减少日志输出
  if (import.meta.env.MODE === 'development') {
    // console.log('开始渲染K线图:', {
    //   hasSymbol: !!props.symbol,
    //   barsLength: props.bars?.length,
    //   symbol: props.symbol
    // });
  }

  // 修复条件判断，确保在有symbol和bars时才渲染
  if (!props.symbol || !props.bars || props.bars.length === 0) {
    if (import.meta.env.MODE === 'development') {
      // console.log('无法渲染K线图：缺少必要数据');
    }
    // 如果有图表实例但没有数据，清理图表
    if (kChart) {
      kChart.clear();
    }
    return { kChart };
  }

  // 确保DOM元素存在并且已经初始化了ECharts实例
  // 如果klineRef.value存在但kChart不存在，则初始化ECharts实例
  if (klineRef && !kChart) {
    try {
      // 在初始化前检查DOM元素是否有效
      if (klineRef.offsetWidth > 0 && klineRef.offsetHeight > 0) {
        kChart = echarts.init(klineRef);
        if (import.meta.env.MODE === 'development') {
          // console.log('ECharts实例初始化成功');
        }
      } else {
        // 如果DOM元素尺寸为0，等待下一帧再尝试
        if (import.meta.env.MODE === 'development') {
          // console.log('DOM元素尺寸为0，等待下一帧再尝试初始化');
        }
        requestAnimationFrame(() => {
          if (klineRef && !kChart) {
            // 再次检查DOM元素是否有效
            if (klineRef.offsetWidth > 0 && klineRef.offsetHeight > 0) {
              kChart = echarts.init(klineRef);
              if (import.meta.env.MODE === 'development') {
                // console.log('ECharts实例延迟初始化成功');
              }
            }
          }
          // 重新调用renderKline
          // renderKline();
        });
        return { kChart };
      }
    } catch (error) {
      console.error('初始化ECharts失败:', error);
      return { kChart };
    }
  }

  // 只有在kChart存在时才设置选项
  if (!kChart) {
    if (import.meta.env.MODE === 'development') {
      // console.log('ECharts实例未初始化');
    }
    return { kChart };
  }

  // 使用更高效的数组处理方法
  const bars = props.bars;
  const len = bars.length;

  // 预分配数组以提高性能
  const dates: string[] = new Array(len);
  const ohlc: number[][] = new Array(len);
  const vols: number[] = new Array(len);

  // 单次遍历处理所有数据以提高性能
  for (let i = 0; i < len; i++) {
    const bar = bars[i];
    dates[i] = bar.time;
    ohlc[i] = [bar.open, bar.close, bar.low, bar.high];
    vols[i] = bar.volume;
  }

  if (import.meta.env.MODE === 'development') {
    // console.log('K线图数据准备完成:', {
    //   datesLength: dates.length,
    //   ohlcLength: ohlc.length,
    //   hasValidData: dates.length > 0 && ohlc.length > 0
    // });
  }

  // 使用优化的缺口检测算法 - 只在需要时检测
  const gapSeriesData: GapData[] = detectGaps(bars, localKCategory || 'day');

  // 创建系列数据
  const candlestickSeries = createCandlestickSeries(ohlc, gapSeriesData, isDark || false);
  const indicatorSeries = createIndicatorSeries(bars, isDark || false);
  const volumeSeries = createVolumeSeries(vols, isDark || false);

  // 合并所有系列
  const series = [candlestickSeries, ...indicatorSeries, volumeSeries];

  // 创建图表配置
  const options = createChartOptions(props, dates, ohlc, vols, series, isDark || false, localKCategory);

  // 优化ECharts配置以提高性能
  try {
    kChart.setOption(options, true);

    // 调整图表大小
    kChart.resize();

    if (import.meta.env.MODE === 'development') {
      // console.log('K线图渲染完成');
    }
  } catch (error) {
    // console.error('渲染K线图时出错:', error);
  }

  return { kChart };
}