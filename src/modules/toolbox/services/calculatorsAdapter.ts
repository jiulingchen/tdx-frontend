/**
 * 计算器适配器
 * 将 calculators 模块适配为 ICalculators 接口
 */

import * as calculators from '../utils/calculators'
import type { ICalculators } from '../types/calculators.interface'

/**
 * 创建计算器适配器
 */
export function createCalculatorsAdapter(): ICalculators {
  return {
    compoundInterestCalculator: calculators.compoundInterestCalculator,
    roiCalculator: calculators.roiCalculator,
    annualizedReturnCalculator: calculators.annualizedReturnCalculator,
    valueAtRiskCalculator: calculators.valueAtRiskCalculator,
    sharpeRatioCalculator: calculators.sharpeRatioCalculator,
    maxDrawdownCalculator: calculators.maxDrawdownCalculator
  }
}

