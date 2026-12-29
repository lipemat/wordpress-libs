const ACTIVE_TAB_ARG = 'lipe%2Flib%2Fcmb2%2Fbox%2Ftabs%2Factive-tab';

/**
 * Render a tabbed box the way `Tabs.php` does, then load the module,
 * which attaches its listeners on import.
 */
function renderTabs( referers: string[] ): void {
	const nav = createElement( 'ul', 'cmb-tab-nav', [
		createTab( 'one', 'cmb-tab-one cmb-tab-active' ),
		createTab( 'two', 'cmb-tab-two' ),
	] );
	nav.dataset.js = 'lipe/lib/cmb2/box/tabs';

	document.body.replaceChildren(
		...referers.map( createRefererField ),
		createElement( 'div', 'cmb-tabs', [
			nav,
			createElement( 'div', 'cmb2-wrap-tabs', [
				createElement( 'div', 'show cmb-tab-panel cmb-tab-panel-one' ),
				createElement( 'div', 'cmb-tab-panel cmb-tab-panel-two' ),
			] ),
		] )
	);

	jest.isolateModules( () => {
		require( '../../../../src/modules/cmb2/box-tabs' );
	} );
}

function createElement<T extends keyof HTMLElementTagNameMap>( tag: T, className: string = '', children: HTMLElement[] = [] ): HTMLElementTagNameMap[T] {
	const element = document.createElement( tag );
	element.className = className;
	element.append( ...children );
	return element;
}

function createTab( panel: string, className: string ): HTMLLIElement {
	const tab = createElement( 'li', className, [
		createElement( 'a', '', [ createElement( 'span' ) ] ),
	] );
	tab.dataset.panel = panel;
	return tab;
}

function createRefererField( referer: string ): HTMLInputElement {
	const field = createElement( 'input' );
	field.type = 'hidden';
	field.name = '_wp_http_referer';
	field.value = referer;
	return field;
}

function getRefererFields(): HTMLInputElement[] {
	return Array.from( document.querySelectorAll<HTMLInputElement>( '[name="_wp_http_referer"]' ) );
}

function getReferers(): string[] {
	return getRefererFields().map( field => field.value );
}

function clickTab( panel: string ): void {
	document.querySelector<HTMLElement>( `[data-panel="${panel}"] span` )?.click();
}

function getActiveTabs(): Array<string | undefined> {
	return Array.from( document.querySelectorAll<HTMLElement>( '.cmb-tab-active' ) ).map( tab => tab.dataset.panel );
}

function getVisiblePanels(): string[] {
	return Array.from( document.querySelectorAll( '.cmb-tab-panel.show' ) ).map( panel => panel.className );
}


describe( 'box-tabs', () => {
	let consoleError: jest.SpyInstance;

	beforeEach( () => {
		consoleError = jest.spyOn( console, 'error' );
	} );

	afterEach( () => {
		consoleError.mockRestore();
		document.body.replaceChildren();
	} );


	describe( 'referer fields', () => {
		const CASES: Array<{ description: string; referers: string[]; expected: string[] }> = [
			{
				description: 'relative referer',
				referers: [ '/wp-admin/post.php?post=1&action=edit' ],
				expected: [ `https://localhost/wp-admin/post.php?post=1&action=edit&${ACTIVE_TAB_ARG}=two` ],
			},
			{
				description: 'absolute referer',
				referers: [ 'https://example.com/wp-admin/options-general.php?page=settings' ],
				expected: [ `https://example.com/wp-admin/options-general.php?page=settings&${ACTIVE_TAB_ARG}=two` ],
			},
			{
				description: 'relative referer before absolute referer',
				referers: [
					'/wp-admin/post.php?post=1&action=edit',
					'https://localhost/wp-admin/post.php?post=1&action=edit',
				],
				expected: [
					`https://localhost/wp-admin/post.php?post=1&action=edit&${ACTIVE_TAB_ARG}=two`,
					`https://localhost/wp-admin/post.php?post=1&action=edit&${ACTIVE_TAB_ARG}=two`,
				],
			},
			{
				description: 'referers with different URLs',
				referers: [
					'https://localhost/wp-admin/options-general.php?page=settings',
					'https://localhost/wp-admin/post.php?post=1',
				],
				expected: [
					`https://localhost/wp-admin/options-general.php?page=settings&${ACTIVE_TAB_ARG}=two`,
					`https://localhost/wp-admin/post.php?post=1&${ACTIVE_TAB_ARG}=two`,
				],
			},
			{
				description: 'referer holding another active tab',
				referers: [ `https://localhost/wp-admin/post.php?${ACTIVE_TAB_ARG}=one&post=1` ],
				expected: [ `https://localhost/wp-admin/post.php?${ACTIVE_TAB_ARG}=two&post=1` ],
			},
		];

		it.each( CASES )( 'stores clicked tab in $description', ( {referers, expected} ) => {
			renderTabs( referers );
			expect( getReferers() ).toEqual( referers );

			clickTab( 'two' );

			expect( consoleError ).not.toHaveBeenCalled();
			expect( getReferers() ).toEqual( expected );
		} );
	} );


	it( 'switches tabs on page without referer fields', () => {
		renderTabs( [] );
		expect( getActiveTabs() ).toEqual( [ 'one' ] );
		expect( getVisiblePanels() ).toEqual( [ 'show cmb-tab-panel cmb-tab-panel-one' ] );

		clickTab( 'two' );

		expect( consoleError ).not.toHaveBeenCalled();
		expect( getActiveTabs() ).toEqual( [ 'two' ] );
		expect( getVisiblePanels() ).toEqual( [ 'cmb-tab-panel cmb-tab-panel-two show' ] );
	} );
} );
