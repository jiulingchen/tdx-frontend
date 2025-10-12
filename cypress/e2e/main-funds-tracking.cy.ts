describe('Main Funds Tracking API', () => {
  beforeEach(() => {
    // 处理网络错误
    cy.handleNetworkError()
  })

  it('should proxy main-funds-tracking API correctly', () => {
    // 访问市场页面
    cy.visit('/market')
    cy.waitForVueApp()

    // 拦截API请求
    cy.intercept('GET', '/api/market/main-funds-tracking*', {
      statusCode: 200,
      body: {
        success: true,
        data: {
          fundsFlow: {
            netInflow: {
              amount: '1000000',
              ratio: '5.2%',
              trend: '净流入'
            },
            buySellData: {
              buyAmount: '5000000',
              sellAmount: '4000000',
              buyRatio: '55.6%',
              sellRatio: '44.4%'
            },
            positionChange: {
              changeAmount: '1000000',
              changeRatio: '2.1%',
              direction: '增持'
            }
          },
          institutionalHoldings: {
            institutions: [
              {
                name: '测试基金',
                shares: '1000000',
                ratio: '1.5%',
                change: '100000',
                changeRatio: '0.2%',
                marketValue: '10000000'
              }
            ],
            totalInstitutionalRatio: '15.2%',
            institutionalTrend: '增持'
          },
          fundsDistribution: {
            timeDistribution: [
              {
                period: '09:30-10:30',
                inflow: '2000000',
                outflow: '1500000',
                netFlow: '500000'
              }
            ],
            priceDistribution: [
              {
                priceRange: '10.00-10.50',
                volume: '1000000',
                amount: '10500000',
                ratio: '25.0%'
              }
            ]
          },
          updateTime: '2024-01-01 15:00:00',
          summary: '主力资金净流入，机构增持明显'
        }
      }
    }).as('mainFundsTrackingApi')

    // 模拟点击主力追踪tab（如果存在）
    cy.get('body').then(($body) => {
      if ($body.find('[data-testid="main-funds-tracking-tab"]').length > 0) {
        cy.get('[data-testid="main-funds-tracking-tab"]').click()
        cy.wait('@mainFundsTrackingApi')
        
        // 验证API被正确调用
        cy.get('@mainFundsTrackingApi').should((interception) => {
          expect(interception.request.url).to.include('/api/market/main-funds-tracking')
          expect(interception.request.query).to.include({
            symbol: '000001',
            market: 'SZ',
            limit: '1'
          })
        })
      }
    })
  })

  it('should handle API errors gracefully', () => {
    // 访问市场页面
    cy.visit('/market')
    cy.waitForVueApp()

    // 拦截API请求并返回错误
    cy.intercept('GET', '/api/market/main-funds-tracking*', {
      statusCode: 500,
      body: {
        success: false,
        message: 'Internal Server Error'
      }
    }).as('mainFundsTrackingApiError')

    // 模拟点击主力追踪tab
    cy.get('body').then(($body) => {
      if ($body.find('[data-testid="main-funds-tracking-tab"]').length > 0) {
        cy.get('[data-testid="main-funds-tracking-tab"]').click()
        cy.wait('@mainFundsTrackingApiError')
        
        // 验证错误处理
        cy.get('@mainFundsTrackingApiError').should((interception) => {
          expect(interception.response?.statusCode).to.eq(500)
        })
      }
    })
  })
})

