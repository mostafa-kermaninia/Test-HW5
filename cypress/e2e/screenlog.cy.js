function expectPage(path) {
    cy.location('pathname').should((pathname) => {
        // Tomcat can append a session parameter to the first redirect.
        expect(pathname.replace(/;jsessionid=[^/;]+$/, '')).to.equal(path);
    });
}

describe('ScreenLog main user journey', () => {
    it('serves the total count from the catalog metrics endpoint', () => {
        cy.request('/api/internal/catalog-size').should(({ status, body }) => {
            expect(status).to.equal(200);
            expect(body).to.equal(14);
        });
    });

    it('registers, logs in, searches, views details, and saves a watch status', () => {
        const name = 'ScreenLog Viewer';
        const email = `viewer-${crypto.randomUUID()}@example.com`;
        const password = 'TestWatchlist123!';
        const arrivalCard = '[data-cy="movie-card"][data-title-id="arrival"]';
        const arrivalItem = '[data-cy="watchlist-item"][data-title-id="arrival"]';
        const statusSelect = '[data-cy="status-select"]';
        const synopsis = 'A linguist works with the military to communicate with mysterious visitors.';

        cy.visit('/register');
        cy.get('[data-cy="register-form"]').within(() => {
            cy.get('[data-cy="name-input"]').type(name);
            cy.get('[data-cy="email-input"]').type(email);
            cy.get('[data-cy="password-input"]').type(password, { log: false });
            cy.get('[data-cy="register-submit"]').click();
        });
        expectPage('/catalog');
        cy.contains('[role="status"]', 'Your account is ready.').should('be.visible');

        cy.get('[data-cy="logout-button"]').click();
        expectPage('/login');
        cy.get('[data-cy="logout-button"]').should('not.exist');
        cy.get('[data-cy="login-form"]').within(() => {
            cy.get('[data-cy="email-input"]').type(email);
            cy.get('[data-cy="password-input"]').type(password, { log: false });
            cy.get('[data-cy="login-submit"]').click();
        });
        expectPage('/catalog');
        cy.contains(`Hi, ${name}`).should('be.visible');
        cy.get('[data-cy="logout-button"]').should('be.visible');

        cy.get('[data-cy="movie-card"]').should('have.length.greaterThan', 1);
        cy.get('[data-cy="search-input"]').type('Arrival');
        cy.get('[data-cy="search-submit"]').click();
        cy.location('search').should((search) => {
            expect(new URLSearchParams(search).get('q')).to.equal('Arrival');
        });
        cy.get('[data-cy="movie-card"]').should('have.length', 1);
        cy.get(arrivalCard).should('be.visible').and('contain.text', 'Arrival');

        // Observe the response from Spring Boot without replacing it.
        cy.intercept('GET', '/api/titles/arrival').as('arrivalDetails');
        cy.get(arrivalCard).find('[data-cy="details-button"]').click();
        cy.wait('@arrivalDetails').its('response').should(({ statusCode, body }) => {
            expect(statusCode).to.equal(200);
            expect(body).to.include({
                id: 'arrival',
                title: 'Arrival',
                contentType: 'Movie',
                genre: 'Sci-Fi',
                releaseYear: 2016,
                runtimeMinutes: 116,
                rating: 7.9,
                creator: 'Denis Villeneuve',
                synopsis
            });
        });
        cy.get('[data-cy="details-dialog"]').should('be.visible').within(() => {
            cy.get('[data-cy="dialog-title"]').should('have.text', 'Arrival');
            cy.get('[data-cy="dialog-meta"]').should('have.text', 'Movie · Sci-Fi · 2016 · 116 min · ★ 7.9');
            cy.get('[data-cy="dialog-synopsis"]').should('have.text', synopsis);
            cy.get('[data-cy="dialog-creator"]').should('contain.text', 'Denis Villeneuve');
            cy.get('[data-cy="dialog-close"]').click();
        });
        cy.get('[data-cy="details-dialog"]').should('not.be.visible');

        cy.get(arrivalCard).find('[data-cy="add-watchlist-button"]').click();
        cy.contains('[role="status"]', 'Added to your watchlist.').should('be.visible');
        cy.get(arrivalCard).find('[data-cy="add-watchlist-button"]').should('be.disabled');
        cy.get('[data-cy="watchlist-link"]').click();
        expectPage('/watchlist');
        cy.get(arrivalItem).should('be.visible').and('contain.text', 'Arrival');
        cy.get(arrivalItem).find(statusSelect)
            .should('have.value', 'PLAN_TO_WATCH')
            .select('Completed');
        cy.get(arrivalItem).find('[data-cy="save-status-button"]').click();
        cy.contains('[role="status"]', 'Watch status updated.').should('be.visible');
        cy.get(arrivalItem).find(statusSelect).should('have.value', 'COMPLETED');

        cy.reload();
        cy.get(arrivalItem).find(statusSelect).should('have.value', 'COMPLETED');
        cy.get(arrivalItem).find(`${statusSelect} option:selected`).should('have.text', 'Completed');
    });
});
