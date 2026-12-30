import {applyFiltersAsync, removeFilter} from '@wordpress/hooks';

import {type SaveOptions, validateOnSave} from '../../../../src/modules/cmb2/block-editor-validation';
import {ACTIONS, PREFERENCES} from '../../../mocks/wordpress__data';


const MESSAGE = 'A meta box field needs attention.';
const EDITS = {id: 1, content: 'Changed'};

/**
 * Render the editor's meta box areas, with the forms core puts in them.
 */
function renderEditor( areas: { normal?: string; side?: string }, state: 'open' | 'closed' = 'open' ): void {
	const hidden = 'closed' === state ? 'hidden' : '';
	document.body.innerHTML = `
		<div id="pane" ${hidden}><form class="metabox-location-normal">${areas.normal ?? ''}</form></div>
		<div id="sidebar" ${hidden}><form class="metabox-location-side">${areas.side ?? ''}</form></div>
	`;
}

function createBox( fields: string ): string {
	return `<div class="postbox"><div class="inside"><div class="cmb2-wrap form-table">${fields}</div></div></div>`;
}

/**
 * Tabbed box the way `Tabs.php` renders it.
 */
function createTabbedBox( panels: { one: string; two: string }, active: 'one' | 'two' ): string {
	const tabs = Object.keys( panels ).map( id => {
		return `<li class="${id === active ? 'cmb-tab-active' : ''}" data-panel="${id}"><a><span></span></a></li>`;
	} );
	const content = Object.entries( panels ).map( ( [ id, fields ] ) => {
		return `<div class="${id === active ? 'show ' : ''}cmb-tab-panel cmb-tab-panel-${id}">${fields}</div>`;
	} );
	return createBox( `
		<div class="cmb-tabs">
			<ul class="cmb-tab-nav" data-js="lipe/lib/cmb2/box/tabs">${tabs.join( '' )}</ul>
			<div class="cmb2-wrap cmb2-wrap-tabs">${content.join( '' )}</div>
		</div>
	` );
}

function loadTabs(): void {
	jest.isolateModules( () => {
		require( '../../../../src/modules/cmb2/box-tabs' );
	} );
}

async function save( options: SaveOptions = {} ): Promise<unknown> {
	return applyFiltersAsync( 'editor.preSavePost', EDITS, options );
}

function getField( id: string ): HTMLInputElement {
	const field = document.getElementById( id );
	if ( field instanceof HTMLInputElement ) {
		return field;
	}
	throw new Error( `No field: ${id}` );
}


describe( 'validateOnSave', () => {
	let reported: string[];
	let scrolled: string[];

	beforeEach( () => {
		jest.useFakeTimers();
		reported = [];
		scrolled = [];
		ACTIONS.length = 0;
		PREFERENCES.clear();

		// Missing from jsdom.
		Object.assign( HTMLElement.prototype, {
			checkVisibility( this: HTMLElement ): boolean {
				return null === this.closest( '[hidden], .postbox.closed, .cmb-tab-panel:not(.show)' );
			},
			scrollIntoView( this: HTMLElement ): void {
				scrolled.push( this.id );
			},
		} );
		jest.spyOn( HTMLInputElement.prototype, 'reportValidity' ).mockImplementation( function( this: HTMLInputElement ) {
			reported.push( `${this.id} ${this.checkVisibility() ? 'visible' : 'hidden'}` );
			return false;
		} );
		validateOnSave();
	} );

	afterEach( () => {
		removeFilter( 'editor.preSavePost', 'lipe/lib/cmb2/block-editor-validation' );
		window.LIPE_LIBS_BLOCK_EDITOR_CONFIG.cmb2Validation.isEnabled = true;
		jest.restoreAllMocks();
		jest.useRealTimers();
		document.body.replaceChildren();
	} );


	describe( 'blocked saves', () => {
		const CASES: Array<{ description: string; field: string; options: SaveOptions }> = [
			{description: 'save of empty required field', field: '<input required>', options: {}},
			{description: 'preview of draft', field: '<input required>', options: {isPreview: true}},
			{description: 'save of malformed URL', field: '<input type="url" value="nope">', options: {}},
			{description: 'save of value not matching pattern', field: '<input pattern="[0-9]+" value="a">', options: {}},
			{description: 'save of empty select', field: '<select required><option value=""></option></select>', options: {}},
		];

		it.each( CASES )( 'blocks $description', async ( {field, options} ) => {
			renderEditor( {normal: createBox( field )} );

			await expect( save( options ) ).rejects.toThrow( MESSAGE );
		} );


		const AREAS: Array<{ area: 'normal' | 'side' }> = [
			{area: 'normal'},
			{area: 'side'},
		];

		it.each( AREAS )( 'blocks save of invalid field in $area area', async ( {area} ) => {
			renderEditor( {[ area ]: createBox( '<input required>' )} );

			await expect( save() ).rejects.toThrow( MESSAGE );
		} );
	} );


	describe( 'allowed saves', () => {
		const CASES: Array<{ description: string; content: string }> = [
			{description: 'valid field', content: createBox( '<input required value="filled">' )},
			{description: 'invalid field of another plugin', content: '<div class="postbox"><input required></div>'},
			{description: 'disabled field', content: createBox( '<input required disabled>' )},
			{description: 'hidden row which repeatable fields copy', content: createBox( '<div class="cmb-row empty-row hidden"><input required></div>' )},
			{description: 'no meta boxes', content: ''},
		];

		it.each( CASES )( 'allows $description', async ( {content} ) => {
			renderEditor( {normal: content} );

			await expect( save() ).resolves.toBe( EDITS );
		} );


		const AUTOSAVES: Array<{ description: string; options: SaveOptions }> = [
			{description: 'autosave', options: {isAutosave: true}},
			{description: 'preview of published post', options: {isAutosave: true, isPreview: true}},
		];

		it.each( AUTOSAVES )( 'leaves page alone during $description', async ( {options} ) => {
			renderEditor( {normal: createBox( '<input id="field" required>' )}, 'closed' );
			const invalid = jest.fn();
			getField( 'field' ).addEventListener( 'invalid', invalid );

			await expect( save( options ) ).resolves.toBe( EDITS );
			await jest.runAllTimersAsync();

			expect( invalid ).not.toHaveBeenCalled();
			expect( ACTIONS ).toEqual( [] );
			expect( reported ).toEqual( [] );
		} );


		it( 'allows save once field is fixed', async () => {
			renderEditor( {normal: createBox( '<input id="field" required>' )} );
			await expect( save() ).rejects.toThrow( MESSAGE );

			getField( 'field' ).value = 'filled';

			await expect( save() ).resolves.toBe( EDITS );
		} );


		it( 'allows invalid field on site which opted out', async () => {
			renderEditor( {normal: createBox( '<input required>' )} );
			await expect( save() ).rejects.toThrow( MESSAGE );
			removeFilter( 'editor.preSavePost', 'lipe/lib/cmb2/block-editor-validation' );
			window.LIPE_LIBS_BLOCK_EDITOR_CONFIG.cmb2Validation.isEnabled = false;

			validateOnSave();

			await expect( save() ).resolves.toBe( EDITS );
		} );


		it( 'allows text typed in code editor', async () => {
			renderEditor( {normal: createBox( '<textarea required></textarea><div class="CodeMirror"></div>' )} );
			await expect( save() ).rejects.toThrow( MESSAGE );
			Object.assign( document.querySelector( '.CodeMirror' ) ?? {}, {
				CodeMirror: {
					save: () => document.querySelector( 'textarea' )?.replaceChildren( 'typed' ),
				},
			} );

			await expect( save() ).resolves.toBe( EDITS );
		} );
	} );


	describe( 'unexpected errors', () => {
		const ERROR = new Error( 'Unexpected' );
		let logged: jest.SpyInstance;

		beforeEach( () => {
			logged = jest.spyOn( console, 'error' ).mockImplementation();
		} );

		function fail(): never {
			throw ERROR;
		}


		it( 'allows save when checking fields fails', async () => {
			renderEditor( {normal: createBox( '<input id="field" required>' )} );
			await expect( save() ).rejects.toThrow( MESSAGE );
			jest.spyOn( getField( 'field' ), 'checkValidity' ).mockImplementation( fail );

			await expect( save() ).resolves.toBe( EDITS );

			expect( logged.mock.calls ).toEqual( [ [ ERROR ] ] );
		} );


		it( 'allows save when opening area of field fails', async () => {
			renderEditor( {normal: createBox( '<input required>' )} );
			await expect( save() ).rejects.toThrow( MESSAGE );
			jest.spyOn( PREFERENCES, 'set' ).mockImplementation( fail );

			await expect( save() ).resolves.toBe( EDITS );

			expect( logged.mock.calls ).toEqual( [ [ ERROR ] ] );
		} );


		it( 'logs error when reporting field fails', async () => {
			renderEditor( {normal: createBox( '<input required>' )} );
			jest.spyOn( HTMLInputElement.prototype, 'reportValidity' ).mockImplementation( fail );

			await expect( save() ).rejects.toThrow( MESSAGE );
			await jest.runAllTimersAsync();

			expect( logged.mock.calls ).toEqual( [ [ ERROR ] ] );
		} );
	} );


	describe( 'showing field', () => {
		it( 'reports first invalid field', async () => {
			renderEditor( {normal: createBox( '<input id="valid"><input id="first" required><input id="second" required>' )} );

			await saveAndWait();

			expect( reported ).toEqual( [ 'first visible' ] );
		} );


		it( 'opens closed pane before reporting field', async () => {
			renderEditor( {normal: createBox( '<input id="field" required>' )}, 'closed' );

			await saveAndWait();

			expect( PREFERENCES.get( 'core/edit-post/metaBoxesMainIsOpen' ) ).toBe( true );
			expect( reported ).toEqual( [ 'field visible' ] );
		} );


		it( 'opens post settings in closed sidebar before reporting field', async () => {
			renderEditor( {side: createBox( '<input id="field" required>' )}, 'closed' );

			await saveAndWait();

			expect( ACTIONS ).toContain( 'openGeneralSidebar edit-post/document' );
			expect( PREFERENCES.has( 'core/edit-post/metaBoxesMainIsOpen' ) ).toBe( false );
			expect( reported ).toEqual( [ 'field visible' ] );
		} );


		it( 'opens collapsed box and row of box without tabs', async () => {
			renderEditor( {
				normal: `
					<div class="postbox closed" id="box">
						<button class="handlediv" aria-expanded="false"></button>
						<div class="cmb2-wrap">
							<div class="postbox closed" id="other"><input></div>
							<div class="postbox closed" id="row"><input id="field" required></div>
						</div>
					</div>
				`,
			} );

			await saveAndWait();

			expect( Array.from( document.querySelectorAll( '.closed' ) ).map( el => el.id ) ).toEqual( [ 'other' ] );
			expect( document.querySelector( '.handlediv' )?.getAttribute( 'aria-expanded' ) ).toBe( 'true' );
			expect( reported ).toEqual( [ 'field visible' ] );
		} );


		it( 'reports field of tab which box switched to', async () => {
			renderEditor( {normal: createTabbedBox( {one: '<input>', two: '<input id="field" required>'}, 'one' )} );
			loadTabs();

			await saveAndWait();

			expect( document.querySelector<HTMLElement>( '.cmb-tab-active' )?.dataset.panel ).toBe( 'two' );
			expect( reported ).toEqual( [ 'field visible' ] );
		} );


		it( 'reports field of active tab over earlier field of hidden tab', async () => {
			renderEditor( {normal: createTabbedBox( {one: '<input id="hidden" required>', two: '<input id="active" required>'}, 'two' )} );
			loadTabs();

			await saveAndWait();

			expect( reported ).toEqual( [ 'active visible' ] );
		} );


		it( 'leaves active tab whose only invalid field is row which repeatable fields copy', async () => {
			const repeatable = '<input required value="filled"><div class="cmb-row empty-row hidden"><input required></div>';
			renderEditor( {normal: createTabbedBox( {one: repeatable, two: '<input id="field" required>'}, 'one' )} );
			loadTabs();

			await saveAndWait();

			expect( reported ).toEqual( [ 'field visible' ] );
			expect( Array.from( document.querySelectorAll( '[aria-label="Has errors"]' ) ).map( marker => marker.closest( 'li' )?.dataset.panel ) ).toEqual( [ 'two' ] );
		} );


		const PUBLISH_PANEL: Array<{ area: 'normal' | 'side'; expected: string[] }> = [
			{area: 'normal', expected: []},
			{area: 'side', expected: [ 'closePublishSidebar' ]},
		];

		it.each( PUBLISH_PANEL )( 'closes publish panel only if covering field, with field in $area area', async ( {area, expected} ) => {
			renderEditor( {[ area ]: createBox( '<input id="field" required>' )} );

			await saveAndWait();

			expect( ACTIONS.filter( action => 'closePublishSidebar' === action ) ).toEqual( expected );
			expect( reported ).toEqual( [ 'field visible' ] );
		} );


		const DISTRACTION_FREE: Array<{ isActive: boolean; expected: string[] }> = [
			{isActive: true, expected: [ 'toggleDistractionFree' ]},
			{isActive: false, expected: []},
		];

		it.each( DISTRACTION_FREE )( 'leaves distraction free mode off, starting with $isActive', async ( {isActive, expected} ) => {
			PREFERENCES.set( 'core/distractionFree', isActive );
			renderEditor( {normal: createBox( '<input id="field" required>' )} );

			await saveAndWait();

			expect( PREFERENCES.get( 'core/distractionFree' ) ).toBe( false );
			expect( ACTIONS.filter( action => 'toggleDistractionFree' === action ) ).toEqual( expected );
		} );


		it( 'scrolls to row of field which stays hidden', async () => {
			renderEditor( {normal: createBox( '<div class="cmb-row" id="row"><div hidden><input id="field" required></div></div>' )} );

			await saveAndWait();

			expect( reported ).toEqual( [] );
			expect( scrolled ).toEqual( [ 'row' ] );
		} );


		it( 'focuses code editor in place of its hidden field', async () => {
			renderEditor( {normal: createBox( '<div class="cmb-row" id="row"><div hidden><textarea required></textarea></div><div class="CodeMirror"></div></div>' )} );
			const focus = jest.fn();
			Object.assign( document.querySelector( '.CodeMirror' ) ?? {}, {
				CodeMirror: {focus, save: jest.fn()},
			} );

			await saveAndWait();

			expect( scrolled ).toEqual( [ 'row' ] );
			expect( focus ).toHaveBeenCalledTimes( 1 );
		} );


		/**
		 * Give the editor time to render before checking the field.
		 */
		async function saveAndWait(): Promise<void> {
			await expect( save() ).rejects.toThrow( MESSAGE );
			await jest.runAllTimersAsync();
		}
	} );
} );
