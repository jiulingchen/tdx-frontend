# 前端迭代看板（按功能域与周目标拆分）

## 概览
- 周期：8 周（可滚动调整）
- 节奏：双周评审 + 每周检查点
- 目标：按功能域完成端到端交付（API→Store→组件→页面→测试）

---

## Sprint 1（Week 1-2）：市场数据核心
- 业务目标：建立市场数据主路径与快速查询闭环
- 本期交付
  - [x] StockSelect 模糊搜索（/api/market/list，支持全量/limit）
  - [x] RealTimeQuoteCard（/api/market/quote，显示 name）
  - [x] CandlestickChart（/api/market/bars）
  - [x] RealTimeChart（/api/market/realtime-bars）
  - [x] TimeSharingChart（/api/market/time-sharing）
  - [x] Market 页面整合（概览/快速查询/实时报价/快捷入口）
  - [x] 股票列表分页功能（/api/market/list-paged，前端分页实现）
  - [x] 公司基本信息组件（/api/market/company-profile，完整实现）
- 每周目标
  - Week 1：组件与 API 接入完成，页面原型可交互
  - Week 2：Market 页面整合、样式完善、核心流 E2E
- 验收标准
  - 主路径可用；核心接口错误处理到位；E2E：选择标的→展示报价/分时/日K

---

## Sprint 2（Week 3-4）：市场数据完善
- 业务目标：补齐批量、历史分时、公司信息等细分能力
- 本期交付
  - [ ] HistoricalTimeSharing（/api/market/time-sharing-history）
  - [ ] QuoteTable（/api/market/quotes 批量报价）
  - [ ] CompanyProfile 与信息页签（/api/market/info、financials、shareholders、capital-structure、industry-*、company-events、funds-flow 等）
- 每周目标
  - Week 3：历史分时与批量报价打通，列表/卡片联动
  - Week 4：公司信息页签完成，文档与示例完善
- 验收标准
  - 分时历史查询正确；批量报价稳定；公司信息页签完整

---

## Sprint 3（Week 5-6）：因子域
- 业务目标：因子查询、详情、计算与分析
- 本期交付
  - [ ] FactorTree（/api/factors/classifications）
  - [ ] FactorProfile（/api/factors/profile/{name}）
  - [ ] ComputePanel（/api/model/compute）
  - [ ] QualityReport（/api/factor-quality/*）
  - [ ] CorrelationMatrix（/api/factor-correlation/*）
- 每周目标
  - Week 5：分类树、详情面板与计算面板可用
  - Week 6：质量与相关性分析完成，导出与截图
- 验收标准
  - 能配置并发起计算；能查看质量/相关性结果；核心流 E2E 通过

---

## Sprint 4（Week 7）：策略与回测
- 业务目标：策略浏览、回测执行、结果与归因
- 本期交付
  - [ ] StrategyList/Detail（/api/strategy/models、detail、reload）
  - [ ] BacktestConfig（/api/strategy/run）
  - [ ] BacktestMonitor（执行/日志/资源）
  - [ ] BacktestResults（收益曲线、风险指标、绩效归因）
- 每周目标
  - Week 7：从配置→执行→结果闭环，归因展示
- 验收标准
  - 回测可运行且结果可视化；失败可重试；进度与日志可见

---

## Sprint 5（Week 8）：工具与系统
- 业务目标：工具箱与系统级可观测
- 本期交付
  - [ ] Toolbox（/api/toolbox/*：日历/状态/活跃度/搜索/统计）
  - [ ] SystemMonitor（/api/performance/*：health/metrics/cache/system）
  - [ ] GpuMonitor（/api/gpu-accelerator/*：设备/状态/benchmark/ops）
  - [ ] ErrorCenter（/api/errors/*）
- 每周目标
  - Week 8：四页可用，指标图与筛选导出
- 验收标准
  - 指标刷新稳定；错误列表操作可用；GPU 视图与操作串联

---

## 跨迭代（持续推进）
- [x] HTTP 拦截/重试（requestWithRetry）、统一错误、Sentry
- [x] Poller（间隔/重试/jitter）与缓存 utils
- [ ] 单测（Vitest）与 E2E（Cypress）覆盖核心路径
- [ ] 性能与无障碍优化、国际化补全

---

## 周检查清单（通用）
- 功能：需求完成度、交互一致性
- 质量：单测数与覆盖率、E2E 关键用例
- 性能：首屏与交互延迟、接口失败率
- 稳定：错误日志/Sentry 报警、回滚策略
- 文档：组件 README、集成说明、演示链接 