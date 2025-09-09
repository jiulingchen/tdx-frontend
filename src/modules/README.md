# 项目模块化结构说明

为了更好地组织和管理项目代码，我们按照功能将TypeScript文件划分为不同的模块。

## 模块结构

```
src/modules/
├── market/      # 市场相关模块
├── factor/      # 因子相关模块
├── strategy/    # 策略相关模块
├── portfolio/   # 投资组合模块
├── gpu/         # GPU计算模块
├── monitor/     # 监控模块
├── toolbox/     # 工具箱模块
└── user/        # 用户相关模块
```

## 模块说明

### market（市场模块）
包含所有与市场数据相关的功能：
- 市场数据API接口
- 行情数据存储（quoteStore）
- K线数据存储（barStore）
- 股票列表存储（stockListStore）
- 公司信息存储（companyProfileStore）
- 分时数据存储（timeSharingStore）
- 数据解析器（parsers）
- 相关类型定义

### factor（因子模块）
包含因子分析相关功能：
- 因子API接口
- 因子相关类型定义

### strategy（策略模块）
包含策略管理相关功能：
- 策略API接口
- 回测功能
- 策略相关类型定义

### portfolio（投资组合模块）
包含投资组合相关功能：
- 投资组合API接口
- 投资组合相关类型定义

### gpu（GPU计算模块）
包含GPU计算相关功能：
- GPU监控API接口
- GPU相关类型定义

### monitor（监控模块）
包含系统监控相关功能：
- 监控API接口
- 监控相关类型定义

### toolbox（工具箱模块）
包含工具箱相关功能：
- 工具箱API接口
- 工具箱相关类型定义

### user（用户模块）
包含用户相关功能：
- 认证授权（auth）
- 国际化（i18n）
- 主题管理（theme）
- 配置管理（config）

## 导入方式

在项目中导入模块功能时，请使用以下方式：

```typescript
// 导入市场模块功能
import { marketApi, quoteStore } from '@/modules/market'

// 导入因子模块功能
import { factorApi } from '@/modules/factor'

// 导入策略模块功能
import { strategyApi } from '@/modules/strategy'

// 导入投资组合模块功能
import { portfolioApi } from '@/modules/portfolio'

// 导入GPU模块功能
import { gpuApi } from '@/modules/gpu'

// 导入监控模块功能
import { monitorApi } from '@/modules/monitor'

// 导入工具箱模块功能
import { toolboxApi } from '@/modules/toolbox'

// 导入用户模块功能
import { useAuthStore, useI18nStore } from '@/modules/user'
```

## 模块入口文件

每个模块目录下都有一个index.ts文件作为模块入口，统一导出该模块的所有功能。

## 优势

1. **功能分离**：每个模块职责明确，便于维护和扩展
2. **降低耦合**：模块间依赖关系清晰，减少不必要的依赖
3. **提高复用性**：模块化设计便于功能复用
4. **易于测试**：独立的模块便于单元测试
5. **团队协作**：不同团队可以并行开发不同模块