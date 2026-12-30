const ACTIVE_TAB_ARG = 'lipe%2Flib%2Fcmb2%2Fbox%2Ftabs%2Factive-tab';

type Panel = {
	id: string;
	fields: HTMLElement[];
};

/**
 * Render a tabbed box the way `Tabs.php` does, then load the module,
 * which attaches its listeners on import.
 */
function renderTabs( referers: string[] ): void {
	renderPage( [
		...referers.map( createRefererField ),
		createBox( [ 'one', 'two' ], [ {id: 'one', fields: []}, {id: 'two', fields: []} ] ),
	] );
}

/**
 * Render tabbed boxes inside a form with a save button.
 */
function renderForm( children: HTMLElement[] ): void {
	const save = createElement( 'button' );
	save.type = 'submit';
	const form = createElement( 'form', '', [ ...children, save ] );
	form.addEventListener( 'submit', ev => ev.preventDefault() );
	renderPage( [ form ] );
}

function renderPage( children: HTMLElement[] ): void {
	document.body.replaceChildren( ...children );

	jest.isolateModules( () => {
		require( '../../../../src/modules/cmb2/box-tabs' );
	} );
}

/**
 * Tabs follow the order of `nav`, while panels follow their own order.
 */
function createBox( nav: string[], panels: Panel[], active: string = 'one' ): HTMLDivElement {
	const list = createElement( 'ul', 'cmb-tab-nav', nav.map( id => {
		return createTab( id, `cmb-tab-${id}${id === active ? ' cmb-tab-active' : ''}` );
	} ) );
	list.dataset.js = 'lipe/lib/cmb2/box/tabs';

	return createElement( 'div', 'cmb-tabs', [
		list,
		createElement( 'div', 'cmb2-wrap-tabs', panels.map( ( {id, fields} ) => {
			return createElement( 'div', `${id === active ? 'show ' : ''}cmb-tab-panel cmb-tab-panel-${id}`, fields );
		} ) ),
	] );
}

function createRequiredField( value: string = '' ): HTMLInputElement {
	const field = createElement( 'input' );
	field.required = true;
	field.value = value;
	return field;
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

function clickSave(): void {
	document.querySelector<HTMLButtonElement>( 'button[type="submit"]' )?.click();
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


	it( 'shows only clicked panel among similar panel names', () => {
		renderPage( [
			createBox( [ 'one', 'two', 'two-more' ], [ {id: 'one', fields: []}, {id: 'two', fields: []}, {id: 'two-more', fields: []} ] ),
		] );
		expect( getVisiblePanels() ).toEqual( [ 'show cmb-tab-panel cmb-tab-panel-one' ] );

		clickTab( 'two' );

		expect( getVisiblePanels() ).toEqual( [ 'cmb-tab-panel cmb-tab-panel-two show' ] );
	} );


	describe( 'blocked save', () => {
		it( 'switches to tab holding invalid field', () => {
			renderForm( [
				createBox( [ 'one', 'two' ], [
					{id: 'one', fields: [ createRequiredField( 'filled' ) ]},
					{id: 'two', fields: [ createRequiredField() ]},
				] ),
			] );
			expect( getActiveTabs() ).toEqual( [ 'one' ] );

			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'two' ] );
			expect( getVisiblePanels() ).toEqual( [ 'cmb-tab-panel cmb-tab-panel-two show' ] );
		} );


		it( 'stays on active tab holding invalid field', () => {
			renderForm( [
				createBox( [ 'one', 'two', 'three' ], [
					{id: 'one', fields: [ createRequiredField() ]},
					{id: 'two', fields: [ createRequiredField() ]},
					{id: 'three', fields: [ createRequiredField() ]},
				], 'two' ),
			] );

			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'two' ] );
			expect( getVisiblePanels() ).toEqual( [ 'show cmb-tab-panel cmb-tab-panel-two' ] );
		} );


		it( 'switches to first invalid tab in nav order', () => {
			renderForm( [
				createBox( [ 'one', 'three', 'two' ], [
					{id: 'one', fields: []},
					{id: 'two', fields: [ createRequiredField() ]},
					{id: 'three', fields: [ createRequiredField(), createRequiredField() ]},
				] ),
			] );

			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'three' ] );
			expect( getVisiblePanels() ).toEqual( [ 'cmb-tab-panel cmb-tab-panel-three show' ] );
		} );


		it( 'distinguishes invalid tab from similar tab names', () => {
			renderForm( [
				createBox( [ 'one', 'two', 'two-more' ], [
					{id: 'one', fields: []},
					{id: 'two', fields: [ createRequiredField( 'filled' ) ]},
					{id: 'two-more', fields: [ createRequiredField() ]},
				] ),
			] );

			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'two-more' ] );
		} );


		it( 'switches each box on its own', () => {
			renderForm( [
				createBox( [ 'one', 'two' ], [ {id: 'one', fields: []}, {id: 'two', fields: [ createRequiredField() ]} ] ),
				createBox( [ 'one', 'two' ], [ {id: 'one', fields: []}, {id: 'two', fields: [ createRequiredField( 'filled' ) ]} ] ),
				createBox( [ 'one', 'two', 'three' ], [ {id: 'one', fields: []}, {id: 'two', fields: []}, {id: 'three', fields: [ createRequiredField() ]} ] ),
			] );
			expect( getActiveTabs() ).toEqual( [ 'one', 'one', 'one' ] );

			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'two', 'one', 'three' ] );
		} );


		it( 'switches to tab holding invalid field added after load', () => {
			renderForm( [
				createBox( [ 'one', 'two' ], [ {id: 'one', fields: []}, {id: 'two', fields: []} ] ),
			] );
			clickSave();
			expect( getActiveTabs() ).toEqual( [ 'one' ] );

			document.querySelector( '.cmb-tab-panel-two' )?.append( createRequiredField() );
			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'two' ] );
		} );


		it( 'ignores disabled fields', () => {
			const disabled = createRequiredField( 'not a url' );
			disabled.type = 'url';
			disabled.disabled = true;
			renderForm( [
				createBox( [ 'one', 'two', 'three' ], [
					{id: 'one', fields: []},
					{id: 'two', fields: [ disabled ]},
					{id: 'three', fields: [ createRequiredField() ]},
				] ),
			] );

			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'three' ] );
		} );


		it( 'stores shown tab in referer field', () => {
			renderForm( [
				createRefererField( '/wp-admin/post.php?post=1' ),
				createBox( [ 'one', 'two' ], [ {id: 'one', fields: []}, {id: 'two', fields: [ createRequiredField() ]} ] ),
			] );

			clickSave();

			expect( getReferers() ).toEqual( [ `https://localhost/wp-admin/post.php?post=1&${ACTIVE_TAB_ARG}=two` ] );
		} );
	} );
} );
