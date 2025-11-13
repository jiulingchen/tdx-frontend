/**
 * 因子模型服务 Composable
 * 提供因子库管理、因子构造与标准化、模型训练与评估等功能
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { FactorModelApiService } from '../factorModelApiService'
import { useFactorModelStore } from '../factorModelStore'
import type {
  Factor,
  FactorClassification,
  FactorConstructionConfig,
  FactorStandardizationConfig,
  ModelTrainingConfig,
  FactorBacktestResult
} from '../types/factorModelTypes'

const DEFAULT_ALPHA_FACTOR_NAMES: Set<string> = (() => {
  const names = new Set<string>()
  for (let i = 1; i <= 101; i += 1) {
    const plain = `alpha${i}`
    const padded = `alpha${i.toString().padStart(3, '0')}`
    names.add(plain.toLowerCase())
    names.add(padded.toLowerCase())
  }
  return names
})()

const isDefaultAlphaFactorName = (name?: string): boolean => {
  if (!name) return false
  return DEFAULT_ALPHA_FACTOR_NAMES.has(name.toLowerCase())
}

const inferParameterType = (typeValue: unknown, options?: unknown): Factor['parameters'][number]['type'] => {
  if (options && Array.isArray(options)) {
    return 'select'
  }

  if (typeof typeValue === 'string') {
    const lowered = typeValue.toLowerCase()
    if (['number', 'float', 'double', 'int', 'integer', 'decimal'].includes(lowered)) {
      return 'number'
    }
    if (['bool', 'boolean'].includes(lowered)) {
      return 'boolean'
    }
    if (['select', 'enum', 'choice', 'choices'].includes(lowered)) {
      return 'select'
    }
    if (['string', 'text', 'str', 'varchar'].includes(lowered)) {
      return 'string'
    }
  }

  if (typeof typeValue === 'number') {
    return 'number'
  }
  if (typeof typeValue === 'boolean') {
    return 'boolean'
  }

  return 'string'
}

const normalizeParameters = (parameters: unknown): Factor['parameters'] => {
  if (!parameters) return []

  if (Array.isArray(parameters)) {
    return parameters.map((param, index) => {
      if (param && typeof param === 'object') {
        const value = param as Record<string, any>
        const name = (value.name ?? value.id ?? value.key ?? `param_${index}`).toString()
        const options = value.options ?? value.choices ?? value.enum
        return {
          name,
          type: inferParameterType(value.type ?? value.paramType ?? typeof value.default, options),
          default: value.default ?? value.defaultValue ?? value.value ?? null,
          required: Boolean(value.required ?? value.isRequired ?? false),
          description: value.description ?? value.desc ?? '',
          options
        }
      }

      const inferredType = typeof param
      return {
        name: `param_${index}`,
        type: inferParameterType(inferredType),
        default: param,
        required: false,
        description: ''
      }
    })
  }

  if (typeof parameters === 'object') {
    return Object.entries(parameters as Record<string, any>).map(([key, value]) => {
      if (value && typeof value === 'object') {
        const options = value.options ?? value.choices ?? value.enum
        return {
          name: key,
          type: inferParameterType(value.type ?? value.paramType ?? typeof value.default, options),
          default: value.default ?? value.defaultValue ?? value.value ?? null,
          required: Boolean(value.required ?? value.isRequired ?? false),
          description: value.description ?? value.desc ?? '',
          options
        }
      }
      const inferredType = typeof value
      return {
        name: key,
        type: inferParameterType(inferredType),
        default: value,
        required: false,
        description: ''
      }
    })
  }

  return []
}

const normalizeFactor = (factor: Partial<Factor>): Factor => {
  const inferredName = (factor.name || factor.id || '').toString()
  const inferredId = (factor.id || factor.name || '').toString()
  const fallbackIdentifier = inferredId || inferredName || 'unknown-factor'
  const resolvedName = inferredName || fallbackIdentifier
  const resolvedId = inferredId || fallbackIdentifier

  const isDefaultAlpha = isDefaultAlphaFactorName(resolvedName) || isDefaultAlphaFactorName(resolvedId)

  const resolvedStatus: Factor['status'] = isDefaultAlpha
    ? 'active'
    : (factor.status ?? 'inactive')

  return {
    ...factor,
    id: resolvedId,
    name: resolvedName,
    status: resolvedStatus,
    description: factor.description ?? '',
    category: factor.category ?? 'unknown',
    subcategory: factor.subcategory,
    parameters: normalizeParameters(factor.parameters),
    version: factor.version ?? '1.0.0',
    author: factor.author ?? 'system',
    created_at: factor.created_at ?? new Date().toISOString(),
    updated_at: factor.updated_at ?? new Date().toISOString()
  } as Factor
}

export function useFactorModel() {
  const store = useFactorModelStore()
  
  // 响应式状态
  const loading = computed(() => store.loading)
  const errors = computed(() => store.errors)
  const factors = computed(() => store.allFactors)
  const classifications = computed(() => store.classifications)
  const selectedFactor = computed(() => store.selectedFactor)
  const models = computed(() => store.allModels)
  const trainingTasks = computed(() => store.trainingTasks)
  
  // 因子库管理
  const factorList = ref<Factor[]>([])
  const factorListLoading = ref(false)
  const factorListPage = ref(1)
  const factorListPageSize = ref(10)
  const factorListTotal = ref(0)
  const factorListKeyword = ref('')
  const factorListCategory = ref<string>('')
  
  /**
   * 加载因子列表
   */
  const loadFactors = async (params?: {
    category?: string
    keyword?: string
    page?: number
    pageSize?: number
  }) => {
    store.loading.factors = true
    store.errors.factors = null
    
    const keyword = (params?.keyword ?? factorListKeyword.value ?? '').trim()
    const category = params?.category ?? factorListCategory.value ?? ''
    const currentPage = params?.page || factorListPage.value
    const currentPageSize = params?.pageSize || factorListPageSize.value
    const needsFiltering = Boolean(keyword) || Boolean(category)
    
    try {
      if (needsFiltering) {
        // 后端暂不支持 keyword/category 过滤，前端需要聚合并过滤
        const aggregatedFactors: Factor[] = []
        const FETCH_PAGE_SIZE = 100
        const MAX_FETCH_PAGES = 10
        const MAX_FACTORS_FOR_FILTERING = 2000
        let page = 1
        let total = 0
        
        while (page <= MAX_FETCH_PAGES && aggregatedFactors.length < MAX_FACTORS_FOR_FILTERING) {
          const result = await FactorModelApiService.library.listFactors({
            page,
            pageSize: FETCH_PAGE_SIZE
          })
          
          const items = Array.isArray(result.items) ? result.items.map((item) => normalizeFactor(item)) : []
          aggregatedFactors.push(...items)
          total = result.total || aggregatedFactors.length
          
          const fetchedAll = aggregatedFactors.length >= total || items.length < FETCH_PAGE_SIZE
          if (fetchedAll) {
            break
          }
          
          page += 1
        }
        
        let filteredFactors = aggregatedFactors
        
        if (keyword) {
          const lowerKeyword = keyword.toLowerCase()
          filteredFactors = filteredFactors.filter(factor =>
            factor.name?.toLowerCase().includes(lowerKeyword) ||
            factor.description?.toLowerCase().includes(lowerKeyword) ||
            factor.id?.toLowerCase().includes(lowerKeyword)
          )
        }
        
        if (category) {
          filteredFactors = filteredFactors.filter(factor => factor.category === category)
        }
        
        factorListTotal.value = filteredFactors.length
        
        const start = (currentPage - 1) * currentPageSize
        const end = start + currentPageSize
        const pagedFactors = filteredFactors.slice(start, end)
        
        factorList.value = pagedFactors
        
        if (pagedFactors.length > 0) {
          store.setFactors(pagedFactors)
        } else {
          store.setFactors([])
        }
        
        return { items: pagedFactors, total: filteredFactors.length }
      }
      
      const result = await FactorModelApiService.library.listFactors({
        page: currentPage,
        pageSize: currentPageSize
      })
      
      const normalizedItems = Array.isArray(result.items)
        ? result.items.map((item) => normalizeFactor(item))
        : []
      factorList.value = normalizedItems
      factorListTotal.value = result.total || normalizedItems.length
      
      // 确保items是数组
      if (Array.isArray(result.items)) {
        store.setFactors(normalizedItems)
      } else {
        console.warn('[useFactorModel] loadFactors: result.items 不是数组')
        store.setFactors([])
      }
      
      return { items: normalizedItems, total: factorListTotal.value }
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        store.loading.factors = false
        return
      }
      const errorMessage = error?.message || '获取因子列表失败'
      store.errors.factors = errorMessage
      ElMessage.error(errorMessage)
      throw error
    } finally {
      store.loading.factors = false
    }
  }
  
  /**
   * 加载因子分类
   */
  const loadClassifications = async () => {
    store.loading.classifications = true
    store.errors.classifications = null
    
    try {
      const result = await FactorModelApiService.library.listClassifications()
      
      // 确保result是数组
      if (Array.isArray(result)) {
        store.setClassifications(result)
      } else {
        console.warn('[useFactorModel] loadClassifications: result 不是数组')
        store.setClassifications([])
      }
      
      return Array.isArray(result) ? result : []
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        store.loading.classifications = false
        return
      }
      const errorMessage = error?.message || '获取因子分类失败'
      store.errors.classifications = errorMessage
      console.error(errorMessage, error)
      return []
    } finally {
      store.loading.classifications = false
    }
  }
  
  /**
   * 加载因子详情
   * 注意：后端没有提供单独的因子详情接口，所以从已加载的因子列表中查找
   */
  const loadFactorInfo = async (factorName: string) => {
    try {
      // 首先从当前因子列表中查找
      let factor = factorList.value.find(f => f.name === factorName || f.id === factorName)
      
      // 如果不在当前列表中，尝试从 store 中查找
      if (!factor) {
        factor = store.allFactors.find(f => f.name === factorName || f.id === factorName)
      }
      
      // 如果还是找不到，尝试从所有已加载的因子中查找（可能需要加载更多数据）
      if (!factor) {
        // 尝试从 store 的 factors 字典中查找
        const factorId = factorName
        if (store.factors[factorId]) {
          factor = store.factors[factorId]
        }
      }
      
      if (factor) {
        const normalizedFactor = normalizeFactor({
          ...factor,
          id: factor.id || factor.name || factorName,
          name: factor.name || factorName,
          description: factor.description || `${factorName}因子`,
          category: factor.category || 'unknown',
          subcategory: factor.subcategory,
          parameters: factor.parameters || [],
          version: factor.version || '1.0.0',
          author: factor.author || 'system',
          status: factor.status,
          created_at: factor.created_at,
          updated_at: factor.updated_at
        })
        store.setFactor(normalizedFactor)
        store.setSelectedFactor(normalizedFactor)
        return normalizedFactor
      } else {
        // 因子不存在于已加载的列表中
        const errorMessage = `因子 "${factorName}" 不存在或尚未加载`
        ElMessage.warning(errorMessage)
        throw new Error(errorMessage)
      }
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      // 如果错误消息已经显示过，就不需要再次显示
      if (!error?.message?.includes('不存在或尚未加载')) {
        const errorMessage = error?.message || '获取因子详情失败'
        ElMessage.error(errorMessage)
      }
      throw error
    }
  }
  
  /**
   * 创建因子
   */
  const createFactor = async (factor: Partial<Factor>) => {
    try {
      const result = await FactorModelApiService.library.createFactor(factor)
      const normalizedResult = normalizeFactor(result)
      store.setFactor(normalizedResult)
      ElMessage.success('因子创建成功')
      return normalizedResult
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const errorMessage = error?.message || '创建因子失败'
      ElMessage.error(errorMessage)
      throw error
    }
  }
  
  /**
   * 更新因子
   */
  const updateFactor = async (factorName: string, factor: Partial<Factor>) => {
    try {
      const result = await FactorModelApiService.library.updateFactor(factorName, factor)
      const normalizedResult = normalizeFactor(result)
      store.setFactor(normalizedResult)
      ElMessage.success('因子更新成功')
      return normalizedResult
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const errorMessage = error?.message || '更新因子失败'
      ElMessage.error(errorMessage)
      throw error
    }
  }
  
  /**
   * 删除因子
   */
  const deleteFactor = async (factorName: string) => {
    try {
      await FactorModelApiService.library.deleteFactor(factorName)
      store.removeFactor(factorName)
      ElMessage.success('因子删除成功')
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const errorMessage = error?.message || '删除因子失败'
      ElMessage.error(errorMessage)
      throw error
    }
  }
  
  // 因子构造与标准化
  const constructionLoading = ref(false)
  
  /**
   * 构造因子
   */
  const constructFactor = async (config: FactorConstructionConfig) => {
    constructionLoading.value = true
    try {
      const result = await FactorModelApiService.construction.constructFactor(config)
      ElMessage.success('因子构造成功')
      return result
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const status = error?.response?.status ?? error?.status ?? error?.statusCode
      if (status === 404) {
        const message = '后端暂未提供因子构造接口，无法执行该操作'
        ElMessage.warning(message)
        return
      }
      const errorMessage = error?.message || '因子构造失败'
      ElMessage.error(errorMessage)
      throw error
    } finally {
      constructionLoading.value = false
    }
  }
  
  /**
   * 标准化因子
   */
  const standardizeFactor = async (factorName: string, config: FactorStandardizationConfig) => {
    constructionLoading.value = true
    try {
      // 将 factorName 包含在配置中
      const requestConfig: FactorStandardizationConfig = {
        ...config,
        factorName
      }
      const result = await FactorModelApiService.construction.standardizeFactor(requestConfig)
      ElMessage.success('因子标准化成功')
      return result
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const status = error?.response?.status ?? error?.status ?? error?.statusCode
      if (status === 404) {
        const message = '后端暂未提供因子标准化接口，无法执行该操作'
        ElMessage.warning(message)
        return
      }
      const errorMessage = error?.message || '因子标准化失败'
      ElMessage.error(errorMessage)
      throw error
    } finally {
      constructionLoading.value = false
    }
  }
  
  /**
   * 计算因子值
   */
  const computeFactor = async (params: {
    factorName: string
    parameters?: Record<string, any>
    symbols?: string[]
    startDate?: string
    endDate?: string
  }) => {
    constructionLoading.value = true
    try {
      const result = await FactorModelApiService.construction.computeFactor(params)
      return result
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const status = error?.response?.status ?? error?.status ?? error?.statusCode
      if (status === 404) {
        const message = '后端暂未提供因子计算接口，无法执行该操作'
        ElMessage.warning(message)
        return []
      }
      const errorMessage = error?.message || '计算因子失败'
      ElMessage.error(errorMessage)
      throw error
    } finally {
      constructionLoading.value = false
    }
  }
  
  // 模型训练与评估
  const trainingLoading = ref(false)
  
  /**
   * 训练模型
   */
  const trainModel = async (config: ModelTrainingConfig) => {
    store.loading.training = true
    store.errors.training = null
    trainingLoading.value = true
    
    try {
      const result = await FactorModelApiService.training.trainModel(config)
      store.setTrainingJob(result.modelId, {
        modelId: result.modelId,
        status: result.status,
        progress: result.progress || 0,
        message: result.status === 'training' ? '模型训练中...' : undefined
      })
      
      if (result.status === 'completed') {
        ElMessage.success('模型训练完成')
      } else if (result.status === 'training') {
        ElMessage.info('模型训练已启动')
      }
      
      return result
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const errorMessage = error?.message || '模型训练失败'
      store.errors.training = errorMessage
      ElMessage.error(errorMessage)
      throw error
    } finally {
      store.loading.training = false
      trainingLoading.value = false
    }
  }
  
  /**
   * 获取训练状态
   */
  const getTrainingStatus = async (modelId: string) => {
    try {
      const result = await FactorModelApiService.training.getTrainingStatus(modelId)
      store.setTrainingJob(modelId, {
        modelId: result.modelId,
        status: result.status,
        progress: result.progress,
        message: result.message
      })
      return result
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      console.error('获取训练状态失败:', error)
      throw error
    }
  }
  
  /**
   * 评估模型
   */
  const evaluateModel = async (modelId: string, params?: {
    testStartDate?: string
    testEndDate?: string
  }) => {
    store.loading.evaluation = true
    store.errors.evaluation = null
    
    try {
      const result = await FactorModelApiService.training.evaluateModel(modelId, params)
      store.setEvaluationResult(modelId, result)
      ElMessage.success('模型评估完成')
      return result
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const errorMessage = error?.message || '模型评估失败'
      store.errors.evaluation = errorMessage
      ElMessage.error(errorMessage)
      throw error
    } finally {
      store.loading.evaluation = false
    }
  }
  
  // 模型列表状态
  const modelList = ref<any[]>([])
  const modelListPage = ref(1)
  const modelListPageSize = ref(10)
  const modelListTotal = ref(0)
  const modelListLoading = ref(false)
  
  /**
   * 加载模型列表
   */
  const loadModels = async (params?: {
    keyword?: string
    page?: number
    pageSize?: number
  }) => {
    modelListLoading.value = true
    try {
      const result = await FactorModelApiService.training.listModels({
        keyword: params?.keyword,
        page: params?.page || modelListPage.value,
        pageSize: params?.pageSize || modelListPageSize.value
      })
      
      modelList.value = result.items || []
      modelListTotal.value = result.total || 0
      
      // 确保items是数组
      if (Array.isArray(result.items)) {
        result.items.forEach(model => {
          store.setModel(model.id || model.modelId, model)
        })
      } else {
        console.warn('[useFactorModel] loadModels: result.items 不是数组')
      }
      
      return result
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        modelListLoading.value = false
        throw error
      }
      const errorMessage = error?.message || '获取模型列表失败'
      console.error(errorMessage, error)
      modelList.value = []
      modelListTotal.value = 0
      ElMessage.error(errorMessage)
      return { items: [], total: 0 }
    } finally {
      modelListLoading.value = false
    }
  }
  
  // 因子回测
  const backtestLoading = ref(false)
  
  /**
   * 运行因子回测
   */
  const runBacktest = async (params: {
    factorName: string
    parameters?: Record<string, any>
    startDate: string
    endDate: string
    universe?: string[]
    rebalancePeriod?: 'daily' | 'weekly' | 'monthly'
    longShort?: boolean
  }) => {
    store.loading.backtest = true
    store.errors.backtest = null
    backtestLoading.value = true
    
    try {
      const result = await FactorModelApiService.backtest.runBacktest(params)
      store.setBacktestResult(params.factorName, result)
      ElMessage.success('因子回测完成')
      return result
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const errorMessage = error?.message || '因子回测失败'
      store.errors.backtest = errorMessage
      ElMessage.error(errorMessage)
      throw error
    } finally {
      store.loading.backtest = false
      backtestLoading.value = false
    }
  }
  
  /**
   * 获取因子性能分析
   */
  const getPerformanceAnalysis = async (
    factorName: string,
    params?: {
      startDate?: string
      endDate?: string
      period?: string
    }
  ) => {
    try {
      const result = await FactorModelApiService.backtest.getPerformanceAnalysis(factorName, params)
      return result
    } catch (error: any) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        throw error
      }
      const errorMessage = error?.message || '获取因子性能分析失败'
      ElMessage.error(errorMessage)
      throw error
    }
  }
  
  return {
    // 状态
    loading,
    errors,
    factors,
    classifications,
    selectedFactor,
    models,
    trainingTasks,
    factorList,
    factorListLoading,
    factorListPage,
    factorListPageSize,
    factorListTotal,
    factorListKeyword,
    factorListCategory,
    constructionLoading,
    trainingLoading,
    backtestLoading,
    
    // 因子库管理
    loadFactors,
    loadClassifications,
    loadFactorInfo,
    createFactor,
    updateFactor,
    deleteFactor,
    
    // 因子构造与标准化
    constructFactor,
    standardizeFactor,
    computeFactor,
    
    // 模型训练与评估
    trainModel,
    getTrainingStatus,
    evaluateModel,
    loadModels,
    
    // 因子回测
    runBacktest,
    getPerformanceAnalysis,
    
    // 模型列表状态
    modelList,
    modelListPage,
    modelListPageSize,
    modelListTotal,
    modelListLoading
  }
}

