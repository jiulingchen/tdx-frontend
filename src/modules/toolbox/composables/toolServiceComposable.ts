/**
 * Tool Service Composable
 * 解耦版本：使用依赖注入，不直接依赖计算器模块
 */

import { ref, reactive } from 'vue'
import type { Ref } from 'vue'
import type { ICalculators } from '../types/calculators.interface'
import { createCalculatorsAdapter } from '../services/calculatorsAdapter'

// 工具服务状态
interface ToolServiceState {
  // 计算器相关
  compoundInterest: {
    principal: number
    rate: number
    time: number
    compoundFrequency: number
    result: {
      futureValue: number
      interestEarned: number
    } | null
  }
  
  roi: {
    initialInvestment: number
    finalValue: number
    result: number | null
  }
  
  annualizedReturn: {
    initialInvestment: number
    finalValue: number
    years: number
    result: number | null
  }
  
  valueAtRisk: {
    portfolioValue: number
    confidenceLevel: number
    volatility: number
    timeHorizon: number
    result: number | null
  }
  
  sharpeRatio: {
    portfolioReturn: number
    riskFreeRate: number
    portfolioVolatility: number
    result: number | null
  }
  
  maxDrawdown: {
    values: number[]
    result: {
      maxDrawdown: number
      peakIndex: number
      troughIndex: number
    } | null
  }
}

/**
 * Tool Service Composable 配置接口
 */
export interface UseToolServiceOptions {
  calculators?: ICalculators
}

/**
 * Tool Service Composable 返回值接口
 */
export interface UseToolServiceReturn {
  state: ToolServiceState
  loading: Ref<boolean>
  error: Ref<string | null>
  calculateCompoundInterest: () => void
  calculateRoi: () => void
  calculateAnnualizedReturn: () => void
  calculateValueAtRisk: () => void
  calculateSharpeRatio: () => void
  calculateMaxDrawdown: () => void
  resetCalculations: () => void
  initializeCalculations: () => void
}

/**
 * Tool Service Composable
 * @param options 配置选项，包含计算器接口
 */
export function useToolService(options: UseToolServiceOptions = {}): UseToolServiceReturn {
  // 使用依赖注入的计算器，如果没有提供则使用默认实现
  const calculators = options.calculators || createCalculatorsAdapter()

  // 工具服务状态
  const state = reactive<ToolServiceState>({
    compoundInterest: {
      principal: 10000,
      rate: 0.05,
      time: 10,
      compoundFrequency: 1,
      result: null
    },
    
    roi: {
      initialInvestment: 10000,
      finalValue: 15000,
      result: null
    },
    
    annualizedReturn: {
      initialInvestment: 10000,
      finalValue: 15000,
      years: 5,
      result: null
    },
    
    valueAtRisk: {
      portfolioValue: 100000,
      confidenceLevel: 95,
      volatility: 0.2,
      timeHorizon: 1,
      result: null
    },
    
    sharpeRatio: {
      portfolioReturn: 0.1,
      riskFreeRate: 0.03,
      portfolioVolatility: 0.15,
      result: null
    },
    
    maxDrawdown: {
      values: [],
      result: null
    }
  })
  
  // 加载状态
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  // 复利计算
  const calculateCompoundInterest = () => {
    try {
      state.compoundInterest.result = calculators.compoundInterestCalculator({
        principal: state.compoundInterest.principal,
        rate: state.compoundInterest.rate,
        time: state.compoundInterest.time,
        compoundFrequency: state.compoundInterest.compoundFrequency
      })
      error.value = null
    } catch (err: any) {
      error.value = err.message || '复利计算失败'
    }
  }
  
  // ROI计算
  const calculateRoi = () => {
    try {
      state.roi.result = calculators.roiCalculator({
        initialInvestment: state.roi.initialInvestment,
        finalValue: state.roi.finalValue
      })
      error.value = null
    } catch (err: any) {
      error.value = err.message || 'ROI计算失败'
    }
  }
  
  // 年化收益率计算
  const calculateAnnualizedReturn = () => {
    try {
      state.annualizedReturn.result = calculators.annualizedReturnCalculator({
        initialInvestment: state.annualizedReturn.initialInvestment,
        finalValue: state.annualizedReturn.finalValue,
        years: state.annualizedReturn.years
      })
      error.value = null
    } catch (err: any) {
      error.value = err.message || '年化收益率计算失败'
    }
  }
  
  // 风险价值计算
  const calculateValueAtRisk = () => {
    try {
      state.valueAtRisk.result = calculators.valueAtRiskCalculator({
        portfolioValue: state.valueAtRisk.portfolioValue,
        confidenceLevel: state.valueAtRisk.confidenceLevel,
        volatility: state.valueAtRisk.volatility,
        timeHorizon: state.valueAtRisk.timeHorizon
      })
      error.value = null
    } catch (err: any) {
      error.value = err.message || '风险价值计算失败'
    }
  }
  
  // 夏普比率计算
  const calculateSharpeRatio = () => {
    try {
      state.sharpeRatio.result = calculators.sharpeRatioCalculator({
        portfolioReturn: state.sharpeRatio.portfolioReturn,
        riskFreeRate: state.sharpeRatio.riskFreeRate,
        portfolioVolatility: state.sharpeRatio.portfolioVolatility
      })
      error.value = null
    } catch (err: any) {
      error.value = err.message || '夏普比率计算失败'
    }
  }
  
  // 最大回撤计算
  const calculateMaxDrawdown = () => {
    try {
      state.maxDrawdown.result = calculators.maxDrawdownCalculator(state.maxDrawdown.values)
      error.value = null
    } catch (err: any) {
      error.value = err.message || '最大回撤计算失败'
    }
  }
  
  // 重置所有计算结果
  const resetCalculations = () => {
    state.compoundInterest.result = null
    state.roi.result = null
    state.annualizedReturn.result = null
    state.valueAtRisk.result = null
    state.sharpeRatio.result = null
    state.maxDrawdown.result = null
    error.value = null
  }
  
  // 初始化计算
  const initializeCalculations = () => {
    calculateCompoundInterest()
    calculateRoi()
    calculateAnnualizedReturn()
    calculateValueAtRisk()
    calculateSharpeRatio()
  }
  
  return {
    state,
    loading,
    error,
    calculateCompoundInterest,
    calculateRoi,
    calculateAnnualizedReturn,
    calculateValueAtRisk,
    calculateSharpeRatio,
    calculateMaxDrawdown,
    resetCalculations,
    initializeCalculations
  }
}
