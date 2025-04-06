describe('Mostly Mundane Movies', () => {
	beforeEach(() => {
		cy.visit('https://mostly-mundane-movies.netlify.app/');
	});

	it('Skall inte kunna söka utan att skriva in en titel', () => {
		cy.get('button[type="submit"]').click();
		cy.url().should('eq', 'https://mostly-mundane-movies.netlify.app/');
		cy.get('.movie-list-item').should('not.exist');
	});

	it('Skall inte visa några filmer om man söker med färre än 3 tecken', () => {
		cy.get('input[type="text"]').type('ab');
		cy.get('button[type="submit"]').click();

		cy.wait(1000); // eventuell debounce-delay

		cy.get('.movie-list-item').should('not.exist');
	});

	it('Skall kunna söka efter "The Matrix" och få minst 1 träff', () => {
		cy.get('input[type="text"]').type('The Matrix');
		cy.get('button[type="submit"]').click();

		cy.get('.movie-list-item', { timeout: 10000 }).should('have.length.at.least', 1);
	});

	it('Skall visa loading-spinner medan sökning pågår', () => {
		cy.get('input[type="text"]').type('The Matrix');
		cy.get('button[type="submit"]').click();

		// Kontrollera att loading-spinner visas
		cy.get('#loading-wrapper', { timeout: 5000 }).should('be.visible');

		// Vänta tills loading-spinnern försvinner
		cy.get('#loading-wrapper', { timeout: 10000 }).should('not.exist');

		// Säkerställ att filmer laddats in
		cy.get('.movie-list-item').should('have.length.at.least', 1);
	});

	it('Skall kunna klicka på första sökträffen och komma till rätt film', () => {
		cy.get('input[type="text"]').type('The Matrix');
		cy.get('button[type="submit"]').click();

		cy.get('.movie-list-item', { timeout: 10000 }).should('exist');

		cy.get('.movie-list-item')
			.first()
			.find('[data-imdb-id]')
			.invoke('attr', 'data-imdb-id')
			.then((movieId) => {
				cy.get('.movie-list-item').first().find('a.card-link').click();
				cy.url().should('include', `/movies/${movieId}`);
			});
	});
});