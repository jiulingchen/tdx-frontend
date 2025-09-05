describe('Core navigation', () => {
  beforeEach(() => {
    // 处理网络错误
    cy.handleNetworkError()
  })

  it('loads core routes successfully', () => {
    // 首页测试
    cy.visit('/')
    cy.waitForVueApp()
    cy.containsI18n('home.welcome')

    // 市场数据页面
    cy.visit('/market')
    cy.waitForVueApp()
    cy.url().should('include', '/market')

    // 策略中心页面
    cy.visit('/strategy')
    cy.waitForVueApp()
    cy.url().should('include', '/strategy')

    // 回测配置页面
    cy.visit('/backtest')
    cy.waitForVueApp()
    cy.url().should('include', '/backtest')

    // 回测结果页面
    cy.visit('/backtest/results')
    cy.waitForVueApp()
    cy.url().should('include', '/backtest/results')

    // 风险控制页面
    cy.visit('/risk')
    cy.waitForVueApp()
    cy.url().should('include', '/risk')

    // 组合优化页面
    cy.visit('/portfolio/optimization')
    cy.waitForVueApp()
    cy.url().should('include', '/portfolio/optimization')

    // GPU监控页面
    cy.visit('/monitor/gpu')
    cy.waitForVueApp()
    cy.url().should('include', '/monitor/gpu')

    // 工具箱页面
    cy.visit('/toolbox')
    cy.waitForVueApp()
    cy.url().should('include', '/toolbox')

    // 文档中心页面
    cy.visit('/docs')
    cy.waitForVueApp()
    cy.url().should('include', '/docs')
  })
}) 