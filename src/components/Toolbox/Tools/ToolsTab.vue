<template>
  <div class="tool-sections">
    <CompoundInterestCalculator
      ref="compoundInterestRef"
      @calculate="handleCompoundInterest"
    />
    <RoiCalculator
      ref="roiRef"
      @calculate="handleRoi"
    />
    <AnnualizedReturnCalculator
      ref="annualizedReturnRef"
      @calculate="handleAnnualizedReturn"
    />
    <ValueAtRiskCalculator
      ref="valueAtRiskRef"
      @calculate="handleValueAtRisk"
    />
    <SharpeRatioCalculator
      ref="sharpeRatioRef"
      @calculate="handleSharpeRatio"
    />
    <MaxDrawdownCalculator
      ref="maxDrawdownRef"
      @calculate="handleMaxDrawdown"
      @reset="handleReset"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CompoundInterestCalculator from './CompoundInterestCalculator.vue'
import RoiCalculator from './RoiCalculator.vue'
import AnnualizedReturnCalculator from './AnnualizedReturnCalculator.vue'
import ValueAtRiskCalculator from './ValueAtRiskCalculator.vue'
import SharpeRatioCalculator from './SharpeRatioCalculator.vue'
import MaxDrawdownCalculator from './MaxDrawdownCalculator.vue'
import type { UseToolServiceReturn } from '@/modules/toolbox'

// 通过 props 接收计算服务，避免直接依赖
const props = defineProps<{
  toolService: UseToolServiceReturn
}>()

// 组件引用
const compoundInterestRef = ref<InstanceType<typeof CompoundInterestCalculator> | null>(null)
const roiRef = ref<InstanceType<typeof RoiCalculator> | null>(null)
const annualizedReturnRef = ref<InstanceType<typeof AnnualizedReturnCalculator> | null>(null)
const valueAtRiskRef = ref<InstanceType<typeof ValueAtRiskCalculator> | null>(null)
const sharpeRatioRef = ref<InstanceType<typeof SharpeRatioCalculator> | null>(null)
const maxDrawdownRef = ref<InstanceType<typeof MaxDrawdownCalculator> | null>(null)

const handleCompoundInterest = (params: {
  principal: number
  rate: number
  time: number
  compoundFrequency: number
}) => {
  if (props.toolService) {
    props.toolService.state.compoundInterest.principal = params.principal
    props.toolService.state.compoundInterest.rate = params.rate
    props.toolService.state.compoundInterest.time = params.time
    props.toolService.state.compoundInterest.compoundFrequency = params.compoundFrequency
    props.toolService.calculateCompoundInterest()
    if (compoundInterestRef.value && props.toolService.state.compoundInterest.result) {
      compoundInterestRef.value.setResult(props.toolService.state.compoundInterest.result)
    }
  }
}

const handleRoi = (params: {
  initialInvestment: number
  finalValue: number
}) => {
  if (props.toolService) {
    props.toolService.state.roi.initialInvestment = params.initialInvestment
    props.toolService.state.roi.finalValue = params.finalValue
    props.toolService.calculateRoi()
    if (roiRef.value) {
      roiRef.value.setResult(props.toolService.state.roi.result)
    }
  }
}

const handleAnnualizedReturn = (params: {
  initialInvestment: number
  finalValue: number
  years: number
}) => {
  if (props.toolService) {
    props.toolService.state.annualizedReturn.initialInvestment = params.initialInvestment
    props.toolService.state.annualizedReturn.finalValue = params.finalValue
    props.toolService.state.annualizedReturn.years = params.years
    props.toolService.calculateAnnualizedReturn()
    if (annualizedReturnRef.value) {
      annualizedReturnRef.value.setResult(props.toolService.state.annualizedReturn.result)
    }
  }
}

const handleValueAtRisk = (params: {
  portfolioValue: number
  confidenceLevel: number
  volatility: number
  timeHorizon: number
}) => {
  if (props.toolService) {
    props.toolService.state.valueAtRisk.portfolioValue = params.portfolioValue
    props.toolService.state.valueAtRisk.confidenceLevel = params.confidenceLevel
    props.toolService.state.valueAtRisk.volatility = params.volatility
    props.toolService.state.valueAtRisk.timeHorizon = params.timeHorizon
    props.toolService.calculateValueAtRisk()
    if (valueAtRiskRef.value) {
      valueAtRiskRef.value.setResult(props.toolService.state.valueAtRisk.result)
    }
  }
}

const handleSharpeRatio = (params: {
  portfolioReturn: number
  riskFreeRate: number
  portfolioVolatility: number
}) => {
  if (props.toolService) {
    props.toolService.state.sharpeRatio.portfolioReturn = params.portfolioReturn
    props.toolService.state.sharpeRatio.riskFreeRate = params.riskFreeRate
    props.toolService.state.sharpeRatio.portfolioVolatility = params.portfolioVolatility
    props.toolService.calculateSharpeRatio()
    if (sharpeRatioRef.value) {
      sharpeRatioRef.value.setResult(props.toolService.state.sharpeRatio.result)
    }
  }
}

const handleMaxDrawdown = (values: number[]) => {
  if (props.toolService) {
    props.toolService.state.maxDrawdown.values = values
    props.toolService.calculateMaxDrawdown()
    if (maxDrawdownRef.value) {
      maxDrawdownRef.value.setResult(props.toolService.state.maxDrawdown.result)
    }
  }
}

const handleReset = () => {
  if (props.toolService) {
    props.toolService.resetCalculations()
    if (maxDrawdownRef.value) {
      maxDrawdownRef.value.setResult(null)
    }
  }
}
</script>

