/**
 * K线图数据格式化工具函数
 */

// 统一格式化，根据周期切换格式
const formatDateOut = (d: Date, withTime: boolean) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  if (!withTime) {
    return `${y}-${m}-${da}`;
  }
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${da} ${hh}:${mm}:${ss}`;
};

// 格式化日期标签 - 根据时间周期使用不同的显示格式
export const formatDateLabel = (val: string | number, isMinuteCategory: boolean, period?: string): string => {
  let date: Date;
  
  // 解析日期
  if (typeof val === 'string') {
    let dateStr = val.trim();
    
    // 如果是标准的YYYY-MM-DD格式
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      date = new Date(dateStr);
    }
    // 如果是YYYY-MM-DD HH:mm:ss格式
    else if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(dateStr)) {
      date = new Date(dateStr);
    }
    // 如果是YYYY-MM-DDTHH:mm:ss格式
    else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(dateStr)) {
      date = new Date(dateStr);
    }
    // 尝试直接解析
    else {
      date = new Date(dateStr);
    }
  } else if (typeof val === 'number') {
    // 处理时间戳（毫秒或秒）
    let timestamp = val;
    // 如果是秒级时间戳，转换为毫秒
    if (timestamp < 10000000000) {
      timestamp = timestamp * 1000;
    }
    date = new Date(timestamp);
  } else {
    return String(val);
  }
  
  // 检查日期是否有效
  if (Number.isNaN(date.getTime())) {
    return String(val);
  }
  
  // 根据时间周期决定显示格式
  if (isMinuteCategory || period === '1m' || period === '5m' || period === '15m' || period === '30m' || period === '60m') {
    // 分钟级别：显示 MM-DD HH:mm 格式
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hours}:${minutes}`;
  } else if (period === 'week') {
    // 周K：显示 YYYY-MM-DD 格式
    return formatDateOut(date, false);
  } else if (period === 'month') {
    // 月K：显示 YYYY-MM 格式
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  } else {
    // 日K：显示 YYYY-MM-DD 格式
    return formatDateOut(date, false);
  }
};

// 格式化鼠标悬停时的时间显示 - 根据周期使用不同格式
export const formatTooltipTime = (val: string | number, period?: string): string => {
  let date: Date;
  
  // 解析日期
  if (typeof val === 'string') {
    let dateStr = val.trim();
    
    // 如果是标准的YYYY-MM-DD格式
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      date = new Date(dateStr);
    }
    // 如果是YYYY-MM-DD HH:mm:ss格式
    else if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(dateStr)) {
      date = new Date(dateStr);
    }
    // 如果是YYYY-MM-DDTHH:mm:ss格式
    else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(dateStr)) {
      date = new Date(dateStr);
    }
    // 尝试直接解析
    else {
      date = new Date(dateStr);
    }
  } else if (typeof val === 'number') {
    // 处理时间戳（毫秒或秒）
    let timestamp = val;
    // 如果是秒级时间戳，转换为毫秒
    if (timestamp < 10000000000) {
      timestamp = timestamp * 1000;
    }
    date = new Date(timestamp);
  } else {
    return String(val);
  }
  
  // 检查日期是否有效
  if (Number.isNaN(date.getTime())) {
    return String(val);
  }
  
  // 根据时间周期决定显示格式
  if (period === '1m' || period === '5m' || period === '15m' || period === '30m' || period === '60m') {
    // 分钟级别：显示 YYYY-MM-DD HH:mm 格式
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  } else if (period === 'week') {
    // 周K：显示 YYYY-MM-DD 格式
    return formatDateOut(date, false);
  } else if (period === 'month') {
    // 月K：显示 YYYY-MM-DD 格式
    return formatDateOut(date, false);
  } else {
    // 日K：显示 YYYY-MM-DD 格式
    return formatDateOut(date, false);
  }
};

// 格式化 tooltip 显示内容
export const formatTooltipContent = (params: any[], period?: string, bars?: any[]) => {
  if (!params || params.length === 0) {
    return '';
  }

  // 使用完整的时间格式化
  let tooltipContent = formatTooltipTime(params[0].name, period) + '<br/>';

  // 分离K线数据和其他指标数据
  const klineParam = params.find((p: any) => p.seriesName === 'K线');
  const otherParams = params.filter((p: any) => p.seriesName !== 'K线');

  // 处理K线数据
  if (klineParam) {
    const data = klineParam.data;
    if (data && Array.isArray(data) && data.length >= 4) {
      // ECharts K线数据格式: [open, close, low, high]
      const open = Number(data[1]);
      const close = Number(data[2]);
      const low = Number(data[3]);
      const high = Number(data[4]);

      if (!isNaN(open) && !isNaN(close) && !isNaN(low) && !isNaN(high) &&
          isFinite(open) && isFinite(close) && isFinite(low) && isFinite(high)) {
        tooltipContent += `开盘: ${open.toFixed(3)}<br/>`;
        tooltipContent += `收盘: ${close.toFixed(3)}<br/>`;
        tooltipContent += `最低: ${low.toFixed(3)}<br/>`;
        tooltipContent += `最高: ${high.toFixed(3)}<br/>`;

        // 计算涨跌幅 (相对于前收盘价)
        // 如果有bars数组，使用前一根K线的收盘价作为前收盘价
        let prevClose = 0
        if (bars && Array.isArray(bars) && klineParam.dataIndex !== undefined) {
          const currentIndex = klineParam.dataIndex
          if (currentIndex > 0 && bars[currentIndex - 1]) {
            const prevBar = bars[currentIndex - 1]
            prevClose = typeof prevBar.close === 'number' ? prevBar.close : (typeof prevBar.close === 'string' ? parseFloat(prevBar.close) : 0)
          }
        }
        
        // 如果有前收盘价，使用前收盘价计算涨跌幅；否则使用开盘价作为参考
        if (prevClose && prevClose !== 0) {
          const changeValue = (close - prevClose) / prevClose * 100
          const change = changeValue.toFixed(2)
          const changeSymbol = changeValue >= 0 ? '+' : ''
          tooltipContent += `涨跌幅: ${changeSymbol}${change}%<br/>`
        } else if (open && open !== 0) {
          // 如果没有前收盘价，使用开盘价作为参考（仅作为备选方案）
          const changeValue = (close - open) / open * 100
          const change = changeValue.toFixed(2)
          const changeSymbol = changeValue >= 0 ? '+' : ''
          tooltipContent += `涨跌幅: ${changeSymbol}${change}%<br/>`
        }
      } else {
        tooltipContent += '开盘: --<br/>收盘: --<br/>最低: --<br/>最高: --<br/>';
      }
    } else {
      tooltipContent += '开盘: --<br/>收盘: --<br/>最低: --<br/>最高: --<br/>';
    }
  }

  // 处理其他指标数据
  otherParams.forEach((param: any) => {
    if (param.value !== undefined && param.value !== null && !isNaN(param.value)) {
      // 对于MACD的柱状图，特殊处理显示
      if (param.seriesName === 'MACD柱') {
        tooltipContent += `${param.marker}MACD: ${Number(param.value).toFixed(2)}<br/>`;
      } else {
        tooltipContent += `${param.marker}${param.seriesName}: ${Number(param.value).toFixed(2)}<br/>`;
      }
    }
  });

  return tooltipContent;
};
