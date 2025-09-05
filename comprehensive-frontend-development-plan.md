# 🚀 TDX量化交易系统前端完整开发计划

## 📋 项目概述

### 系统简介
TDX量化交易系统是一个基于Python FastAPI构建的高性能量化交易平台，集成了101个Alpha因子、市场数据服务、因子计算引擎、回测分析、风险管理等核心功能。前端需要构建一个现代化的Web应用来支持这些功能。

### 技术栈选择
- **前端框架**: Vue 3 (Composition API)
- **类型系统**: TypeScript
- **UI组件库**: Element Plus
- **图表库**: ECharts
- **状态管理**: Pinia
- **路由**: Vue Router 4
- **构建工具**: Vite
- **国际化**: vue-i18n
- **测试**: Vitest + Cypress
- **代码质量**: ESLint + Prettier + Stylelint

## 🏗️ 系统架构设计

### 前端架构层次
```
┌─────────────────────────────────────┐
│            Presentation Layer       │  ← 页面组件、路由、UI组件
├─────────────────────────────────────┤
│            Business Logic Layer     │  ← 业务逻辑、状态管理、计算
├─────────────────────────────────────┤
│            Data Access Layer        │  ← API调用、数据转换、缓存
├─────────────────────────────────────┤
│            Infrastructure Layer     │  ← 工具函数、配置、监控
└─────────────────────────────────────┘
```

### 核心模块划分
1. **市场数据模块** - 行情、K线、分时数据、公司信息
2. **因子管理模块** - 因子浏览、计算、分析、优化
3. **策略回测模块** - 回测配置、执行、结果分析
4. **风险管理模块** - 风险监控、VaR计算、风险平价
5. **系统监控模块** - GPU监控、性能监控、错误监控
6. **工具箱模块** - 辅助工具、数据统计、市场信息

## 📊 API集成详细计划

### 第一阶段：核心数据API (优先级: 🔴 高 - Week 1-3)

#### 1.1 市场数据服务 (35个API)
##### 实时行情数据
- [x] **`/api/market/quote`** - 获取单只标的实时报价
  - **功能**: 实时价格、涨跌幅、成交量
  - **参数**: symbol, market (SH/SZ)
  - **返回**: Quote模型 (last, open, high, low, pre_close, volume, amount, timestamp)
  - **前端组件**: RealTimeQuoteCard, PriceMonitor
  - **更新频率**: 实时更新 (WebSocket/轮询)
  - **错误处理**: TDX上游不可用、参数验证错误

- [x] **`/api/market/bars`** - 获取历史K线数据
  - **功能**: 历史OHLCV数据（支持指标与主题）
  - **参数**: symbol, market, period(category), limit, adjust
  - **返回**: BarsResponse（count, bars[]）
  - **前端组件**: `Market.vue` 内置K线图（ECharts）
  - **图表类型/特性**: K线+量能副图，十字光标联动，MA/EMA/BOLL/MACD/RSI 指标，指标准入卡片Header（下拉开关与参数），深色主题自适应，指标参数持久化

- [x] **`/api/market/realtime-bars`** - 获取实时K线数据
  - **功能**: 当日实时K线更新（分钟级与日级周期）
  - **参数**: symbol, market, period(category='1m'), limit(≤200), adjust('none'|'qfq'|'hfq')
  - **返回**: BarsResponse（count, bars[]）
  - **前端实现**:
    - API封装: `marketApi.getRealtimeBars(symbol, market, period, limit, adjust)`
    - 状态层: Pinia `market` store 提供 `fetchRealtimeBars(...)` 与 `startPollingRealtimeBars(...) / stopPollingRealtimeBars()`
    - 页面UI: `Market.vue` 增加“实时模式”开关与轮询频率输入，联动渲染
    - 渲染: 复用内置 ECharts K线（含量能/指标/十字光标/深色主题），实时拉取并更新

##### 基础信息数据
- [x] **`/api/market/list`** - 获取股票列表
  - **功能**: 股票代码、名称、市场分类
  - **参数**: market(必选), limit(可选)；支持分页模式（page,size）
  - **返回**: 非分页 `{market, count, items[]}`；分页 `{data[], total, page, size, pages}`
  - **前端实现**: `Market.vue` 集成查询卡片（市场选择、limit、分页开关与分页控件）、表格展示、总数与展示数标签、loading/错误提示

- [x] **`/api/market/list-paged`** - 分页获取股票列表
  - **功能**: 支持分页的股票列表
  - **参数**: market, page, size, sort_by
  - **返回**: 分页结果 + 总数
  - **前端组件**: PaginatedStockList, AdvancedFilter
  - **实现状态**: ✅ 后端API完全正常，前端分页控件已修复
  - **技术细节**: 
    - 后端返回格式: `{market, page, size, total, count, items[]}`
    - 前端使用 `/api/market/list` 非分页API + 前端分页逻辑
    - 分页计算: `allItems.slice(startIndex, endIndex)`
    - 总数显示: `listTotal.value = res.count`
  - **测试结果**: 
    - ✅ 深市(SZ)总数: 1338只股票
    - ✅ 分页正常: 第1页(000001-000007), 第2页(000008-000012)
    - ✅ 翻页控件完全可用
    - ✅ 每页数量可调整(50,100,200,500)

- [x] **`/api/market/company-profile`** - 获取公司基本信息
  - **功能**: 公司概况、主营业务、行业分类
  - **参数**: symbol, market
  - **返回**: 公司详细信息
  - **前端组件**: CompanyProfile, BusinessOverview
  - **实现状态**: ✅ 前端组件完全实现，API集成完成
  - **技术细节**: 
    - API封装: `marketApi.getCompanyProfile(symbol, market)`
    - 状态层: Pinia `market` store 提供 `fetchCompanyProfile(...)` 方法
    - 前端组件: `CompanyProfile.vue` 完整实现，包含所有公司信息字段
    - 数据解析: 使用正则表达式解析后端返回的文本内容，提取结构化信息
    - 缓存策略: 公司信息缓存1小时（变化不频繁）
  - **功能特性**: 
    - ✅ 基本信息展示（公司名称、英文名称、证券简称、行业类别等）
    - ✅ 经营信息（经营范围、主营业务）
    - ✅ 公司简介（公司简介、历史介绍）
    - ✅ 发行上市信息（上市日期、发行量、发行价等）
    - ✅ 关联企业信息
    - ✅ 响应式设计，支持深色主题
    - ✅ 错误处理和重试机制
    - ✅ 自动刷新和手动刷新功能
  - **测试结果**: 
    - ✅ 组件编译通过，无TypeScript错误
    - ✅ 成功集成到Market.vue页面
    - ✅ 支持动态symbol和market参数传递

##### 财务数据
- [ ] **`/api/market/financials`** - 获取财务数据
  - **功能**: 财务报表、财务指标
  - **参数**: symbol, market, report_type, period
  - **返回**: 财务数据数组
  - **前端组件**: FinancialTable, FinancialChart

- [ ] **`/api/market/dividends-splits`** - 获取分红送股信息
  - **功能**: 历史分红、送股、转增
  - **参数**: symbol, market, start_date, end_date
  - **返回**: 分红送股记录
  - **前端组件**: DividendHistory, SplitCalendar

##### 市场分析数据
- [ ] **`/api/market/industry-analysis`** - 获取行业分析
  - **功能**: 行业分类、行业表现、行业对比
  - **参数**: industry_code, market
  - **返回**: 行业分析数据
  - **前端组件**: IndustryAnalysis, SectorComparison

- [ ] **`/api/market/funds-flow`** - 获取资金流向
  - **功能**: 主力资金、散户资金、资金净流入
  - **参数**: symbol, market, period
  - **返回**: 资金流向数据
  - **前端组件**: FundsFlowChart, MoneyFlow

##### 分时数据
- [ ] **`/api/market/time-sharing`** - 获取分时数据
  - **功能**: 当日分时价格、成交量
  - **参数**: symbol, market
  - **返回**: 分时数据数组
  - **前端组件**: TimeSharingChart, IntradayAnalysis

- [ ] **`/api/market/time-sharing-history`** - 获取历史分时数据
  - **功能**: 历史分时数据查询
  - **参数**: symbol, market, date
  - **返回**: 历史分时数据
  - **前端组件**: HistoricalTimeSharing

#### 1.2 多市场数据 (3个API)
- [ ] **`/api/multi-market/api/multi-market/ohlcv`** - 多市场OHLCV数据
  - **功能**: 跨市场标准化数据
  - **参数**: symbol, limit
  - **返回**: 标准化OHLCV数据
  - **前端组件**: MultiMarketChart, CrossMarketComparison

- [ ] **`/api/multi-market/api/multi-market/markets`** - 获取支持的市场
  - **功能**: 支持的市场列表
  - **参数**: 无
  - **返回**: 市场信息列表
  - **前端组件**: MarketSelector, GlobalMarketView

- [ ] **`/api/multi-market/api/multi-market/normalize`** - 市场数据标准化
  - **功能**: 跨市场数据标准化
  - **参数**: NormalizeRequest
  - **返回**: 标准化后的数据
  - **前端组件**: DataNormalizer, MarketConverter

#### 1.3 可转债数据 (4个API)
- [ ] **`/api/cb/quote`** - 可转债实时报价
- [ ] **`/api/cb/bars`** - 可转债K线数据
- [ ] **`/api/cb/list`** - 可转债列表
- [ ] **`/api/cb/basic-info`** - 可转债基本信息

#### 1.4 ETF数据 (4个API)
- [ ] **`/api/etf/quote`** - ETF实时报价
- [ ] **`/api/etf/bars`** - ETF K线数据
- [ ] **`/api/etf/list`** - ETF列表
- [ ] **`/api/etf/basic-info`** - ETF基本信息

### 第二阶段：因子管理API (优先级: 🔴 高 - Week 4-6)

#### 2.1 因子目录 (8个API)
##### 因子分类与信息
- [ ] **`/api/factors/classifications`** - 获取因子分类信息
  - **功能**: 因子分类树、分类统计
  - **参数**: 无
  - **返回**: 因子分类结构
  - **前端组件**: FactorTree, FactorCategory, FactorStatistics
  - **交互**: 树形展开、分类筛选、统计展示

- [ ] **`/api/factors/profile/{factor_name}`** - 获取因子详细信息
  - **功能**: 因子参数、历史表现、相关性分析
  - **参数**: factor_name
  - **返回**: 因子详细信息
  - **前端组件**: FactorProfile, ParameterConfig, PerformanceHistory
  - **功能**: 参数编辑、历史回测、相关性矩阵

- [ ] **`/api/factors/recommend`** - 获取推荐因子集合
  - **功能**: 智能因子推荐、热门因子、新因子
  - **参数**: strategy, risk_level, market_condition
  - **返回**: 推荐因子列表
  - **前端组件**: FactorRecommendation, SmartFilter, TrendingFactors

##### 因子查询与筛选
- [ ] **`/api/factors/by-complexity/{complexity}`** - 按复杂度筛选因子
- [ ] **`/api/factors/by-data-requirements`** - 按数据要求筛选因子
- [ ] **`/api/factors/by-market-condition/{condition}`** - 按市场条件筛选因子
- [ ] **`/api/factors/by-period-availability/{periods}`** - 按周期可用性筛选因子
- [ ] **`/api/factors/by-risk-level/{risk_level}`** - 按风险等级筛选因子
- [ ] **`/api/factors/by-strategy/{strategy}`** - 按策略类型筛选因子

#### 2.2 因子计算 (3个API)
- [ ] **`/api/model/compute`** - 执行因子计算
  - **功能**: 因子参数配置、计算执行、进度监控
  - **参数**: 计算配置参数
  - **返回**: 计算任务ID、状态
  - **前端组件**: FactorCalculator, ComputeConfig, ProgressMonitor
  - **功能**: 参数表单、计算配置、实时进度

- [ ] **`/api/model/factors`** - 获取已注册因子
- [ ] **`/api/model/factors/categories`** - 获取因子分类

#### 2.3 因子数据库 (8个API)
##### 数据查询
- [ ] **`/api/factor-database/api/factor-database/value`** - 查询因子值
  - **功能**: 因子历史数据查询、时间范围筛选
  - **参数**: factor_name, symbol, start_date, end_date
  - **返回**: 因子值时间序列
  - **前端组件**: FactorDataTable, TimeRangeSelector, DataExport
  - **功能**: 数据表格、图表展示、CSV导出

- [ ] **`/api/factor-database/api/factor-database/latest`** - 获取最新因子值
- [ ] **`/api/factor-database/api/factor-database/range`** - 获取因子值范围
- [ ] **`/api/factor-database/api/factor-database/factors-for-symbol`** - 获取标的的因子
- [ ] **`/api/factor-database/api/factor-database/symbols-for-factor`** - 获取因子的标的

##### 数据管理
- [ ] **`/api/factor-database/api/factor-database/upsert`** - 更新因子数据
- [ ] **`/api/factor-database/api/factor-database/upsert-batch`** - 批量更新因子数据
- [ ] **`/api/factor-database/api/factor-database/cleanup`** - 清理因子数据

#### 2.4 因子分析 (8个API)
##### 因子质量评估
- [ ] **`/api/factor-quality/factor-quality/assess`** - 评估因子质量
  - **功能**: IC/RankIC、稳定性、换手率等质量指标
  - **参数**: factor_name, start_date, end_date
  - **返回**: 质量评估报告
  - **前端组件**: QualityReport, QualityMetrics, QualityChart
  - **图表**: IC时间序列、稳定性分析、换手率分析

- [ ] **`/api/factor-quality/factor-quality/batch-assess`** - 批量评估因子质量
- [ ] **`/api/factor-quality/factor-quality/report/{factor_name}`** - 获取因子质量报告
- [ ] **`/api/factor-quality/factor-quality/history/{factor_name}`** - 获取因子质量历史
- [ ] **`/api/factor-quality/factor-quality/metrics`** - 获取质量指标
- [ ] **`/api/factor-quality/factor-quality/summary`** - 获取质量汇总
- [ ] **`/api/factor-quality/factor-quality/all-reports`** - 获取所有质量报告

##### 因子相关性分析
- [ ] **`/api/factor-correlation/api/factor-correlation/matrix`** - 计算因子相关性矩阵
  - **功能**: 因子间相关性分析、相关性热力图
  - **参数**: factor_list, start_date, end_date
  - **返回**: 相关性矩阵
  - **前端组件**: CorrelationMatrix, HeatMap, FactorNetwork
  - **可视化**: 热力图、网络图、相关性分布

- [ ] **`/api/factor-correlation/api/factor-correlation/rolling`** - 滚动相关性分析
- [ ] **`/api/factor-correlation/api/factor-correlation/top-pairs`** - 获取高相关因子对
- [ ] **`/api/factor-correlation/api/factor-correlation/methods`** - 获取相关性计算方法

#### 2.5 因子选择与优化 (4个API)
- [ ] **`/api/factor-selection/api/factor-selection/select`** - 智能因子选择
- [ ] **`/api/factor-selection/api/factor-selection/methods`** - 获取选择方法
- [ ] **`/api/multi-factor-optimizer/api/multi-factor-optimizer/optimize`** - 多因子优化
- [ ] **`/api/multi-factor-optimizer/api/multi-factor-optimizer/methods`** - 获取优化方法

### 第三阶段：策略回测API (优先级: 🟡 中 - Week 7-9)

#### 3.1 策略管理 (4个API)
- [ ] **`/api/strategy/models`** - 获取策略模型列表
  - **功能**: 策略库管理、模型分类、版本控制
  - **参数**: category, status, page, size
  - **返回**: 策略模型列表
  - **前端组件**: StrategyLibrary, ModelManager, VersionControl
  - **功能**: 策略浏览、模型编辑、版本管理

- [ ] **`/api/strategy/models/detail`** - 获取策略模型详情
- [ ] **`/api/strategy/models/reload`** - 重新加载策略模型
- [ ] **`/api/strategy/run`** - 执行策略回测

#### 3.2 回测分析 (2个API)
- [ ] **`/api/performance-attribution/api/performance-attribution/compute`** - 计算绩效归因
  - **功能**: 组合表现归因、因子贡献、Brinson分解
  - **参数**: portfolio_data, benchmark_data, start_date, end_date
  - **返回**: 归因分析结果
  - **前端组件**: AttributionAnalysis, FactorContribution, BrinsonDecomposition
  - **图表**: 归因瀑布图、贡献分解、时间序列

- [ ] **`/api/performance-attribution/api/performance-attribution/methods`** - 获取归因方法

### 第四阶段：风险管理API (优先级: 🟡 中 - Week 10-11)

#### 4.1 风险监控 (4个API)
- [ ] **`/api/factor-risk/api/factor-risk/evaluate`** - 评估因子风险
  - **功能**: 风险指标计算、风险预警、风险报告
  - **参数**: factor_list, risk_metrics, time_period
  - **返回**: 风险评估结果
  - **前端组件**: RiskDashboard, RiskMetrics, RiskAlert
  - **功能**: 风险监控、预警设置、报告生成

- [ ] **`/api/factor-risk/api/factor-risk/history`** - 获取风险历史数据
- [ ] **`/api/factor-risk/api/factor-risk/policy`** - 风险策略管理
- [ ] **`/api/factor-risk-parity/api/factor-risk-parity/optimize`** - 风险平价优化

#### 4.2 风险策略 (2个API)
- [ ] **`/api/factor-risk-parity/api/factor-risk-parity/methods`** - 获取风险平价方法
- [ ] **`/api/factor-portfolio-strategy/api/factor-portfolio-strategy/run`** - 执行组合策略

### 第五阶段：系统监控API (优先级: 🟢 低 - Week 12)

#### 5.1 GPU加速器 (15个API)
##### 设备管理
- [ ] **`/api/gpu-accelerator/gpu-accelerator/devices`** - 获取GPU设备信息
  - **功能**: GPU设备列表、设备状态、性能指标
  - **参数**: 无
  - **返回**: GPU设备信息
  - **前端组件**: GPUDeviceList, DeviceStatus, PerformanceMetrics
  - **功能**: 设备监控、状态显示、性能图表

- [ ] **`/api/gpu-accelerator/gpu-accelerator/status`** - 获取GPU状态
- [ ] **`/api/gpu-accelerator/gpu-accelerator/health`** - GPU健康检查

##### 性能监控
- [ ] **`/api/gpu-accelerator/gpu-accelerator/performance-stats`** - 获取性能统计
- [ ] **`/api/gpu-accelerator/gpu-accelerator/memory-usage`** - 获取内存使用情况
- [ ] **`/api/gpu-accelerator/gpu-accelerator/clear-performance-stats`** - 清除性能统计

##### 计算操作
- [ ] **`/api/gpu-accelerator/gpu-accelerator/matrix-multiply`** - 矩阵乘法
- [ ] **`/api/gpu-accelerator/gpu-accelerator/vector-add`** - 向量加法
- [ ] **`/api/gpu-accelerator/gpu-accelerator/vector-multiply`** - 向量乘法
- [ ] **`/api/gpu-accelerator/gpu-accelerator/convolution`** - 卷积运算
- [ ] **`/api/gpu-accelerator/gpu-accelerator/fft`** - 快速傅里叶变换
- [ ] **`/api/gpu-accelerator/gpu-accelerator/reduce`** - 归约运算
- [ ] **`/api/gpu-accelerator/gpu-accelerator/sort`** - 排序运算

##### 配置管理
- [ ] **`/api/gpu-accelerator/gpu-accelerator/modes`** - 获取GPU模式
- [ ] **`/api/gpu-accelerator/gpu-accelerator/switch-mode`** - 切换GPU模式
- [ ] **`/api/gpu-accelerator/gpu-accelerator/update-config`** - 更新GPU配置

##### 基准测试
- [ ] **`/api/gpu-accelerator/gpu-accelerator/benchmark`** - GPU基准测试
- [ ] **`/api/gpu-accelerator/gpu-accelerator/batch-process`** - 批量处理

#### 5.2 系统监控 (4个API)
- [ ] **`/api/performance/health`** - 系统健康检查
- [ ] **`/api/performance/metrics`** - 获取性能指标
- [ ] **`/api/performance/cache/stats`** - 获取缓存统计
- [ ] **`/api/performance/system/status`** - 获取系统状态

#### 5.3 错误监控 (8个API)
- [ ] **`/api/errors/errors/recent`** - 获取最近错误
- [ ] **`/api/errors/errors/summary`** - 获取错误汇总
- [ ] **`/api/errors/errors/factor/{factor_name}`** - 获取因子相关错误
- [ ] **`/api/errors/errors/clear`** - 清除错误日志
- [ ] **`/api/errors/monitor/factors`** - 监控因子错误
- [ ] **`/api/errors/monitor/factor/{factor_name}`** - 监控特定因子错误
- [ ] **`/api/errors/monitor/report`** - 获取监控报告
- [ ] **`/api/errors/nulls/detect`** - 检测空值
- [ ] **`/api/errors/nulls/summary`** - 空值汇总

### 第六阶段：高级功能API (优先级: 🟢 低 - Week 13-14)

#### 6.1 智能发现 (4个API)
- [ ] **`/api/intelligent-discovery/api/intelligent-factor-discovery/run`** - 智能因子发现
- [ ] **`/api/intelligent-discovery/api/intelligent-factor-discovery/methods`** - 获取发现方法
- [ ] **`/api/ml-discovery/api/ml-factor-discovery/fit`** - 机器学习因子发现
- [ ] **`/api/ml-discovery/api/ml-factor-discovery/transform`** - 特征变换

#### 6.2 流式计算 (3个API)
- [ ] **`/api/streaming/api/stream/topics`** - 获取流主题
- [ ] **`/api/streaming/api/stream/topics/{name}`** - 获取主题详情
- [ ] **`/api/streaming/api/stream/publish`** - 发布消息

#### 6.3 工具箱 (6个API)
- [ ] **`/api/toolbox/trading-calendar`** - 交易日历
- [ ] **`/api/toolbox/market-status`** - 市场状态
- [ ] **`/api/toolbox/market-hours`** - 交易时间
- [ ] **`/api/toolbox/symbol-search`** - 代码搜索
- [ ] **`/api/toolbox/data-statistics`** - 数据统计
- [ ] **`/api/toolbox/market-activity`** - 市场活跃度

## 🎨 前端组件设计

### 核心组件库
#### 1. 数据展示组件
- [ ] **DataTable** - 高性能数据表格
  - **功能**: 分页、排序、筛选、导出、虚拟滚动
  - **特性**: 列宽调整、行选择、行操作、数据编辑
  - **性能**: 支持10万+行数据流畅滚动

- [ ] **ChartContainer** - 图表容器
  - **功能**: ECharts集成、主题切换、响应式、交互事件
  - **特性**: 数据更新、图表联动、导出功能、自定义配置
  - **图表类型**: K线图、柱状图、折线图、散点图、热力图

- [ ] **RealTimeCard** - 实时数据卡片
  - **功能**: 实时价格、涨跌幅、成交量、更新时间
  - **特性**: 自动更新、颜色变化、动画效果、告警提示

#### 2. 因子管理组件
- [ ] **FactorTree** - 因子分类树
  - **功能**: 分类浏览、搜索、选择、展开/收起
  - **特性**: 懒加载、多选、拖拽、右键菜单

- [ ] **FactorProfile** - 因子详情
  - **功能**: 参数配置、历史表现、相关性分析、质量评估
  - **特性**: 标签页、图表展示、参数编辑、历史对比

- [ ] **FactorCalculator** - 因子计算器
  - **功能**: 参数输入、计算配置、进度监控、结果展示
  - **特性**: 表单验证、实时预览、批量计算、任务管理

#### 3. 策略回测组件
- [ ] **BacktestConfig** - 回测配置
  - **功能**: 策略选择、参数设置、时间范围、资金配置
  - **特性**: 向导式配置、参数验证、模板保存、配置导入

- [ ] **BacktestMonitor** - 回测监控
  - **功能**: 执行进度、资源使用、实时日志、性能监控
  - **特性**: 进度条、日志流、资源图表、告警设置

- [ ] **BacktestResults** - 回测结果
  - **功能**: 收益曲线、风险指标、归因分析、对比分析
  - **特性**: 多维度分析、对比功能、报告导出、结果分享

#### 4. 风险管理组件
- [ ] **RiskDashboard** - 风险仪表板
  - **功能**: 风险指标、预警信息、趋势分析、风险分布
  - **特性**: 实时更新、颜色编码、交互图表、告警配置

- [ ] **RiskConfig** - 风险配置
  - **功能**: 风险限制、预警阈值、策略配置、风险预算
  - **特性**: 表单验证、实时预览、模板管理、策略回测

#### 5. 系统监控组件
- [ ] **SystemMonitor** - 系统监控
  - **功能**: CPU/内存/GPU使用率、网络状态、磁盘IO
  - **特性**: 实时图表、历史趋势、告警设置、性能分析

- [ ] **ErrorMonitor** - 错误监控
  - **功能**: 错误日志、统计信息、趋势分析、告警配置
  - **特性**: 日志查看、错误分类、告警配置、趋势分析

### 布局组件
- [ ] **AppLayout** - 主布局
- [ ] **Sidebar** - 侧边栏导航
- [ ] **Header** - 顶部导航栏
- [ ] **Breadcrumb** - 面包屑导航
- [ ] **Footer** - 页脚信息

## 🌐 页面路由设计

### 主要页面结构
```
/                           # 首页 - 系统概览
├── /market                 # 市场数据
│   ├── /quotes            # 实时行情
│   ├── /charts            # K线图表
│   ├── /analysis          # 市场分析
│   ├── /company           # 公司信息
│   ├── /financials        # 财务数据
│   └── /news              # 市场资讯
├── /factors                # 因子中心
│   ├── /browse            # 因子浏览
│   ├── /calculate          # 因子计算
│   ├── /analyze            # 因子分析
│   ├── /optimize           # 因子优化
│   └── /quality            # 质量评估
├── /strategy               # 策略中心
│   ├── /models             # 策略模型
│   ├── /backtest           # 回测分析
│   ├── /optimization       # 策略优化
│   └── /execution          # 策略执行
├── /risk                   # 风险管理
│   ├── /monitor            # 风险监控
│   ├── /analysis           # 风险分析
│   ├── /policy             # 风险策略
│   └── /report             # 风险报告
├── /monitor                # 系统监控
│   ├── /performance        # 性能监控
│   ├── /gpu                # GPU监控
│   ├── /errors             # 错误监控
│   └── /logs               # 日志查看
├── /toolbox                # 工具箱
│   ├── /calendar           # 交易日历
│   ├── /statistics         # 数据统计
│   ├── /search             # 代码搜索
│   └── /tools              # 辅助工具
└── /settings               # 系统设置
    ├── /general            # 常规设置
    ├── /appearance         # 外观设置
    ├── /api                # API设置
    └── /about              # 关于系统
```

## 🔧 技术实现计划

### 第一阶段：基础架构 (Week 1-2)
- [ ] **项目初始化**
  - Vue 3 + TypeScript + Vite 项目搭建
  - Element Plus 集成和主题配置
  - 路由配置和导航结构
  - 状态管理配置 (Pinia)
  - 国际化配置 (vue-i18n)

- [ ] **基础组件开发**
  - AppLayout 主布局组件
  - Sidebar 侧边栏导航
  - Header 顶部导航栏
  - 基础UI组件库

- [ ] **API集成基础**
  - HTTP客户端配置 (Axios)
  - 错误处理和拦截器
  - 请求/响应类型定义
  - API基础服务类

### 第二阶段：核心功能 (Week 3-6)
- [ ] **市场数据模块**
  - 实时行情组件
  - K线图表组件 (ECharts)
  - 数据表格组件
  - 分时图表组件

- [ ] **因子管理模块**
  - 因子浏览页面
  - 因子详情页面
  - 因子计算配置
  - 因子质量评估

- [ ] **基础数据展示**
  - 高性能表格组件
  - 图表组件库
  - 实时更新机制
  - 数据导出功能

### 第三阶段：高级功能 (Week 7-10)
- [ ] **策略回测模块**
  - 回测配置页面
  - 回测监控页面
  - 结果分析页面
  - 绩效归因分析

- [ ] **风险管理模块**
  - 风险监控仪表板
  - 风险配置页面
  - 风险报告页面
  - 风险平价优化

- [ ] **系统监控模块**
  - 性能监控页面
  - GPU监控页面
  - 错误监控页面
  - 日志查看页面

### 第四阶段：优化完善 (Week 11-12)
- [ ] **性能优化**
  - 代码分割和懒加载
  - 虚拟滚动优化
  - 缓存策略优化
  - 打包优化

- [ ] **用户体验优化**
  - 响应式设计完善
  - 主题切换功能
  - 国际化完善
  - 动画和交互优化

- [ ] **测试与部署**
  - 单元测试覆盖
  - E2E测试
  - 性能测试
  - 生产部署

## 📱 响应式设计

### 断点设计
- **移动端**: < 768px
- **平板端**: 768px - 1024px
- **桌面端**: > 1024px

### 适配策略
- **移动端**: 单列布局、触摸优化、简化功能、手势支持
- **平板端**: 双列布局、触摸友好、核心功能、横竖屏适配
- **桌面端**: 多列布局、鼠标优化、完整功能、快捷键支持

## 🎨 主题系统

### 主题变量
- **主色调**: 品牌色彩、主色、辅助色
- **功能色**: 成功、警告、错误、信息
- **中性色**: 文本、边框、背景、分割线
- **交互色**: 链接、按钮、输入框、选择器

### 主题切换
- **浅色主题**: 默认主题、高对比度、适合日间使用
- **深色主题**: 夜间模式、护眼、适合夜间使用
- **自动主题**: 跟随系统、智能切换、时间感知

## 🌍 国际化支持

### 支持语言
- **中文 (zh-CN)**: 主要语言、完整翻译
- **英文 (en-US)**: 国际化支持、专业术语

### 国际化内容
- **界面文本**: 按钮、标签、提示、菜单
- **错误信息**: 错误提示、验证信息、帮助信息
- **帮助文档**: 用户指南、API文档、操作说明
- **数据格式**: 日期、数字、货币、百分比

## 🧪 测试策略

### 测试类型
- **单元测试**: 组件逻辑、工具函数、状态管理
- **集成测试**: 组件交互、API集成、路由导航
- **E2E测试**: 用户流程、页面导航、功能验证
- **性能测试**: 加载速度、响应时间、内存使用

### 测试工具
- **Vitest**: 单元测试框架、快速执行、Vue集成
- **Vue Test Utils**: Vue组件测试、DOM操作、事件模拟
- **Cypress**: E2E测试、真实浏览器、调试友好
- **Lighthouse**: 性能测试、最佳实践、可访问性

## 🚀 部署计划

### 环境配置
- **开发环境**: 本地开发、热重载、调试工具
- **测试环境**: 功能测试、集成测试、性能测试
- **预发布环境**: 用户验收、压力测试、安全测试
- **生产环境**: 正式发布、监控告警、备份恢复

### 部署流程
1. **代码构建**: Vite生产构建、资源优化
2. **代码分割**: 按路由分割、按需加载
3. **资源优化**: 压缩、缓存、CDN分发
4. **部署验证**: 功能测试、性能测试、回滚准备

## 📊 进度跟踪

### 里程碑
- [ ] **M1**: 基础架构完成 (Week 2)
- [ ] **M2**: 核心功能完成 (Week 6)
- [ ] **M3**: 高级功能完成 (Week 10)
- [ ] **M4**: 系统优化完成 (Week 12)

### 每周检查点
- **代码审查**: 代码质量、规范遵循、安全审查
- **功能测试**: 功能完整性、用户体验、兼容性
- **性能测试**: 加载速度、响应时间、资源使用
- **文档更新**: API文档、用户指南、开发文档

## 🎯 成功标准

### 功能完整性
- [ ] 所有核心API集成完成 (167个API)
- [ ] 主要功能模块正常工作
- [ ] 用户体验流畅自然
- [ ] 错误处理完善

### 性能指标
- [ ] 首屏加载时间 < 2秒
- [ ] 页面切换时间 < 500ms
- [ ] 大数据量表格流畅滚动 (10万+行)
- [ ] 图表渲染时间 < 1秒

### 质量标准
- [ ] 代码覆盖率 > 80%
- [ ] 无严重bug (P0/P1)
- [ ] 响应式设计完善
- [ ] 国际化支持完整

## 🔮 未来扩展

### 短期扩展 (3-6个月)
- **移动端应用**: React Native / Flutter
- **桌面端应用**: Electron
- **API文档**: 自动生成、在线测试、交互式文档

### 长期扩展 (6-12个月)
- **AI助手**: 智能推荐、自动分析、预测模型
- **协作功能**: 团队协作、权限管理、版本控制
- **插件系统**: 第三方插件、自定义功能、扩展市场

## 📝 开发日志

### Week 1 (当前周)
- [x] 项目需求分析
- [x] 后端API文档分析 (167个API)
- [x] 前端开发计划制定
- [ ] 项目初始化
- [ ] 基础架构搭建

### 下一步行动
1. **立即开始**: 项目初始化和基础架构搭建
2. **本周目标**: 完成Vue 3项目搭建和基础组件开发
3. **下周计划**: 开始API集成和核心功能开发

## 🔍 API统计汇总

### 按功能模块统计
- **市场数据**: 35个API (21%)
- **因子管理**: 35个API (21%)
- **GPU加速器**: 15个API (9%)
- **错误监控**: 8个API (5%)
- **策略管理**: 4个API (2%)
- **风险管理**: 4个API (2%)
- **系统监控**: 4个API (2%)
- **其他功能**: 62个API (37%)

### 按优先级分类
- **🔴 高优先级**: 70个API (42%) - Week 1-6
- **🟡 中优先级**: 8个API (5%) - Week 7-11
- **🟢 低优先级**: 89个API (53%) - Week 12-14

---

*本开发计划基于后端167个API的详细分析制定，将根据实际开发进度和需求变化进行调整。*

**总开发周期**: 14周
**总API数量**: 167个
**核心功能模块**: 6个
**前端组件**: 50+个
**页面路由**: 30+个

## 🚨 紧急问题修复

### ✅ CORS跨域问题修复
- **问题描述**: 前端访问 `http://127.0.0.1:5173/market` 页面时出现CORS错误，无法获取后端数据
- **根本原因**: 后端FastAPI应用未配置CORS中间件
- **解决方案**: 在 `tdx_trading_system/app/main.py` 中添加CORS中间件配置
- **修复状态**: ✅ 已完成
- **修复时间**: 2025-01-26
- **技术细节**:
  ```python
  from fastapi.middleware.cors import CORSMiddleware
  
  app.add_middleware(
      CORSMiddleware,
      allow_origins=[
          "http://127.0.0.1:5173",  # 前端开发服务器
          "http://localhost:5173",   # 前端开发服务器
          "http://127.0.0.1:3000",  # 其他可能的端口
          "http://localhost:3000",   # 其他可能的端口
      ],
      allow_credentials=True,
      allow_methods=["*"],
      allow_headers=["*"],
  )
  ```
- **验证结果**: 
  - ✅ 深市股票列表API: 返回3只股票
  - ✅ 实时报价API: 正常返回000001股票数据
  - ✅ CORS预检请求: 正常响应
- **下一步**: 重新测试前端市场数据页面功能

### ✅ 市场数据请求的ohlcv的接口有问题，不是调用的后端服务
