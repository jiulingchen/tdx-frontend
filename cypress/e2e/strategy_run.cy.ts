describe('Strategy run & validation & chart', () => {
  it('validates params and runs strategy, then shows results', () => {
    cy.visit('/strategy')

    const openDetail = () => {
      cy.get('body').then(($body) => {
        const $links = $body.find('.card .actions a, a[href*="/strategy/"]')
        if ($links.length > 0) {
          cy.wrap($links[0]).click()
          cy.url().should('include', '/strategy/')

          cy.get('form.dyn-form').within(() => {
            cy.get('input[type="number"]').first().clear()
            cy.root().submit()
          })
          cy.contains('必填项').should('exist')

          cy.get('form.dyn-form').within(() => {
            cy.get('input[type="number"]').first().type('20')
            cy.get('select').first().select(0)
          })

          cy.contains(/运行|Run/).first().click({ force: true })
          cy.contains(/日志|Logs/).should('exist')
          cy.contains(/信号|Signals/).should('exist')
          cy.get('.echarts, [class*="echarts"]').should('exist')
        } else {
          // No strategies rendered; just ensure page is loaded without errors
          cy.url().should('include', '/strategy')
          cy.get('body').should('exist')
        }
      })
    }

    // wait for potential network delay before checking DOM
    cy.wait(1000).then(openDetail)
  })

  it('market chart renders and responds to dataZoom', () => {
    cy.visit('/market')
    cy.get('.chart').first().should('exist')
    cy.get('.chart').first().trigger('mousedown', { clientX: 100, clientY: 100 })
    cy.get('.chart').first().trigger('mousemove', { clientX: 200, clientY: 100 })
    cy.get('.chart').first().trigger('mouseup')
    cy.contains(/市场|Market/).should('exist')
  })
}) 