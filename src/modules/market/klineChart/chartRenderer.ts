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
      if (!gap) continue;
      
      // 确保缺口区域覆盖整个K线柱，从startIndex到endIndex
      // 对于向上缺口和向下缺口，需要确保坐标正确
      let lowValue = 0, highValue = 0;

      if (gap.type === 'up') {
        // 向上缺口：从上一根K线的最高价到当前K线的最低价
        lowValue = gap.low || 0;   // prevBar.high
        highValue = gap.high || 0; // currentBar.low
      } else if (gap.type === 'down') {
        // 向下缺口：从当前K线的最高价到上一根K线的最低价
        lowValue = gap.low || 0;   // currentBar.high
        highValue = gap.high || 0; // prevBar.low
      }

      // 确保low < high
      const actualLow = Math.min(lowValue, highValue);
      const actualHigh = Math.max(lowValue, highValue);

      // 确保索引有效（使用ohlc数组的长度来限制索引范围）
      const startIndex = Math.max(0, Math.min(gap.startIndex || 0, ohlc.length - 1));
      const endIndex = Math.max(startIndex, Math.min(gap.endIndex || startIndex, ohlc.length - 1));

      // 确保价格值有效
      if (actualLow > 0 && actualHigh > 0 && actualLow < actualHigh) {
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
    }

    if (markAreas.length > 0) {
      candlestickSeries.markArea = {
        data: markAreas,
        itemStyle: {
          color: 'rgba(128, 128, 128, 0.3)', // 增加透明度，使阴影更明显
          borderColor: 'rgba(128, 128, 128, 0.6)', // 边框颜色
          borderWidth: 1,
          borderType: 'solid'
        },
        emphasis: {
          itemStyle: {
            color: 'rgba(128, 128, 128, 0.4)', // 悬停时更明显
            borderColor: 'rgba(128, 128, 128, 0.8)',
            borderWidth: 1.5
          }
        },
        blur: {
          itemStyle: {
            color: 'rgba(128, 128, 128, 0.25)' // 失焦时稍微淡一点
          }
        },
        silent: false // 允许交互
      };
    } else {
      console.warn('跳空缺口数据无效，未设置markArea')
    }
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
  if (!klineRef || !props.symbol) {
    // 如果有图表实例但没有symbol，清理图表
    if (kChart) {
      try {
        kChart.clear();
      } catch (e) {
        // 忽略清理错误
      }
    }
    return { kChart };
  }

  // 如果没有数据，显示空图表而不是清空
  if (!props.bars || props.bars.length === 0) {
    // 如果有图表实例但没有数据，显示空状态
    if (kChart) {
      try {
        kChart.setOption({
          title: {
            text: '暂无数据',
            left: 'center',
            top: 'center',
            textStyle: {
              color: isDark ? '#ffffff' : '#666666',
              fontSize: 16
            }
          },
          xAxis: { type: 'category', data: [] },
          yAxis: { type: 'value' },
          series: []
        }, true);
      } catch (e) {
        // 忽略设置选项错误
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
    // 强制重新创建图表实例以确保数据更新
    else {
      try {
        kChart.dispose();
      } catch (e) {
        console.warn('Error disposing chart:', e);
      }
      kChart = echarts.init(klineRef);
    }
    
    // 确保图表实例有效
    if (!kChart) {
      kChart = echarts.init(klineRef);
    }
    
  } catch (error) {
    console.error('Chart initialization error:', error);
    // 如果初始化失败，尝试重新初始化
    try {
      if (kChart) {
        kChart.dispose();
      }
      kChart = echarts.init(klineRef);
    } catch (initError) {
      console.error('Chart re-initialization failed:', initError);
      // 如果重新初始化也失败，返回当前状态
      return { kChart };
    }
  }

  // 准备数据
  const bars = props.bars as Schemas.Bar[];
  const len = bars.length;

      // 展开Proxy对象获取真实数据
      const firstBarData = bars[0] ? {
        time: bars[0].time,
        open: bars[0].open,
        high: bars[0].high,
        low: bars[0].low,
        close: bars[0].close,
        volume: bars[0].volume
      } : null;
      
      const lastBarData = bars[len - 1] ? {
        time: bars[len - 1].time,
        open: bars[len - 1].open,
        high: bars[len - 1].high,
        low: bars[len - 1].low,
        close: bars[len - 1].close,
        volume: bars[len - 1].volume
      } : null;


      
      // 数据质量检查（仅在数据量足够多时检查，避免误报）
      if (firstBarData && lastBarData && len >= 3) {
        const timeDiff = new Date(lastBarData.time).getTime() - new Date(firstBarData.time).getTime();
        const timeDiffMinutes = timeDiff / (1000 * 60);
        
        // 根据K线周期估算期望的最小时间范围
        // 如果有N条数据，期望的时间范围至少应该是 (N-1) * 周期
        const category = localKCategory || props.kCategory || 'day';
        let expectedMinMinutes = 0;
        
        // 估算每个周期对应的分钟数
        if (category.includes('m')) {
          // 分钟级别：1m, 5m, 15m, 30m, 60m
          const periodMinutes = parseInt(category.replace('m', '')) || 1;
          expectedMinMinutes = (len - 1) * periodMinutes * 0.8; // 允许20%的误差
        } else if (category === 'day') {
          expectedMinMinutes = (len - 1) * 24 * 60 * 0.8; // 日线
        } else if (category === 'week') {
          expectedMinMinutes = (len - 1) * 7 * 24 * 60 * 0.8; // 周线
        } else if (category === 'month') {
          expectedMinMinutes = (len - 1) * 30 * 24 * 60 * 0.8; // 月线
        } else {
          expectedMinMinutes = (len - 1) * 24 * 60 * 0.5; // 其他情况，保守估计
        }
        
        // 只有当实际时间范围明显小于期望范围时才警告（至少小于期望的10%）
        // 并且只在开发环境下显示警告，避免生产环境过多的日志
        // 对于周K和月K数据，由于可能存在节假日、停牌等情况，阈值应该更宽松
        const threshold = (category === 'week' || category === 'month') ? 0.05 : 0.1
        if (expectedMinMinutes > 0 && timeDiffMinutes < expectedMinMinutes * threshold && 
            (import.meta.env.DEV || import.meta.env.MODE === 'development')) {
          console.warn(`⚠️ 警告：数据时间范围异常！期望至少 ${expectedMinMinutes.toFixed(1)} 分钟，实际只有 ${timeDiffMinutes.toFixed(1)} 分钟`);
          console.warn(`⚠️ 这可能是后端数据问题，请检查API返回的数据质量（周期：${category}，数据量：${len}）`);
        }
      }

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
        // K线数据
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
  const options = createChartOptions(props, dates, series, isDark || false, localKCategory);

  // 设置图表选项
  try {
        // 设置K线图选项
        kChart.setOption(options, true);
        kChart.resize();
        
  } catch (error) {
    console.error('Error setting chart options:', error);
    // 设置K线图选项时出错
  }

  return { kChart };
}