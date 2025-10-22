/**
 * K线图渲染逻辑
 */

import * as echarts from 'echarts';
import {detectGaps} from './gapDetection';
import type { GapData } from './gapDetection';
import {createChartOptions} from './chartConfig';
import type { Schemas } from '@/types/generated/api-types';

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
      let lowValue = 0, highValue = 0;

      if (gap && gap.type === 'up') {
        // 向上缺口：从上一根K线的最高价到当前K线的最低价
        lowValue = gap.low || 0;   // prevBar.high
        highValue = gap.high || 0; // currentBar.low
      } else if (gap) {
        // 向下缺口：从当前K线的最高价到上一根K线的最低价
        lowValue = gap.low || 0;   // currentBar.high
        highValue = gap.high || 0; // prevBar.low
      }

      // 确保low < high
      const actualLow = Math.min(lowValue, highValue);
      const actualHigh = Math.max(lowValue, highValue);

      // 确保索引有效（使用ohlc数组的长度来限制索引范围）
      const startIndex = Math.max(0, Math.min(gap?.startIndex || 0, ohlc.length - 1));
      const endIndex = Math.max(0, Math.min(gap?.endIndex || 0, ohlc.length - 1));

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
function createIndicatorSeries() {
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

  // 检查基本条件
  if (!klineRef || !props.symbol || !props.bars || props.bars.length === 0) {
    // 如果有图表实例但没有数据，清理图表
    if (kChart) {
      try {
        kChart.clear();
      } catch (e) {
        // 忽略清理错误
      }
    }
    return { kChart };
  }

  // 检查DOM元素尺寸
  if (klineRef.clientWidth === 0 || klineRef.clientHeight === 0) {
    // DOM元素尺寸为0，等待下一帧再尝试
    requestAnimationFrame(() => {
      // 重新调用renderKline，传递更新的参数
      renderKline({...params, kChart, klineRef});
    });
    return { kChart };
  }

  // 简化的ECharts实例管理
  try {
    // 检查是否已经存在图表实例
    const existingChart = echarts.getInstanceByDom(klineRef);
    
    // 如果传入的kChart与DOM上的实例不匹配，使用DOM上的实例
    if (existingChart && kChart !== existingChart) {
      kChart = existingChart;
    } 
    // 如果没有图表实例，创建新的
    else if (!kChart) {
      // 先尝试清理可能存在的残留实例
      try {
        echarts.dispose(klineRef);
      } catch (e) {
        // 忽略处置错误
      }
      
      // 创建新实例
      kChart = echarts.init(klineRef);
    }
    
    // 确保图表实例有效
    if (!kChart) {
      kChart = echarts.init(klineRef);
    }
  } catch (error) {
    // 如果初始化失败，尝试重新初始化
    try {
      if (kChart) {
        kChart.dispose();
      }
      kChart = echarts.init(klineRef);
    } catch (initError) {
      // 如果重新初始化也失败，返回当前状态
      return { kChart };
    }
  }

  // 准备数据
  const bars = props.bars as Schemas.Bar[];
  const len = bars.length;

  // 预分配数组以提高性能
  const dates: string[] = new Array(len);
  const ohlc: number[][] = new Array(len);
  const vols: number[] = new Array(len);

  // 单次遍历处理所有数据以提高性能
  for (let i = 0; i < len; i++) {
    const bar = bars[i];
    if (bar) {
      dates[i] = bar.time || '';
      // 修复：确保数值被正确转换为数字类型
      const open = typeof bar.open === 'string' ? parseFloat(bar.open) : (typeof bar.open === 'number' ? bar.open : 0);
      const close = typeof bar.close === 'string' ? parseFloat(bar.close) : (typeof bar.close === 'number' ? bar.close : 0);
      const low = typeof bar.low === 'string' ? parseFloat(bar.low) : (typeof bar.low === 'number' ? bar.low : 0);
      const high = typeof bar.high === 'string' ? parseFloat(bar.high) : (typeof bar.high === 'number' ? bar.high : 0);
      const volume = typeof bar.volume === 'string' ? parseFloat(bar.volume) : (typeof bar.volume === 'number' ? bar.volume : 0);
      
      // 确保所有值都是有效数字，并且正确的顺序是[open, close, lowest, highest]
      // 注意：ECharts K线图要求的数据顺序是 [open, close, lowest, highest]
      ohlc[i] = [
        isNaN(open) ? 0 : open,
        isNaN(close) ? 0 : close,
        isNaN(low) ? 0 : low,
        isNaN(high) ? 0 : high
      ];
      vols[i] = isNaN(volume) ? 0 : volume;
      
      // 调试信息
      const ohlcItem = ohlc[i];
      if (ohlcItem) {
        console.log(`K线数据[${i}]:`, {
          time: dates[i],
          open: ohlcItem[0],
          close: ohlcItem[1],
          low: ohlcItem[2],
          high: ohlcItem[3],
          volume: vols[i]
        });
      }
    } else {
      // 为 undefined 的元素提供默认值
      dates[i] = '';
      ohlc[i] = [0, 0, 0, 0];
      vols[i] = 0;
    }
  }

  // 使用优化的缺口检测算法 - 只在需要时检测
  const gapSeriesData: GapData[] = detectGaps(bars, localKCategory || 'day');

  // 创建系列数据
  const candlestickSeries = createCandlestickSeries(ohlc, gapSeriesData, isDark || false);
  const indicatorSeries = createIndicatorSeries();
  const volumeSeries = createVolumeSeries(vols, isDark || false);

  // 合并所有系列
  const series = [candlestickSeries, ...indicatorSeries, volumeSeries];

  // 创建图表配置
  const options = createChartOptions(props, dates, ohlc, vols, series, isDark || false, localKCategory);

  // 设置图表选项
  try {
    console.log('设置K线图选项:', options);
    kChart.setOption(options, true);
    kChart.resize();
  } catch (error) {
    console.error('设置K线图选项时出错:', error);
  }

  return { kChart };
}