const ACTIVE_TAB_ARG = 'lipe%2Flib%2Fcmb2%2Fbox%2Ftabs%2Factive-tab';

type Panel = {
	id: string;
	fields: HTMLElement[];
};

type BoxState = 'open' | 'closed';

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

/**
 * Meta box the way core's `do_meta_boxes()` renders it.
 */
function createMetaBox( id: string, state: BoxState, children: HTMLElement[] ): HTMLDivElement {
	const toggle = createElement( 'button', 'handlediv' );
	toggle.type = 'button';
	toggle.setAttribute( 'aria-expanded', 'closed' === state ? 'false' : 'true' );

	const box = createElement( 'div', `postbox${'closed' === state ? ' closed' : ''}`, [
		createElement( 'div', 'postbox-header', [ toggle ] ),
		createElement( 'div', 'inside', children ),
	] );
	box.id = id;
	return box;
}

/**
 * Group row the way `CMB2::render_group_row()` renders it.
 */
function createGroupRow( id: string, state: BoxState, children: HTMLElement[] ): HTMLDivElement {
	const row = createElement( 'div', `postbox cmb-row cmb-repeatable-grouping${'closed' === state ? ' closed' : ''}`, [
		createElement( 'div', 'cmbhandle' ),
		createElement( 'div', 'inside cmb-td cmb-nested cmb-field-list', children ),
	] );
	row.id = id;
	return row;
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

function getClosed(): string[] {
	return Array.from( document.querySelectorAll( '.postbox.closed' ) ).map( box => box.id );
}

/**
 * One entry per marker, so a tab with two markers is listed twice.
 */
function getMarkedTabs(): Array<string | undefined> {
	return getMarkers().map( marker => marker.closest( 'li' )?.dataset.panel );
}

function getMarkers(): Element[] {
	return Array.from( document.querySelectorAll( '[aria-label="Has errors"]' ) );
}

function changeValue( field: HTMLInputElement, value: string, event: string = 'input' ): void {
	field.value = value;
	field.dispatchEvent( new Event( event, {bubbles: true} ) );
}

function getToggle( id: string ): HTMLButtonElement | null {
	return document.querySelector<HTMLButtonElement>( `#${id} .handlediv` );
}


describe( 'box-tabs', () => {
	let consoleError: jest.SpyInstance;

	beforeEach( () => {
		consoleError = jest.spyOn( console, 'error' );
	} );

	afterEach( () => {
		consoleError.mockRestore();
		jest.useRealTimers();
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


	describe( 'blocked save with collapsed parents', () => {
		const PARENTS: Array<{ description: string; metaBox: BoxState; row: BoxState; collapsed: string[] }> = [
			{description: 'group row', metaBox: 'open', row: 'closed', collapsed: [ 'row' ]},
			{description: 'meta box', metaBox: 'closed', row: 'open', collapsed: [ 'meta-box' ]},
			{description: 'group row inside meta box', metaBox: 'closed', row: 'closed', collapsed: [ 'meta-box', 'row' ]},
		];

		it.each( PARENTS )( 'opens collapsed $description in tab it switches to', ( {metaBox, row, collapsed} ) => {
			renderForm( [
				createMetaBox( 'meta-box', metaBox, [
					createBox( [ 'one', 'two' ], [
						{id: 'one', fields: []},
						{id: 'two', fields: [ createGroupRow( 'row', row, [ createRequiredField() ] ) ]},
					] ),
				] ),
			] );
			expect( getClosed() ).toEqual( collapsed );

			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'two' ] );
			expect( getClosed() ).toEqual( [] );
		} );


		it.each( PARENTS )( 'opens collapsed $description in active tab', ( {metaBox, row, collapsed} ) => {
			renderForm( [
				createMetaBox( 'meta-box', metaBox, [
					createBox( [ 'one', 'two' ], [
						{id: 'one', fields: [ createGroupRow( 'row', row, [ createRequiredField() ] ) ]},
						{id: 'two', fields: []},
					] ),
				] ),
			] );
			expect( getClosed() ).toEqual( collapsed );

			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'one' ] );
			expect( getClosed() ).toEqual( [] );
		} );


		it( 'opens only parents of first invalid field', () => {
			renderForm( [
				createMetaBox( 'meta-box', 'closed', [
					createBox( [ 'one', 'two', 'three' ], [
						{id: 'one', fields: []},
						{id: 'two', fields: [
							createGroupRow( 'valid', 'closed', [ createRequiredField( 'filled' ) ] ),
							createGroupRow( 'first', 'closed', [ createRequiredField() ] ),
							createGroupRow( 'second', 'closed', [ createRequiredField() ] ),
						]},
						{id: 'three', fields: [ createGroupRow( 'other-tab', 'closed', [ createRequiredField() ] ) ]},
					] ),
				] ),
				createMetaBox( 'other-box', 'closed', [] ),
			] );
			expect( getClosed() ).toEqual( [ 'meta-box', 'valid', 'first', 'second', 'other-tab', 'other-box' ] );

			clickSave();

			expect( getClosed() ).toEqual( [ 'valid', 'second', 'other-tab', 'other-box' ] );
		} );


		it( 'leaves group row closed after visible invalid field', () => {
			renderForm( [
				createBox( [ 'one' ], [
					{id: 'one', fields: [
						createRequiredField(),
						createGroupRow( 'row', 'closed', [ createRequiredField() ] ),
					]},
				] ),
			] );

			clickSave();

			expect( getClosed() ).toEqual( [ 'row' ] );
		} );


		it( 'opens next group row once first is fixed', () => {
			const first = createRequiredField();
			renderForm( [
				createBox( [ 'one' ], [
					{id: 'one', fields: [
						createGroupRow( 'first', 'closed', [ first ] ),
						createGroupRow( 'second', 'closed', [ createRequiredField() ] ),
					]},
				] ),
			] );
			clickSave();
			expect( getClosed() ).toEqual( [ 'second' ] );

			first.value = 'filled';
			clickSave();

			expect( getClosed() ).toEqual( [] );
		} );


		it( 'opens parents in each tabbed box', () => {
			renderForm( [
				createMetaBox( 'first', 'closed', [ createBox( [ 'one' ], [ {id: 'one', fields: [ createRequiredField() ]} ] ) ] ),
				createMetaBox( 'valid', 'closed', [ createBox( [ 'one' ], [ {id: 'one', fields: [ createRequiredField( 'filled' ) ]} ] ) ] ),
				createMetaBox( 'last', 'closed', [ createBox( [ 'one' ], [ {id: 'one', fields: [ createRequiredField() ]} ] ) ] ),
			] );
			expect( getClosed() ).toEqual( [ 'first', 'valid', 'last' ] );

			clickSave();

			expect( getClosed() ).toEqual( [ 'valid' ] );
		} );


		it( 'leaves boxes without tabs closed', () => {
			renderForm( [
				createMetaBox( 'no-tabs', 'closed', [ createGroupRow( 'row', 'closed', [ createRequiredField() ] ) ] ),
				createBox( [ 'one' ], [ {id: 'one', fields: [ createRequiredField() ]} ] ),
			] );

			clickSave();

			expect( getClosed() ).toEqual( [ 'no-tabs', 'row' ] );
			expect( getToggle( 'no-tabs' )?.getAttribute( 'aria-expanded' ) ).toBe( 'false' );
		} );


		it( 'marks only opened meta box toggle as expanded', () => {
			renderForm( [
				createMetaBox( 'invalid', 'closed', [ createBox( [ 'one' ], [ {id: 'one', fields: [ createRequiredField() ]} ] ) ] ),
				createMetaBox( 'valid', 'closed', [ createBox( [ 'one' ], [ {id: 'one', fields: []} ] ) ] ),
			] );
			expect( getToggle( 'invalid' )?.getAttribute( 'aria-expanded' ) ).toBe( 'false' );

			clickSave();

			expect( getToggle( 'invalid' )?.getAttribute( 'aria-expanded' ) ).toBe( 'true' );
			expect( getToggle( 'valid' )?.getAttribute( 'aria-expanded' ) ).toBe( 'false' );
		} );


		it( 'opens without triggering toggle click handlers', () => {
			renderForm( [
				createMetaBox( 'meta-box', 'closed', [
					createBox( [ 'one' ], [
						{id: 'one', fields: [ createGroupRow( 'row', 'closed', [ createRequiredField() ] ) ]},
					] ),
				] ),
			] );
			const onClick = jest.fn();
			getToggle( 'meta-box' )?.addEventListener( 'click', onClick );
			document.querySelector( '.postbox-header' )?.addEventListener( 'click', onClick );
			document.querySelector( '.cmbhandle' )?.addEventListener( 'click', onClick );

			clickSave();

			expect( getClosed() ).toEqual( [] );
			expect( onClick ).not.toHaveBeenCalled();
		} );
	} );


	describe( 'error markers', () => {
		it( 'marks every tab holding invalid field once', () => {
			renderForm( [
				createBox( [ 'one', 'two', 'three', 'four' ], [
					{id: 'one', fields: [ createRequiredField(), createRequiredField() ]},
					{id: 'two', fields: [ createRequiredField( 'filled' ) ]},
					{id: 'three', fields: [ createRequiredField(), createRequiredField() ]},
					{id: 'four', fields: []},
				] ),
			] );
			expect( getMarkedTabs() ).toEqual( [] );

			clickSave();
			expect( getActiveTabs() ).toEqual( [ 'one' ] );
			expect( getMarkedTabs() ).toEqual( [ 'one', 'three' ] );

			clickSave();
			expect( getMarkedTabs() ).toEqual( [ 'one', 'three' ] );
		} );


		it( 'marks tab it switches to', () => {
			renderForm( [
				createBox( [ 'one', 'two' ], [ {id: 'one', fields: []}, {id: 'two', fields: [ createRequiredField() ]} ] ),
			] );

			clickSave();

			expect( getActiveTabs() ).toEqual( [ 'two' ] );
			expect( getMarkedTabs() ).toEqual( [ 'two' ] );
		} );


		it( 'marks each box on its own', () => {
			renderForm( [
				createBox( [ 'one' ], [ {id: 'one', fields: [ createRequiredField( 'filled' ) ]} ] ),
				createBox( [ 'one', 'two' ], [ {id: 'one', fields: []}, {id: 'two', fields: [ createRequiredField() ]} ] ),
			] );

			clickSave();

			expect( getMarkedTabs() ).toEqual( [ 'two' ] );
		} );


		it( 'follows label inside tab link', () => {
			renderForm( [
				createBox( [ 'one' ], [ {id: 'one', fields: [ createRequiredField() ]} ] ),
			] );

			clickSave();

			const [ marker ] = getMarkers();
			expect( marker?.getAttribute( 'role' ) ).toBe( 'img' );
			expect( marker?.previousElementSibling ).toBe( document.querySelector( 'li > a > span' ) );
		} );


		it.each( [ 'input', 'change' ] )( 'adds no marker on %s before save', event => {
			const field = createRequiredField( 'filled' );
			renderForm( [ createBox( [ 'one' ], [ {id: 'one', fields: [ field ]} ] ) ] );

			changeValue( field, '', event );
			expect( getMarkedTabs() ).toEqual( [] );

			clickSave();
			expect( getMarkedTabs() ).toEqual( [ 'one' ] );
		} );


		it.each( [ 'input', 'change' ] )( 'clears marker on %s', event => {
			const field = createRequiredField();
			renderForm( [
				createBox( [ 'one', 'two' ], [ {id: 'one', fields: [ field ]}, {id: 'two', fields: [ createRequiredField() ]} ] ),
			] );
			clickSave();
			expect( getMarkedTabs() ).toEqual( [ 'one', 'two' ] );

			changeValue( field, 'filled', event );

			expect( getMarkedTabs() ).toEqual( [ 'two' ] );
		} );


		it( 'keeps marker until every field in tab is valid', () => {
			const first = createRequiredField();
			const second = createRequiredField();
			second.type = 'url';
			renderForm( [ createBox( [ 'one' ], [ {id: 'one', fields: [ first, second ]} ] ) ] );
			clickSave();

			changeValue( first, 'filled' );
			expect( getMarkedTabs() ).toEqual( [ 'one' ] );

			changeValue( second, 'not a url' );
			expect( getMarkedTabs() ).toEqual( [ 'one' ] );

			changeValue( second, 'https://example.com' );
			expect( getMarkedTabs() ).toEqual( [] );
		} );


		it( 'returns cleared marker only on next save', () => {
			const field = createRequiredField();
			renderForm( [ createBox( [ 'one' ], [ {id: 'one', fields: [ field ]} ] ) ] );
			clickSave();
			changeValue( field, 'filled' );
			expect( getMarkedTabs() ).toEqual( [] );

			changeValue( field, '' );
			expect( getMarkedTabs() ).toEqual( [] );

			clickSave();
			expect( getMarkedTabs() ).toEqual( [ 'one' ] );
		} );


		it( 'clears marker once row holding invalid field is removed', () => {
			const row = createGroupRow( 'row', 'open', [ createRequiredField() ] );
			const group = createElement( 'div', 'cmb-repeatable-group', [ row ] );
			renderForm( [ createBox( [ 'one' ], [ {id: 'one', fields: [ group ]} ] ) ] );
			clickSave();
			expect( getMarkedTabs() ).toEqual( [ 'one' ] );

			row.remove();
			jQuery( group ).trigger( 'cmb2_remove_row' );

			expect( getMarkedTabs() ).toEqual( [] );
		} );


		it( 'clears marker once file is picked', () => {
			const field = createRequiredField();
			renderForm( [ createBox( [ 'one' ], [ {id: 'one', fields: [ field ]} ] ) ] );
			clickSave();
			expect( getMarkedTabs() ).toEqual( [ 'one' ] );

			field.value = 'https://example.com/image.png';
			jQuery( document ).trigger( 'cmb_media_modal_select' );

			expect( getMarkedTabs() ).toEqual( [] );
		} );


		it( 'clears marker once color is picked', () => {
			jest.useFakeTimers();
			const field = createRequiredField();
			renderForm( [ createBox( [ 'one' ], [ {id: 'one', fields: [ field ]} ] ) ] );
			clickSave();
			jest.runAllTimers();
			expect( getMarkedTabs() ).toEqual( [ 'one' ] );

			jQuery( field ).trigger( 'irischange' );
			field.value = '#ffffff';
			jest.runAllTimers();

			expect( getMarkedTabs() ).toEqual( [] );
		} );


		it.each( [ 'click', 'keyup' ] )( 'clears marker once picker outside box sets value after %s', event => {
			jest.useFakeTimers();
			const field = createRequiredField();
			renderForm( [ createBox( [ 'one' ], [ {id: 'one', fields: [ field ]} ] ) ] );
			const picker = createElement( 'div' );
			document.body.append( picker );
			clickSave();
			jest.runAllTimers();
			expect( getMarkedTabs() ).toEqual( [ 'one' ] );

			picker.dispatchEvent( new Event( event, {bubbles: true} ) );
			field.value = '12:00 AM';
			jest.runAllTimers();

			expect( getMarkedTabs() ).toEqual( [] );
		} );
	} );
} );
