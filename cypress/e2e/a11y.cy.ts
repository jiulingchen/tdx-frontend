// a11y basics: landmarks, skip link, chart aria

describe('Accessibility basics', () => {
  it('has skip link and main landmark on home', () => {
    cy.visit('/');
    cy.get('a.skip-link').should('have.attr', 'href', '#main');
    cy.get('main#main').should('have.attr', 'role', 'main');
  });

  it('market charts expose role and labels', () => {
    cy.visit('/market');
    cy.get('[role="img"][aria-label*="图表"], [role="img"][aria-label*="收益对比"]').should('have.length.at.least', 1);
  });

  it('strategy route renders with main landmark (or redirects to settings with main)', () => {
    cy.visit('/strategy');
    cy.get('main#main', { timeout: 15000 }).should('have.attr', 'role', 'main');
  });
}); 