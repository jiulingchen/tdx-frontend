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

// 格式化日期标签 - 始终使用YYYY-MM-DD格式显示日期
export const formatDateLabel = (val: string | number, isMinuteCategory: boolean): string => {
  // 对于K线图，我们始终使用YYYY-MM-DD格式显示日期，即使是分钟级别的数据也只显示日期部分
  if (typeof val === 'string') {
    // 常见格式：'YYYY-MM-DD' 或 含时间字符串
    const d = new Date(val);
    if (!Number.isNaN(d.getTime())) {
      // 始终使用日期格式，不包含时间
      return formatDateOut(d, false);
    }
    // 无法解析则尽量截取日期部分
    // 确保返回"YYYY-MM-DD"格式
    if (val.length >= 10) {
      return val.slice(0, 10);
    }
    return val;
  }
  if (typeof val === 'number') {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val) : formatDateOut(d, false);
  }
  return String(val);
};

// 格式化鼠标悬停时的时间显示 - 使用YYYY-MM-DD HH:mm:ss格式
export const formatTooltipTime = (val: string | number): string => {
  if (typeof val === 'string') {
    const d = new Date(val);
    if (!Number.isNaN(d.getTime())) {
      return formatDateOut(d, true);
    }
    return val;
  }
  if (typeof val === 'number') {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val) : formatDateOut(d, true);
  }
  return String(val);
};

// 格式化 tooltip 显示内容
export const formatTooltipContent = (params: any[]) => {
  if (!params || params.length === 0) {
    return '';
  }

  // 使用完整的时间格式化
  let tooltipContent = formatTooltipTime(params[0].name) + '<br/>';

  // 分离K线数据和其他指标数据
  const klineParam = params.find((p: any) => p.seriesName === 'K线');
  const otherParams = params.filter((p: any) => p.seriesName !== 'K线');

  // 处理K线数据
  if (klineParam) {
    const data = klineParam.data;
    if (data && Array.isArray(data) && data.length >= 4) {
      const open = Number(data[1]);
      const close = Number(data[2]);
      const low = Number(data[3]);
      const high = Number(data[4]);

      if (!isNaN(open) && !isNaN(close) && !isNaN(low) && !isNaN(high) &&
          isFinite(open) && isFinite(close) && isFinite(low) && isFinite(high)) {
        tooltipContent += `开盘: ${open.toFixed(2)}<br/>`;
        tooltipContent += `收盘: ${close.toFixed(2)}<br/>`;
        tooltipContent += `最低: ${low.toFixed(2)}<br/>`;
        tooltipContent += `最高: ${high.toFixed(2)}<br/>`;

        // 计算涨跌幅
        const preClose = open; // 简化处理，实际应该从前一根K线获取
        if (preClose && preClose !== 0) {
          const change = ((close - preClose) / preClose * 100).toFixed(2);
          tooltipContent += `涨跌幅: ${change}%<br/>`;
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