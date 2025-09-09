import { createPinia } from 'pinia'
export const pinia = createPinia()

// 从模块目录导入
export * from '../modules/market'
export * from '../modules/factor'
export * from '../modules/strategy'
export * from '../modules/portfolio'
export * from '../modules/gpu'
export * from '../modules/monitor'
export * from '../modules/toolbox'
export * from '../modules/user'
