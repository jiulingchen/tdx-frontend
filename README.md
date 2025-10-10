# TDX Frontend

一个基于 Vue 3 + TypeScript + Vite 构建的金融数据前端应用，专注于股票市场数据展示和分析。

## 技术栈

- **前端框架**: Vue 3 (Composition API)
- **开发语言**: TypeScript
- **构建工具**: Vite
- **UI组件库**: Element Plus
- **状态管理**: Pinia
- **路由管理**: Vue Router
- **图表库**: ECharts
- **国际化**: Vue I18n
- **错误监控**: Sentry

## 主要功能

- 📊 **市场数据展示**: 实时股票行情、K线图表
- 🏢 **公司信息**: 公司概况、财务数据、股东信息
- 📈 **研究报告**: 研报评级、调研活动
- 📰 **公司大事**: 重大事件、公告信息
- 🔍 **行业分析**: 行业地位、概念板块
- 📋 **数据表格**: 高性能虚拟滚动表格

## 项目结构

```
src/
├── components/          # 组件
│   └── Market/         # 市场相关组件
├── modules/            # 业务模块
│   └── market/         # 市场数据模块
├── api/                # API接口
├── utils/              # 工具函数
├── stores/             # 状态管理
├── router/             # 路由配置
└── assets/             # 静态资源
```

## 开发指南

### 环境要求

- Node.js >= 16
- npm >= 8

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 代码检查

```bash
npm run lint
```

## 组件文档

- [研究报告组件](./src/components/Market/ResearchReports/README.md)
- [公司大事组件](./src/components/Market/CompanyEvents/README.md)
- [行业地位组件](./src/components/Market/IndustryPosition/README.md)
- [样式文件组织](./src/assets/styles/README.md)

## 性能优化

项目采用了多种性能优化策略：

- 🚀 **虚拟滚动**: 大数据表格性能优化
- 💾 **智能缓存**: 数据缓存和去重机制
- ⚡ **懒加载**: 组件和路由懒加载
- 📦 **代码分割**: 按需加载和打包优化
- 🔄 **请求优化**: 请求去重和重试机制

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request
