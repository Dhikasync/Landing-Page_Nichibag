describe('Admin Login Test', () => {
  beforeEach(() => {
    cy.visit('http://localhost:5173/login') 
  })

  it('Harus berhasil login dengan kredensial yang benar', () => {
    cy.intercept('POST', '**/api/login').as('loginRequest')

    cy.get('input[type="text"]').type('admin') 
    cy.get('input[type="password"]').type('admin123') 

    cy.get('button[type="submit"]').click()

    cy.wait('@loginRequest').its('response.statusCode').should('eq', 200)

    cy.url().should('include', '/dashboard')
    cy.contains('Dashboard').should('be.visible')
  })

  it('Harus muncul pesan error jika password salah', () => {
    cy.get('input[type="text"]').type('admin')
    cy.get('input[type="password"]').type('wrongpassword')
    cy.get('button[type="submit"]').click()

    cy.contains('Invalid credentials').should('be.visible')
  })
})