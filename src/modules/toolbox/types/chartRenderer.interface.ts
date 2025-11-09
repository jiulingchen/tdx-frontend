/**
 * 图表渲染器接口定义
 * 用于抽象图表渲染逻辑，实现解耦
 */

export interface IChartInstance {
  setOption(option: any): void
  resize(): void
  dispose(): void
}

export interface IChartRenderer {
  init(element: HTMLElement): IChartInstance | null
  createEmptyChart(element: HTMLElement): IChartInstance | null
}

