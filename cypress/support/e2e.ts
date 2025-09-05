/// <reference types="cypress" />
import 'cypress-axe'

// 全局错误处理
Cypress.on('uncaught:exception', (err, runnable) => {
  // 忽略一些常见的非关键错误
  if (err.message.includes('ResizeObserver loop limit exceeded')) {
    return false
  }
  if (err.message.includes('Script error')) {
    return false
  }
  // 对于其他错误，记录但不阻止测试
  console.warn('Uncaught exception:', err.message)
  return false
})

// 自定义命令：等待页面加载完成
Cypress.Commands.add('waitForPageLoad', () => {
  cy.get('body').should('be.visible')
  cy.window().its('document').its('readyState').should('eq', 'complete')
})

// 自定义命令：等待Vue应用加载
Cypress.Commands.add('waitForVueApp', () => {
  cy.get('#app').should('exist')
  cy.wait(1000) // 给Vue应用一些时间初始化
})

// 自定义命令：检查i18n文本是否存在
Cypress.Commands.add('containsI18n', (key: string) => {
  // 检查中文或英文版本的文本
  const patterns = {
    'home.welcome': /欢迎使用|Welcome to/,
    'nav.home': /首页|Home/,
    'nav.market': /市场数据|Market Data/,
    'nav.strategy': /策略中心|Strategy Center/,
    'common.confirm': /确认|Confirm/,
    'common.cancel': /取消|Cancel/
  }
  
  const pattern = patterns[key] || new RegExp(key)
  cy.contains(pattern).should('exist')
})

// Inject axe automatically on each visit helper
Cypress.Commands.add('injectAndCheckAxe', () => {
  cy.injectAxe()
  cy.checkA11y(undefined, { includedImpacts: ['critical', 'serious'] })
})

// 自定义命令：处理网络错误
Cypress.Commands.add('handleNetworkError', () => {
  cy.intercept('*', (req) => {
    req.on('response', (res) => {
      if (res.statusCode >= 400) {
        console.warn(`Network request failed: ${req.method} ${req.url} - ${res.statusCode}`)
      }
    })
  })
})

declare global {
  namespace Cypress {
    interface Chainable {
      waitForPageLoad(): Chainable<Element>
      waitForVueApp(): Chainable<Element>
      containsI18n(key: string): Chainable<Element>
      injectAndCheckAxe(): Chainable<Element>
      handleNetworkError(): Chainable<Element>
    }
  }
}

export {} 