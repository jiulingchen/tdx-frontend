/**
 * MA指标计算工具函数
 */

// 计算移动平均线 - 优化版本
export const calculateMA = (data: any[], period: number): number[] => {
  // 在生产环境中减少日志输出
  if (import.meta.env.MODE === 'development') {
    // console.log(`计算MA${period}:`, { dataLength: data.length, period });
  }

  const result: number[] = [];

  // 检查输入数据
  if (!data || data.length === 0 || period <= 0) {
    if (import.meta.env.MODE === 'development') {
      // console.warn('MA计算失败: 无效的输入数据或周期', { data, period });
    }
    return result;
  }

  // 预分配数组大小以提高性能
  result.length = data.length;

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result[i] = NaN;
      continue;
    }

    // 使用滑动窗口优化计算
    let sum = 0;
    for (let j = 0; j < period; j++) {
      const value = data[i - j].close;
      if (value === undefined || value === null || isNaN(value)) {
        result[i] = NaN;
        sum = NaN;
        break;
      }
      sum += value;
    }

    // 只有当sum有效时才计算平均值
    if (!isNaN(sum)) {
      result[i] = sum / period;
      // 在开发环境中添加调试信息
      if (import.meta.env.MODE === 'development' && i < 5) {
        // console.log(`MA${period}[${i}]: sum=${sum}, value=${result[i]}`);
      }
    } else {
      result[i] = NaN;
    }
  }

  if (import.meta.env.MODE === 'development') {
    // console.log(`MA${period}计算完成，结果长度:`, result.length);
  }
  return result;
};
