# 因子模型服务模块

## 概述

因子模型服务提供完整的因子库管理、因子构造与标准化、模型训练与评估功能。

## 功能模块

### 1. 因子库管理
- **因子列表**：支持分页、搜索、分类筛选
- **因子详情**：查看因子详细信息、参数配置
- **因子创建/编辑**：创建新因子或编辑现有因子
- **因子删除**：删除不需要的因子
- **因子分类**：按分类组织和管理因子

### 2. 因子构造与标准化
- **因子构造**：根据配置构造因子数据
- **因子标准化**：支持多种标准化方法（Z-Score、Min-Max、排序等）
- **因子计算**：计算因子值

### 3. 模型训练与评估
- **模型训练**：支持多种训练方法（线性回归、Ridge、Lasso、随机森林、XGBoost、神经网络等）
- **训练状态监控**：实时查看训练进度和状态
- **模型评估**：评估模型性能指标（MSE、RMSE、MAE、R²、IC、IR等）
- **模型列表**：查看所有已训练的模型

### 4. 因子回测
- **回测配置**：配置回测参数（日期范围、调仓周期、多空策略等）
- **回测执行**：运行因子回测
- **回测结果**：查看回测指标（收益率、夏普比率、最大回撤、IC、IR等）
- **性能分析**：分析因子性能特征

## 架构设计

### 目录结构
```
src/modules/factor/
├── types/
│   └── factorModelTypes.ts      # 类型定义
├── composables/
│   ├── useFactorModel.ts         # 因子模型服务 Composable
│   ├── factorsComposable.ts      # 因子服务 Composable（原有）
│   └── factorRiskComposable.ts   # 因子风险 Composable（原有）
├── factorModelApiService.ts       # API服务
├── factorModelStore.ts           # Pinia Store
├── factorApi.ts                  # 因子数据API（原有）
├── factor.ts                     # 因子服务API（原有）
└── index.ts                      # 统一导出
```

### API服务结构

#### FactorModelApiService
- `library`: 因子库管理API服务
  - `listFactors()`: 获取因子列表
  - `getFactorInfo()`: 获取因子详情
  - `listClassifications()`: 获取因子分类
  - `createFactor()`: 创建因子
  - `updateFactor()`: 更新因子
  - `deleteFactor()`: 删除因子

- `construction`: 因子构造与标准化API服务
  - `constructFactor()`: 构造因子
  - `standardizeFactor()`: 标准化因子
  - `computeFactor()`: 计算因子值

- `training`: 模型训练与评估API服务
  - `trainModel()`: 训练模型
  - `getTrainingStatus()`: 获取训练状态
  - `evaluateModel()`: 评估模型
  - `listModels()`: 获取模型列表
  - `getModelInfo()`: 获取模型详情

- `backtest`: 因子回测API服务
  - `runBacktest()`: 运行因子回测
  - `getPerformanceAnalysis()`: 获取因子性能分析

### Store结构

#### useFactorModelStore
- **状态**：
  - `factors`: 因子数据
  - `classifications`: 因子分类
  - `selectedFactor`: 选中的因子
  - `models`: 模型数据
  - `trainingJobs`: 训练任务
  - `backtestResults`: 回测结果
  - `evaluationResults`: 评估结果
  - `loading`: 加载状态
  - `errors`: 错误状态

- **Getters**：
  - `allFactors`: 所有因子列表
  - `factorsByCategory`: 按分类获取因子
  - `factorsByStatus`: 按状态获取因子
  - `allModels`: 所有模型列表
  - `trainingTasks`: 训练中的任务

- **Actions**：
  - `setFactor()`: 设置因子
  - `setFactors()`: 设置多个因子
  - `removeFactor()`: 移除因子
  - `setClassifications()`: 设置分类
  - `setSelectedFactor()`: 设置选中的因子
  - `setModel()`: 设置模型
  - `setTrainingJob()`: 设置训练任务
  - `setBacktestResult()`: 设置回测结果
  - `setEvaluationResult()`: 设置评估结果
  - `clearAll()`: 清除所有数据

### Composable结构

#### useFactorModel
提供完整的因子模型服务功能：

- **因子库管理**：
  - `loadFactors()`: 加载因子列表
  - `loadClassifications()`: 加载因子分类
  - `loadFactorInfo()`: 加载因子详情
  - `createFactor()`: 创建因子
  - `updateFactor()`: 更新因子
  - `deleteFactor()`: 删除因子

- **因子构造与标准化**：
  - `constructFactor()`: 构造因子
  - `standardizeFactor()`: 标准化因子
  - `computeFactor()`: 计算因子值

- **模型训练与评估**：
  - `trainModel()`: 训练模型
  - `getTrainingStatus()`: 获取训练状态
  - `evaluateModel()`: 评估模型
  - `loadModels()`: 加载模型列表

- **因子回测**：
  - `runBacktest()`: 运行因子回测
  - `getPerformanceAnalysis()`: 获取因子性能分析

## 组件结构

### 主视图组件
- `FactorModel.vue`: 因子模型服务主视图

### 子组件
- `FactorLibrarySection.vue`: 因子库管理组件
- `FactorConstructionSection.vue`: 因子构造与标准化组件
- `ModelTrainingSection.vue`: 模型训练与评估组件
- `FactorBacktestSection.vue`: 因子回测组件
- `FactorDetailDialog.vue`: 因子详情对话框
- `FactorEditDialog.vue`: 因子编辑对话框

## 使用示例

### 在组件中使用

```vue
<script setup lang="ts">
import { useFactorModel } from '@/modules/factor'

const {
  // 状态
  factors,
  classifications,
  loading,
  
  // 方法
  loadFactors,
  loadClassifications,
  createFactor,
  trainModel,
  runBacktest
} = useFactorModel()

// 加载数据
onMounted(async () => {
  await Promise.all([
    loadClassifications(),
    loadFactors()
  ])
})
</script>
```

## API端点

### 因子库管理
- `GET /api/model/factors`: 获取因子列表
- `GET /api/model/factors/:name/info`: 获取因子详情
- `GET /api/model/factor-classification`: 获取因子分类
- `POST /api/model/factors`: 创建因子
- `PUT /api/model/factors/:name`: 更新因子
- `DELETE /api/model/factors/:name`: 删除因子

### 因子构造与标准化
- `POST /api/model/factors/construct`: 构造因子
- `POST /api/model/factors/:name/standardize`: 标准化因子
- `GET /api/model/compute`: 计算因子值

### 模型训练与评估
- `POST /api/model/train`: 训练模型
- `GET /api/model/train/:id/status`: 获取训练状态
- `POST /api/model/:id/evaluate`: 评估模型
- `GET /api/model/models`: 获取模型列表
- `GET /api/model/models/:id`: 获取模型详情

### 因子回测
- `POST /api/model/factors/backtest`: 运行因子回测
- `GET /api/model/factors/:name/performance`: 获取因子性能分析

## 类型定义

所有类型定义在 `types/factorModelTypes.ts` 中，包括：
- `Factor`: 因子基本信息
- `FactorParameter`: 因子参数
- `FactorClassification`: 因子分类
- `FactorConstructionConfig`: 因子构造配置
- `FactorStandardizationConfig`: 因子标准化配置
- `ModelTrainingConfig`: 模型训练配置
- `ModelEvaluationResult`: 模型评估结果
- `FactorBacktestResult`: 因子回测结果
- `FactorPerformanceAnalysis`: 因子性能分析

## 注意事项

1. **错误处理**：所有API调用都包含错误处理，会忽略请求取消错误
2. **数据格式**：支持多种API响应格式，自动适配
3. **状态管理**：使用Pinia Store管理全局状态
4. **响应式更新**：所有数据更新都会自动触发UI更新
5. **性能优化**：使用分页、防抖等技术优化性能

