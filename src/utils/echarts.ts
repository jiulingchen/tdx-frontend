import * as echarts from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart, BarChart, PieChart, ScatterChart, RadarChart } from 'echarts/charts';
import {
  GridComponent,
  PolarComponent,
  GeoComponent,
  TooltipComponent,
  AxisPointerComponent,
  LegendComponent,
  DataZoomComponent,
  VisualMapComponent,
  TimelineComponent,
  TitleComponent,
  MarkPointComponent,
  MarkLineComponent,
  MarkAreaComponent
} from 'echarts/components';

// 检查是否已经注册过组件，避免重复注册
const registeredComponents = new Set();

// 安全注册函数
function safeUse(component: any, name: string) {
  if (!registeredComponents.has(name)) {
    try {
      echarts.use(component);
      registeredComponents.add(name);
    } catch (e) {
      // 忽略重复注册的错误
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`ECharts component ${name} registration failed:`, e);
      }
    }
  }
}

// 注册核心组件
safeUse(CanvasRenderer, 'CanvasRenderer');

// 注册图表类型
safeUse(LineChart, 'LineChart');
safeUse(BarChart, 'BarChart');
safeUse(PieChart, 'PieChart');
safeUse(ScatterChart, 'ScatterChart');
safeUse(RadarChart, 'RadarChart');

// 注册组件
safeUse(GridComponent, 'GridComponent');
safeUse(PolarComponent, 'PolarComponent');
safeUse(GeoComponent, 'GeoComponent');
safeUse(TooltipComponent, 'TooltipComponent');
safeUse(AxisPointerComponent, 'AxisPointerComponent');
safeUse(LegendComponent, 'LegendComponent');
safeUse(DataZoomComponent, 'DataZoomComponent');
safeUse(VisualMapComponent, 'VisualMapComponent');
safeUse(TimelineComponent, 'TimelineComponent');
safeUse(TitleComponent, 'TitleComponent');
safeUse(MarkPointComponent, 'MarkPointComponent');
safeUse(MarkLineComponent, 'MarkLineComponent');
safeUse(MarkAreaComponent, 'MarkAreaComponent');

export default echarts;