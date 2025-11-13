/**
 * 因子模型Store
 * 管理因子模型相关的状态
 */

import { defineStore } from 'pinia'
import type {
  Factor,
  FactorClassification,
  ModelEvaluationResult,
  FactorBacktestResult
} from './types/factorModelTypes'

export interface FactorModelState {
  // 因子库
  factors: Record<string, Factor>
  classifications: FactorClassification[]
  selectedFactor: Factor | null
  
  // 模型训练
  models: Record<string, any>
  trainingJobs: Record<string, {
    modelId: string
    status: 'training' | 'completed' | 'failed'
    progress: number
    message?: string
  }>
  
  // 回测结果
  backtestResults: Record<string, FactorBacktestResult>
  
  // 评估结果
  evaluationResults: Record<string, ModelEvaluationResult>
  
  // 加载状态
  loading: {
    factors: boolean
    classifications: boolean
    training: boolean
    backtest: boolean
    evaluation: boolean
  }
  
  // 错误状态
  errors: {
    factors: string | null
    classifications: string | null
    training: string | null
    backtest: string | null
    evaluation: string | null
  }
}

export const useFactorModelStore = defineStore('factorModel', {
  state: (): FactorModelState => ({
    factors: {},
    classifications: [],
    selectedFactor: null,
    models: {},
    trainingJobs: {},
    backtestResults: {},
    evaluationResults: {},
    loading: {
      factors: false,
      classifications: false,
      training: false,
      backtest: false,
      evaluation: false
    },
    errors: {
      factors: null,
      classifications: null,
      training: null,
      backtest: null,
      evaluation: null
    }
  }),
  
  getters: {
    /**
     * 获取所有因子列表
     */
    allFactors: (state): Factor[] => {
      return Object.values(state.factors)
    },
    
    /**
     * 根据分类获取因子
     */
    factorsByCategory: (state) => (category: string): Factor[] => {
      return Object.values(state.factors).filter(f => f.category === category)
    },
    
    /**
     * 根据状态获取因子
     */
    factorsByStatus: (state) => (status: 'active' | 'inactive' | 'draft'): Factor[] => {
      return Object.values(state.factors).filter(f => f.status === status)
    },
    
    /**
     * 获取所有模型列表
     */
    allModels: (state): any[] => {
      return Object.values(state.models)
    },
    
    /**
     * 获取训练中的任务
     */
    trainingTasks: (state): any[] => {
      return Object.values(state.trainingJobs).filter(job => job.status === 'training')
    }
  },
  
  actions: {
    /**
     * 设置因子
     */
    setFactor(factor: Factor) {
      this.factors[factor.id] = factor
    },
    
    /**
     * 设置多个因子
     */
    setFactors(factors: Factor[]) {
      factors.forEach(factor => {
        this.factors[factor.id] = factor
      })
    },
    
    /**
     * 移除因子
     */
    removeFactor(factorId: string) {
      delete this.factors[factorId]
      if (this.selectedFactor?.id === factorId) {
        this.selectedFactor = null
      }
    },
    
    /**
     * 设置分类
     */
    setClassifications(classifications: FactorClassification[]) {
      this.classifications = classifications
    },
    
    /**
     * 设置选中的因子
     */
    setSelectedFactor(factor: Factor | null) {
      this.selectedFactor = factor
    },
    
    /**
     * 设置模型
     */
    setModel(modelId: string, model: any) {
      this.models[modelId] = model
    },
    
    /**
     * 设置训练任务
     */
    setTrainingJob(modelId: string, job: {
      modelId: string
      status: 'training' | 'completed' | 'failed'
      progress: number
      message?: string
    }) {
      this.trainingJobs[modelId] = job
    },
    
    /**
     * 设置回测结果
     */
    setBacktestResult(factorName: string, result: FactorBacktestResult) {
      this.backtestResults[factorName] = result
    },
    
    /**
     * 设置评估结果
     */
    setEvaluationResult(modelId: string, result: ModelEvaluationResult) {
      this.evaluationResults[modelId] = result
    },
    
    /**
     * 清除所有数据
     */
    clearAll() {
      this.factors = {}
      this.classifications = []
      this.selectedFactor = null
      this.models = {}
      this.trainingJobs = {}
      this.backtestResults = {}
      this.evaluationResults = {}
      this.errors = {
        factors: null,
        classifications: null,
        training: null,
        backtest: null,
        evaluation: null
      }
    }
  }
})


