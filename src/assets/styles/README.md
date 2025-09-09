# 样式文件组织结构

为了更好地管理和维护项目的样式文件，我们按照功能模块对CSS文件进行了重新组织。

## 目录结构

```
src/assets/styles/
├── App.css         # 应用根组件样式
├── components/     # 组件级别样式
├── layouts/        # 布局级别样式
├── views/          # 页面级别样式
├── market/         # 市场模块样式
└── style.css       # 全局样式
```

## 样式分类说明

### components/
存放所有通用组件的样式文件，如：
- Breadcrumbs.css
- CompanyProfile.css
- DataTable.css
- RealTimeQuoteCard.css
等

### layouts/
存放应用布局相关的样式文件，如：
- AppLayout.css

### views/
存放页面级别的样式文件，如：
- Market.css

### market/
存放市场模块相关组件的样式文件，如：
- KlineChartSection.css
- PriceMonitorSection.css
- MonitorItemCard.css
等

## 导入方式

在Vue组件中导入样式文件时，请使用以下路径：

```javascript
// 应用根组件样式
import '@/assets/styles/App.css'

// 通用组件样式
import '@/assets/styles/components/ComponentName.css'

// 布局样式
import '@/assets/styles/layouts/LayoutName.css'

// 页面样式
import '@/assets/styles/views/ViewName.css'

// 市场模块样式
import '@/assets/styles/market/MarketComponentName.css'

// 全局样式
import '@/assets/styles/style.css'
```

## 注意事项

1. 所有样式文件都应按照其功能模块放置在对应的目录中
2. 新增样式文件时，请遵循现有的目录结构
3. 修改样式文件路径后，请确保所有导入路径都已正确更新
4. 保持样式文件的命名与组件名称一致，便于维护