import {validateOnTermAdd} from '../../../../src/modules/cmb2/term-add-validation';
import {getField, loadTabs, mockFieldReports} from '../../../helpers/cmb2';
import {mockJQuery} from '../../../mocks/jquery';


type TermRequest = { finish: ( response?: string ) => void };

const ADDED = '<wp_ajax><response action="add-tag_0"><term id="5"></term></response></wp_ajax>';
const NAME_ERROR = '<wp_ajax><response action="add-tag_0"><taxonomy id="0"><wp_error code="empty_term_name"></wp_error></taxonomy></response></wp_ajax>';

/**
 * Render the term add form, with the CMB2 boxes between core's fields and button.
 */
function renderForm( content: string ): void {
	document.body.innerHTML = `
		<form id="addtag" class="validate">
			<input name="tag-name" id="tag-name" required>
			${content}
			<p class="submit"><input type="submit" id="submit" value="Add Category"></p>
		</form>
	`;
}

function createBox( fields: string ): string {
	return `<div class="cmb2-wrap form-table"><div class="cmb2-metabox cmb-field-list">${fields}</div></div>`;
}

/**
 * Tabbed box the way `Tabs.php` renders it.
 */
function createTabbedBox( panels: { one: string; two: string } ): string {
	return `
		<div class="cmb-tabs">
			<ul class="cmb-tab-nav" data-js="lipe/lib/cmb2/box/tabs">
				<li class="cmb-tab-active" data-panel="one"><a><span></span></a></li>
				<li data-panel="two"><a><span></span></a></li>
			</ul>
			<div class="cmb2-wrap cmb2-wrap-tabs">
				<div class="show cmb-tab-panel cmb-tab-panel-one">${panels.one}</div>
				<div class="cmb-tab-panel cmb-tab-panel-two">${panels.two}</div>
			</div>
		</div>
	`;
}

/**
 * Send the form on click, the way core's `tags.js` does.
 *
 * Clicks are ignored until the previous request finishes, which clears the visible fields
 * if the term was added.
 */
function mockCoreTags(): TermRequest[] {
	const requests: TermRequest[] = [];
	let isAdding = false;
	document.querySelector( '#submit' )?.addEventListener( 'click', ev => {
		ev.preventDefault();
		ev.stopPropagation();
		if ( isAdding ) {
			return;
		}
		isAdding = true;
		requests.push( {
			finish( response = ADDED ) {
				isAdding = false;
				if ( ADDED === response ) {
					document.querySelectorAll<HTMLInputElement>( '#addtag input:not([type="submit"])' ).forEach( input => {
						input.value = '';
					} );
				}
				mockJQuery( document ).trigger( 'ajaxSuccess', [ {responseText: response}, {data: 'action=add-tag&screen=edit-category'} ] );
			},
		} );
	} );
	return requests;
}

/**
 * Attach a code editor the way CodeMirror does, which keeps its text apart from the hidden field.
 */
function mockCodeEditor(): { setValue: ( text: string ) => void; getValue: () => string } {
	const textarea = document.querySelector( 'textarea' );
	let value = textarea?.value ?? '';
	const editor = {
		getValue: () => value,
		save() {
			if ( textarea instanceof HTMLTextAreaElement ) {
				textarea.value = value;
			}
		},
		setValue( text: string ) {
			value = text;
		},
	};
	Object.assign( document.querySelector( '.CodeMirror' ) ?? {}, {CodeMirror: editor} );
	return editor;
}

/**
 * Click the button, which browsers also do when Enter is pressed in a field.
 *
 * @return Whether the browser would send the form itself.
 */
function clickSubmit(): boolean {
	return getField( 'submit' ).dispatchEvent( new MouseEvent( 'click', {bubbles: true, cancelable: true} ) );
}


describe( 'validateOnTermAdd', () => {
	let reported: string[];
	let scrolled: string[];

	beforeEach( () => {
		jest.useFakeTimers();
		( {reported, scrolled} = mockFieldReports() );
	} );

	afterEach( () => {
		window.LIPE_LIBS_ADMIN_CONFIG.cmb2TermAddValidation.isEnabled = true;
		jest.restoreAllMocks();
		jest.useRealTimers();
		document.body.replaceChildren();
	} );


	/**
	 * Render the form with core's handler attached first, the way it is when its script loads first.
	 */
	function loadForm( content: string ): TermRequest[] {
		renderForm( content );
		const requests = mockCoreTags();
		validateOnTermAdd();
		return requests;
	}


	describe( 'blocked terms', () => {
		const CASES: Array<{ description: string; field: string }> = [
			{description: 'empty required field', field: '<input required>'},
			{description: 'malformed URL', field: '<input type="url" value="nope">'},
			{description: 'value not matching pattern', field: '<input pattern="[0-9]+" value="a">'},
			{description: 'number over maximum', field: '<input type="number" max="5" value="6">'},
			{description: 'empty select', field: '<select required><option value=""></option></select>'},
			{description: 'empty textarea', field: '<textarea required></textarea>'},
		];

		it.each( CASES )( 'sends nothing with $description', ( {field} ) => {
			const requests = loadForm( createBox( field ) );

			const isSentByBrowser = clickSubmit();

			expect( requests ).toHaveLength( 0 );
			expect( isSentByBrowser ).toBe( false );
		} );


		it( 'sends nothing if core attaches its handler last', () => {
			renderForm( createBox( '<input required>' ) );
			validateOnTermAdd();
			const requests = mockCoreTags();

			clickSubmit();

			expect( requests ).toHaveLength( 0 );
		} );


		it( 'sends nothing if second box is invalid', () => {
			const requests = loadForm( createBox( '<input required value="filled">' ) + createBox( '<input required>' ) );

			clickSubmit();

			expect( requests ).toHaveLength( 0 );
		} );
	} );


	describe( 'added terms', () => {
		const CASES: Array<{ description: string; content: string }> = [
			{description: 'valid field', content: createBox( '<input required value="filled">' )},
			{description: 'invalid field of another plugin', content: '<div class="form-field"><input required></div>'},
			{description: 'disabled field', content: createBox( '<input required disabled>' )},
			{description: 'hidden row which repeatable fields copy', content: createBox( '<div class="cmb-row empty-row hidden"><input required></div>' )},
			{description: 'no boxes', content: ''},
		];

		it.each( CASES )( 'sends form with $description', ( {content} ) => {
			const requests = loadForm( content );

			clickSubmit();
			jest.runAllTimers();

			expect( requests ).toHaveLength( 1 );
			expect( reported ).toEqual( [] );
		} );


		it( 'sends form once field is fixed', () => {
			const requests = loadForm( createBox( '<input id="field" required>' ) );
			clickSubmit();
			expect( requests ).toHaveLength( 0 );

			getField( 'field' ).value = 'filled';
			clickSubmit();

			expect( requests ).toHaveLength( 1 );
		} );


		it( 'validates next term added to same page', () => {
			const requests = loadForm( createBox( '<input id="field" required value="first">' ) );
			clickSubmit();
			requests[ 0 ]?.finish();

			clickSubmit();
			expect( requests ).toHaveLength( 1 );

			getField( 'field' ).value = 'second';
			clickSubmit();
			expect( requests ).toHaveLength( 2 );
		} );


		it( 'sends text typed in code editor', () => {
			const requests = loadForm( createBox( '<textarea required></textarea><div class="CodeMirror"></div>' ) );
			const editor = mockCodeEditor();
			clickSubmit();
			expect( requests ).toHaveLength( 0 );

			editor.setValue( 'typed' );
			clickSubmit();

			expect( requests ).toHaveLength( 1 );
			expect( document.querySelector( 'textarea' )?.value ).toBe( 'typed' );
		} );


		it( 'empties code editor once term is added', () => {
			const requests = loadForm( createBox( '<textarea required></textarea><div class="CodeMirror"></div>' ) );
			const editor = mockCodeEditor();
			editor.setValue( 'first' );
			clickSubmit();
			requests[ 0 ]?.finish();
			expect( editor.getValue() ).toBe( '' );

			clickSubmit();

			expect( requests ).toHaveLength( 1 );
		} );


		it( 'keeps text in code editor if core rejects term', () => {
			const requests = loadForm( createBox( '<textarea required></textarea><div class="CodeMirror"></div>' ) );
			const editor = mockCodeEditor();
			editor.setValue( 'typed' );
			clickSubmit();
			expect( requests ).toHaveLength( 1 );

			requests[ 0 ]?.finish( NAME_ERROR );

			expect( editor.getValue() ).toBe( 'typed' );
		} );


		it( 'keeps text in code editor during other requests', () => {
			loadForm( createBox( '<textarea required></textarea><div class="CodeMirror"></div>' ) );
			const editor = mockCodeEditor();
			editor.setValue( 'typed' );

			mockJQuery( document ).trigger( 'ajaxSuccess', [ {responseText: '{}'}, {data: 'action=heartbeat'} ] );
			mockJQuery( document ).trigger( 'ajaxSuccess', [ {responseText: '{}'}, {} ] );

			expect( editor.getValue() ).toBe( 'typed' );
		} );


		it( 'sends invalid field on taxonomy which opted out', () => {
			window.LIPE_LIBS_ADMIN_CONFIG.cmb2TermAddValidation.isEnabled = false;
			const requests = loadForm( createBox( '<input required>' ) );

			clickSubmit();

			expect( requests ).toHaveLength( 1 );
		} );


		it( 'sends form and logs error if checking fields fails', () => {
			const error = new Error( 'Unexpected' );
			const logged = jest.spyOn( console, 'error' ).mockImplementation();
			const requests = loadForm( createBox( '<input id="field" required>' ) );
			jest.spyOn( getField( 'field' ), 'checkValidity' ).mockImplementation( () => {
				throw error;
			} );

			clickSubmit();

			expect( requests ).toHaveLength( 1 );
			expect( logged.mock.calls ).toEqual( [ [ error ] ] );
		} );


		it( 'loads on screens without form', () => {
			document.body.innerHTML = createBox( '<input required>' );

			expect( validateOnTermAdd ).not.toThrow();
		} );
	} );


	it( 'leaves fields alone if another button is clicked', () => {
		loadForm( createBox( '<input id="field" required><button type="button" id="add-row">Add</button>' ) );
		const invalid = jest.fn();
		getField( 'field' ).addEventListener( 'invalid', invalid );

		document.getElementById( 'add-row' )?.click();
		jest.runAllTimers();
		expect( invalid ).not.toHaveBeenCalled();

		clickSubmit();
		expect( invalid ).toHaveBeenCalledTimes( 1 );
	} );


	describe( 'showing field', () => {
		it( 'reports first invalid field', () => {
			loadForm( createBox( '<input id="valid"><input id="first" required><input id="second" required>' ) );

			clickAndWait();

			expect( reported ).toEqual( [ 'first visible' ] );
		} );


		it( 'opens collapsed group row of box without tabs', () => {
			loadForm( createBox( `
				<div class="postbox closed" id="other"><input></div>
				<div class="postbox closed" id="row"><input id="field" required></div>
			` ) );

			clickAndWait();

			expect( Array.from( document.querySelectorAll( '.closed' ) ).map( el => el.id ) ).toEqual( [ 'other' ] );
			expect( reported ).toEqual( [ 'field visible' ] );
		} );


		it( 'switches to tab of field and marks it', () => {
			loadForm( createTabbedBox( {one: '<input>', two: '<input id="field" required>'} ) );
			loadTabs();

			clickAndWait();

			expect( document.querySelector<HTMLElement>( '.cmb-tab-active' )?.dataset.panel ).toBe( 'two' );
			expect( getMarkedTabs() ).toEqual( [ 'two' ] );
			expect( reported ).toEqual( [ 'field visible' ] );
		} );


		it( 'unmarks tab once text typed in code editor is sent', () => {
			const requests = loadForm( createTabbedBox( {one: '<input>', two: '<textarea required></textarea><div class="CodeMirror"></div>'} ) );
			loadTabs();
			const editor = mockCodeEditor();
			clickAndWait();
			expect( getMarkedTabs() ).toEqual( [ 'two' ] );

			editor.setValue( 'typed' );
			clickAndWait();

			expect( requests ).toHaveLength( 1 );
			expect( getMarkedTabs() ).toEqual( [] );
		} );


		it( 'switches past hidden row of repeatable field', () => {
			const repeatable = '<input required value="filled"><div class="cmb-row empty-row hidden"><input required></div>';
			loadForm( createTabbedBox( {one: repeatable, two: '<input id="field" required>'} ) );
			loadTabs();

			clickAndWait();

			expect( getMarkedTabs() ).toEqual( [ 'two' ] );
			expect( reported ).toEqual( [ 'field visible' ] );
		} );


		it( 'scrolls to row of field which stays hidden', () => {
			loadForm( createBox( '<div class="cmb-row" id="row"><div hidden><input id="field" required></div></div>' ) );

			clickAndWait();

			expect( reported ).toEqual( [] );
			expect( scrolled ).toEqual( [ 'row' ] );
		} );


		function getMarkedTabs(): Array<string | undefined> {
			return Array.from( document.querySelectorAll( '[aria-label="Has errors"]' ) ).map( marker => marker.closest( 'li' )?.dataset.panel );
		}

		function clickAndWait(): void {
			clickSubmit();
			jest.runAllTimers();
		}
	} );
} );
